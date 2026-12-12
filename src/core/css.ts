/**
 * Turns a Config into the stylesheet Wide Mode contributes. Pure: the same config always gives the same text, and an
 * all-native or switched-off config gives an empty string, so the host then carries nothing of ours.
 *
 * Principles, each tied to a requirement:
 * - Widths are percentages of the region's own container, so they follow the sidebars and panels around it, never the
 *   window. No `zoom`, `transform: scale`, font-size or viewport-unit trick is used anywhere (dialogs, which are
 *   positioned against the window by the host itself, are the one place `vw` appears).
 * - Where the host has a width token we set the token on the region, and the host's own utilities, breakpoints and
 *   centring do the rest. Elsewhere we set `max-width` on the one element the host itself caps.
 * - Everything is a plain rule on host `data-` attributes (see host.ts); nothing walks or marks the page.
 */
import {
  type Config,
  type Mode,
  type RegionId,
  type Rule,
  MIN_SETTINGS_WIDTH,
  REGIONS,
  resolvePlugin,
  resolveRegion,
} from "./config"
import { NATIVE, SELECTORS, cssEscape } from "./host"

interface Basis {
  /** The host's own width for this region, the floor of an adaptive width. */
  readonly native: number
  /** The container the percentage is read against: `%` of the region's container, or `vw` of the window. */
  readonly unit: "%" | "vw"
  readonly cap: number
}

/** The CSS length of a rule's width, or undefined when the region keeps the host's own width. */
function widthOf(rule: Rule, basis: Basis): string | undefined {
  const { mode, value } = rule
  const { unit } = basis
  if (mode === "native") return undefined
  if (mode === "unrestricted") return "none"
  if (mode === "percent") return `${value}${unit}`
  if (mode === "max") return `${value}px`
  return `max(${basis.native}px, min(${value}${unit}, ${basis.cap}px))`
}

/** Keeps `margin` pixels free on each side of a column. `none` becomes the space that is left. */
function withGutter(width: string, margin: number): string {
  if (margin <= 0) return width
  const free = `calc(100% - ${margin * 2}px)`
  return width === "none" ? free : `min(${width}, ${free})`
}

const COLUMN: Basis = { native: 0, unit: "%", cap: NATIVE.adaptiveCap }

/**
 * A growing mode (adaptive, fixed maximum, unrestricted) never draws a column narrower than the app's own in the same
 * container, so a margin or a side panel cannot cost room the app would have given. A percentage is the owner's explicit
 * share and may be below it.
 */
const floor = (rule: Rule, native: string, width: string) => (rule.mode === "percent" ? width : `max(${native}, ${width})`)

function column(rule: Rule, native: number): string | undefined {
  const width = widthOf(rule, { ...COLUMN, native })
  return width === undefined ? undefined : floor(rule, `min(${native}px, 100%)`, withGutter(width, rule.margin))
}

/** The width an inner block is capped at, or undefined to keep filling its row. */
function cap(rule: Rule): string | undefined {
  return rule.mode === "max" ? `${rule.value}px` : undefined
}

/**
 * The most a message bubble may grow to, as a share of the conversation column. The app holds a bubble to 82% of the row
 * or 64 characters, whichever is less; here it follows the column instead, so a wide column gives long messages room.
 */
function bubble(rule: Rule): string | undefined {
  if (rule.mode === "native") return undefined
  if (rule.mode === "max") return `${rule.value}px`
  if (rule.mode === "percent") return `${rule.value}%`
  return rule.mode === "unrestricted" ? "100%" : "82%"
}

const list = (selectors: readonly string[], prefix = ""): string => selectors.map((s) => `${prefix}${s}`).join(",\n")
const block = (selector: string, body: string) => `${selector} {\n${body}\n}`
const forRegion = (config: Config, id: RegionId): Rule | undefined => resolveRegion(config, id)

function conversation(config: Config): string[] {
  const out: string[] = []
  const timeline = forRegion(config, "timeline")
  const timelineWidth = timeline && column(timeline, NATIVE.timeline)
  if (timelineWidth) out.push(block(list(SELECTORS.timeline), `  --container-session: ${timelineWidth};`))

  const composer = forRegion(config, "composer")
  const composerWidth = composer && column(composer, NATIVE.composer)
  if (composerWidth) out.push(block(list(SELECTORS.composer), `  --container-session: ${composerWidth};`))

  // User messages: the host holds a bubble to 82% of the row and 64 characters.
  const user = forRegion(config, "userMessages")
  const userCap = user && bubble(user)
  if (userCap) out.push(block(list(SELECTORS.userMessage, ":root "), `  max-width: ${userCap};`))

  // Prose: a limit on the length of a line of running text. It only matters once the timeline is wider than the host's own
  // column, so a native timeline is left exactly as the host draws it.
  if (config.prose.enabled && timelineWidth) {
    out.push(block(list(SELECTORS.prose, ":root "), `  max-width: ${config.prose.measure}ch;`))
  }
  return out
}

function technical(config: Config): string[] {
  const out: string[] = []
  const regions: [RegionId, readonly string[]][] = [
    ["code", SELECTORS.code],
    ["diffs", SELECTORS.diffs],
    ["tools", SELECTORS.tools],
    ["reasoning", SELECTORS.reasoning],
  ]
  for (const [id, selectors] of regions) {
    const rule = forRegion(config, id)
    const width = rule && cap(rule)
    if (width) out.push(block(list(selectors, ":root "), `  max-width: ${width};`))
  }
  return out
}

/**
 * The width of the settings content column. Percentages are read against the settings area, sidebar included. A fixed
 * maximum is never below the app's own column (728px, less when the sidebar leaves less room); adaptive has that floor in
 * its own expression, and unrestricted takes all the room the gutter leaves (see `settingsGutter`).
 */
function settingsWidth(rule: Rule): string | undefined {
  const { mode, value } = rule
  if (mode === "native") return undefined
  if (mode === "unrestricted") return "none"
  if (mode === "max") return `max(min(${NATIVE.settings}px, 100% - ${NATIVE.settingsSidebar}px), ${value}px)`
  const share = `calc(${value}% - ${NATIVE.settingsSidebar}px)`
  return mode === "percent" ? `max(${MIN_SETTINGS_WIDTH}px, ${share})` : `max(${NATIVE.settings}px, min(${share}, ${NATIVE.adaptiveCap}px))`
}

/**
 * Which settings pages a rule is for: panels by id and pages carrying the opt-in marker, or every page when neither is
 * given; less the panels in `except`.
 */
interface Pages {
  readonly panels?: readonly string[]
  readonly marker?: boolean
  readonly except?: readonly string[]
}

const panelList = (ids: readonly string[]) => ids.map((id) => SELECTORS.panelId(id)).join(", ")

/** The selectors of the settings frame and of its content column for one set of pages. */
function selectorsFor(pages: Pages): { frame: string; content: string } {
  const frame = `:root ${SELECTORS.settingsFrame}`
  const content = `:root ${SELECTORS.settingsContent}`
  const frames: string[] = []
  const contents: string[] = []
  if (pages.panels?.length) {
    const list = panelList(pages.panels)
    frames.push(`${frame}:has(> .settings-content > :is(${list}))`)
    contents.push(`${content}:has(> :is(${list}))`)
  }
  if (pages.marker) {
    frames.push(`${frame}:has(> .settings-content ${SELECTORS.optIn})`)
    contents.push(`${content}:has(${SELECTORS.optIn})`)
  }
  if (!pages.panels?.length && !pages.marker) {
    frames.push(frame)
    contents.push(content)
  }
  if (pages.except?.length) {
    const list = panelList(pages.except)
    const notFrame = `:not(:has(> .settings-content > :is(${list})))`
    const notContent = `:not(:has(> :is(${list})))`
    return { frame: frames.map((s) => s + notFrame).join(",\n"), content: contents.map((s) => s + notContent).join(",\n") }
  }
  return { frame: frames.join(",\n"), content: contents.join(",\n") }
}

/**
 * The documented custom property a plugin's card grid may read: `minmax(min(100%, var(--wide-mode-card-min, 250px)), 1fr)`.
 * Set on the content column of plugin pages only, so a page that does not read it, and every page of the app itself, is
 * unchanged (see docs/contract.md).
 */
export const CARD_PROPERTY = "--wide-mode-card-min"

/**
 * The side padding of the settings frame: the rule's margin, and at least the host's own 24px. In a growing mode the margin
 * gives way where it would leave the column less than the app's own: the frame keeps room for the sidebar and a 728px
 * column (half of it is 504px each side of the centre) before it keeps the margin. A percentage may narrow the column
 * to the minimum settings width before its margins give way. Percentages of padding are read against the same settings area as the host's own padding.
 */
function settingsGutter(rule: Rule): string {
  const gutter = Math.max(NATIVE.settingsGutter, rule.margin)
  if (gutter === NATIVE.settingsGutter) return `${gutter}px`
  const minimum = rule.mode === "percent" ? MIN_SETTINGS_WIDTH : NATIVE.settings
  const half = (NATIVE.settingsSidebar + minimum) / 2
  return `min(${gutter}px, max(${NATIVE.settingsGutter}px, calc(50% - ${half}px)))`
}

function settingsRules(rule: Rule, pages: Pages, cards?: number): string[] {
  const width = settingsWidth(rule)
  if (!width) return []
  const { frame, content } = selectorsFor(pages)
  return [
    // The host centres the sidebar and column with padding that depends on 504px; centre the same pair by justification
    // instead, so the column can take any width and the gutter is the least space kept at the sides.
    block(frame, `  padding-inline: ${settingsGutter(rule)};
  justify-content: center;`),
    block(content, `  max-width: ${width};${cards === undefined ? "" : `
  ${CARD_PROPERTY}: ${cards}px;`}`),
  ]
}

function pagesCss(config: Config): string[] {
  // Below 1024px the host fits the settings page to the window itself (a menu instead of the sidebar under 768px, the sidebar
  // stacked above the content under 816px), so these rules start there and leave the host's own layout alone.
  const inner: string[] = []

  const host = resolveRegion(config, "settings")
  if (host) inner.push(...settingsRules(host, { panels: SELECTORS.hostPages }))

  const extensions = resolveRegion(config, "extensions")
  if (extensions) inner.push(...settingsRules(extensions, { panels: [SELECTORS.extensionsPage] }))

  // Plugin pages: those that opted in with the marker, or every page that is not the host's own. A page with its own
  // override is left out of the group, so its own rule below decides alone: switched off or native, nothing widens it.
  const own = Object.keys(config.plugins)
  const plugins = resolveRegion(config, "plugins")
  if (plugins) {
    inner.push(
      ...settingsRules(
        plugins,
        config.pluginScope === "all"
          ? { except: [...SELECTORS.hostPages, SELECTORS.extensionsPage, ...own] }
          : { marker: true, except: own },
        config.cards,
      ),
    )
  }

  // A plugin's own override, by the id of its settings page.
  for (const id of own) {
    const rule = resolvePlugin(config, id)
    if (rule) inner.push(...settingsRules(rule, { panels: [id] }, config.cards))
  }

  return inner.length ? [`@media (width >= 1024px) {\n${inner.map(indent).join("\n")}\n}`] : []
}

function overlays(config: Config): string[] {
  const rule = forRegion(config, "dialogs")
  if (!rule) return []
  const free = `calc(100vw - max(32px, ${rule.margin * 2}px))`
  const sizes = [
    ["large", NATIVE.dialogLarge],
    ["x-large", NATIVE.dialogXLarge],
  ] as const
  const out: string[] = []
  for (const [size, native] of sizes) {
    const width = widthOf(rule, { native, unit: "vw", cap: NATIVE.dialogAdaptiveCap })
    if (!width) continue
    const wanted = width === "none" ? free : `min(${width}, ${free})`
    out.push(block(`:root ${SELECTORS.dialog(size)}`, `  width: ${floor(rule, `min(${native}px, 100vw - 32px)`, wanted)};`))
  }
  return out
}

function views(config: Config): string[] {
  const rule = forRegion(config, "home")
  const width = rule && column(rule, NATIVE.home)
  if (!width) return []
  // Only the two-column layout (1024px and up) has a capped sessions column; below it the host draws its own.
  return [
    `@media (width >= 1024px) {\n${indent(
      block(`:root ${SELECTORS.home}`, `  max-width: ${width};\n  grid-template-columns: 256px minmax(0, 1fr);`),
    )}\n}`,
  ]
}

function indent(text: string): string {
  return text.replace(/^/gm, "  ")
}

/** The complete stylesheet for a configuration; empty when nothing is to be changed. */
export function buildCss(config: Config): string {
  if (!config.enabled) return ""
  const sections = [...conversation(config), ...technical(config), ...pagesCss(config), ...overlays(config), ...views(config)]
  if (!sections.length) return ""
  return `/* Wide Mode — generated; see docs/contract.md */\n${sections.join("\n\n")}\n`
}

/** Which regions a config changes, for the settings page's summary. */
export function activeRegions(config: Config): RegionId[] {
  if (!config.enabled) return []
  return REGIONS.map((r) => r.id).filter((id) => {
    const rule = resolveRegion(config, id)
    return rule !== undefined && rule.mode !== "native"
  })
}

export type { Mode }
export { cssEscape }
