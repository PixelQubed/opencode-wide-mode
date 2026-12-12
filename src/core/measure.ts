/**
 * The same widths css.ts writes, worked out in numbers, for the settings page's preview ("what would my 3440px monitor
 * get?"). A test compares each result with the CSS expression it mirrors, so the preview cannot drift from what the host
 * is actually given.
 */
import { MIN_SETTINGS_WIDTH, resolveRegion, type Config, type RegionId, type Rule } from "./config"
import { NATIVE } from "./host"

const px = (n: number) => Math.max(0, Math.round(n))

/** A column inside a container of `container` pixels: the timeline, composer and home columns. */
export function columnWidth(rule: Rule | undefined, native: number, container: number): number {
  if (!rule || rule.mode === "native") return px(Math.min(native, container))
  const free = container - rule.margin * 2
  const share = (container * rule.value) / 100
  const raw =
    rule.mode === "unrestricted"
      ? free
      : rule.mode === "max"
        ? Math.min(rule.value, free)
        : rule.mode === "percent"
          ? Math.min(share, free)
          : Math.min(Math.max(native, Math.min(share, NATIVE.adaptiveCap)), free)
  // A growing mode is never narrower than the app's own column in the same container (see `floor` in css.ts).
  return px(rule.mode === "percent" ? raw : Math.max(Math.min(native, container), raw))
}

/** The side padding of the settings frame in a settings area of `area` pixels (see `settingsGutter` in css.ts). */
export function settingsGutter(rule: Rule, area: number): number {
  const gutter = Math.max(NATIVE.settingsGutter, rule.margin)
  const minimum = rule.mode === "percent" ? MIN_SETTINGS_WIDTH : NATIVE.settings
  return Math.min(gutter, Math.max(NATIVE.settingsGutter, area / 2 - (NATIVE.settingsSidebar + minimum) / 2))
}

/** The settings content column, in a settings area of `area` pixels (the sidebar is part of the area). */
export function settingsColumn(rule: Rule | undefined, area: number): number {
  // The app's own column is 728px, less when the sidebar and its gutters leave less room (a narrow window).
  if (!rule || rule.mode === "native") return px(Math.min(NATIVE.settings, area - NATIVE.settingsGutter * 2 - NATIVE.settingsSidebar))
  const usable = area - settingsGutter(rule, area) * 2
  const available = usable - NATIVE.settingsSidebar
  const share = (usable * rule.value) / 100 - NATIVE.settingsSidebar
  if (rule.mode === "unrestricted") return px(available)
  // A growing mode is never narrower than the app's own column (see `settingsWidth` in css.ts).
  if (rule.mode === "max") return px(Math.min(Math.max(Math.min(NATIVE.settings, available), rule.value), available))
  if (rule.mode === "percent") return px(Math.min(Math.max(MIN_SETTINGS_WIDTH, share), available))
  return px(Math.min(Math.max(NATIVE.settings, Math.min(share, NATIVE.adaptiveCap)), available))
}

/** A large dialog's width in a window of `window` pixels. */
export function dialogWidth(rule: Rule | undefined, native: number, window: number): number {
  const free = window - Math.max(32, (rule?.margin ?? 0) * 2)
  if (!rule || rule.mode === "native") return px(Math.min(native, window - 32))
  const share = (window * rule.value) / 100
  const raw =
    rule.mode === "unrestricted"
      ? free
      : rule.mode === "max"
        ? Math.min(rule.value, free)
        : rule.mode === "percent"
          ? Math.min(share, free)
          : Math.min(Math.max(native, Math.min(share, NATIVE.dialogAdaptiveCap)), free)
  return px(rule.mode === "percent" ? raw : Math.max(Math.min(native, window - 32), raw))
}

/** The space the app leaves around its screens: a screen is the window less this, centred in it. */
export const FRAME = 16
/** From this window width the settings page lays out sidebar and column as one centred group; below it the app fits them to the window. */
export const SETTINGS_BREAKPOINT = 1024
/** The room the app keeps for a side panel (and the gap beside it) when it works out the conversation pane's width. */
export const PANEL = 328
/** The conversation pane with a side panel open: never narrower or wider than these, whatever the window. */
export const PANE_MIN = 400
export const PANE_MAX = 2728

/** A horizontal span in window coordinates, in CSS pixels. */
export interface Span {
  readonly left: number
  readonly width: number
}

export type PreviewKey = "timeline" | "composer" | "settings" | "dialogs" | "home"

/** One region as the preview draws it: all spans share the window's coordinates, so one scale draws them all. */
export interface PreviewRow {
  readonly key: PreviewKey
  /** The percentage rule has reached the settings content minimum. */
  readonly atMinimum?: boolean
  /** The space the region is centred in. */
  readonly area: Span
  /** The app's own width for the region, centred in the same area. */
  readonly native: Span
  /** The width Wide Mode gives it, centred in the same area. */
  readonly configured: Span
  /** What sits beside the region inside the area, if anything: a side panel, or the settings sidebar. */
  readonly aside?: { readonly kind: "panel" | "sidebar"; readonly span: Span }
  /** False when the app does not show the region at this window width (the home columns below 1024px). */
  readonly shown: boolean
}

const centred = (area: Span, width: number): Span => ({ left: Math.round(area.left + (area.width - width) / 2), width })

/**
 * Where each region sits in a window of `width` pixels, centred in the space the app gives it: the conversation and
 * composer in the pane a side panel leaves, the settings sidebar and column as one group, a dialog in the window, the home
 * columns in the frame. A test compares these numbers with the CSS; `tools/check-preview.mjs` compares them with the real
 * window.
 */
export function previewLayout(config: Config, width: number, panelOpen: boolean): PreviewRow[] {
  const frame: Span = { left: FRAME / 2, width: Math.max(0, width - FRAME) }
  // The app sets the pane's width to max(400px, min(2728px, max(400px, 100% - 328px))); the side panel takes the rest.
  const pane: Span = panelOpen
    ? { left: frame.left, width: Math.max(PANE_MIN, Math.min(PANE_MAX, Math.max(PANE_MIN, frame.width - PANEL))) }
    : frame
  const panel = panelOpen
    ? { kind: "panel" as const, span: { left: pane.left + pane.width, width: Math.max(0, frame.width - pane.width) } }
    : undefined
  const rule = (id: RegionId) => (config.enabled ? resolveRegion(config, id) : undefined)

  const column = (key: "timeline" | "composer", native: number): PreviewRow => ({
    key,
    area: pane,
    native: centred(pane, columnWidth(undefined, native, pane.width)),
    configured: centred(pane, columnWidth(rule(key), native, pane.width)),
    aside: panel,
    shown: true,
  })

  // The settings sidebar, its gap and the column are one group, centred in the frame; the column is the part that grows.
  const group = (content: number): { all: Span; sidebar: Span; content: Span } => {
    const all = centred(frame, NATIVE.settingsSidebar + content)
    return { all, sidebar: { left: all.left, width: 256 }, content: { left: all.left + 256 + 28, width: content } }
  }
  // Below 1024px the app fits the page to the window (sidebar and column share the width) and Wide Mode changes nothing.
  const settingsShown = width >= SETTINGS_BREAKPOINT
  const settingsNative = group(settingsColumn(undefined, frame.width))
  const settingsRule = rule("settings")
  const settingsWide = group(settingsColumn(settingsRule, frame.width))

  const dialogArea: Span = { left: 0, width }
  const homeShown = width >= 1024

  return [
    column("timeline", NATIVE.timeline),
    column("composer", NATIVE.composer),
    {
      key: "settings",
      area: frame,
      native: settingsNative.content,
      configured: settingsWide.content,
      aside: { kind: "sidebar", span: settingsWide.sidebar },
      shown: settingsShown,
      atMinimum: settingsShown && settingsRule?.mode === "percent" && settingsWide.content.width === MIN_SETTINGS_WIDTH,
    },
    {
      key: "dialogs",
      area: dialogArea,
      native: centred(dialogArea, dialogWidth(undefined, NATIVE.dialogLarge, width)),
      configured: centred(dialogArea, dialogWidth(rule("dialogs"), NATIVE.dialogLarge, width)),
      shown: true,
    },
    {
      key: "home",
      area: frame,
      native: centred(frame, homeShown ? columnWidth(undefined, NATIVE.home, frame.width) : 0),
      configured: centred(frame, homeShown ? columnWidth(rule("home"), NATIVE.home, frame.width) : 0),
      shown: homeShown,
    },
  ]
}
