/**
 * Wide Mode's configuration: what it is, what is valid, and how a stored value that is missing, old or damaged is made
 * valid again. Pure data and functions, no Desktop APIs, so every rule here is unit-tested.
 *
 * Inheritance: a region's width is the global default with the region's own explicit fields laid over it, and a
 * per-plugin page override is laid over the plugin-page region. A field that is not set inherits; nothing is copied
 * into a region until the user changes it, so changing the global default keeps moving every region that follows it.
 */

/** How a region's width is decided. `native` leaves the host's own layout alone. */
export const MODES = ["native", "adaptive", "percent", "max", "unrestricted"] as const
export type Mode = (typeof MODES)[number]

/** A complete width rule. `value` is a percentage for `percent` and `adaptive`, pixels for `max`, ignored otherwise. */
export interface Rule {
  readonly mode: Mode
  readonly value: number
  /** The least space kept free on each side of the region, in CSS pixels. */
  readonly margin: number
}

/** Fields the user set explicitly for one region; anything missing inherits. */
export interface Override {
  readonly enabled?: boolean
  readonly mode?: Mode
  readonly value?: number
  readonly margin?: number
}

/** Prose readability, kept apart from width: it limits the length of a line of running text, in characters. */
export interface Prose {
  readonly enabled: boolean
  readonly measure: number
}

export interface Config {
  readonly version: 1
  /** The master switch. Off, Wide Mode adds no CSS at all. */
  readonly enabled: boolean
  readonly global: Rule
  readonly prose: Prose
  /** Explicit overrides by region id (see `REGIONS`). */
  readonly regions: Readonly<Record<string, Override>>
  /** Which plugin pages the `plugins` region reaches: those that opted in, or every plugin page. */
  readonly pluginScope: "optin" | "all"
  /** The least width of a card in the card grids of plugin pages that use the Wide Mode card size, in CSS pixels. */
  readonly cards: number
  /** Explicit overrides by the `SettingsPage` id of a plugin. */
  readonly plugins: Readonly<Record<string, Override>>
}

export const LIMITS = {
  percent: { min: 40, max: 100 },
  max: { min: 320, max: 8000 },
  margin: { min: 0, max: 400 },
  measure: { min: 40, max: 200 },
  cards: { min: 200, max: 600 },
} as const

/** Percentage mode can narrow a settings page, but keep space for its controls. */
export const MIN_SETTINGS_WIDTH = LIMITS.max.min

/**
 * A card is never narrower on a wide page than on the app's own page. A grid of cards with a 250px minimum has two columns
 * of about 358px in the app's 728px column, and on a wide page would pack in eight cards of 254px. 380px keeps them a
 * little larger than native: five columns of about 420px at 2126px, three at 1300px.
 */
export const DEFAULT_CARDS = 380

export const DEFAULT_RULE: Rule = { mode: "adaptive", value: 80, margin: 24 }
// Off by default: conversation text follows the width of the column like everything else. A limit on the length of a line
// of text is the reader's choice (Settings › Wide Mode › Readable text), and applies to running prose only.
export const DEFAULT_PROSE: Prose = { enabled: false, measure: 90 }

export const DEFAULT_CONFIG: Config = {
  version: 1,
  enabled: true,
  global: DEFAULT_RULE,
  prose: DEFAULT_PROSE,
  regions: {},
  pluginScope: "optin",
  cards: DEFAULT_CARDS,
  plugins: {},
}

/** What a region is: its place in the settings page, and how its value is read. */
export interface RegionInfo {
  readonly id: string
  readonly group: "conversation" | "technical" | "pages" | "overlays" | "views"
  /**
   * `column`: sets a column of its own. `inner`: caps a block inside its row, so it is never wider than that row.
   * `bubble`: a block that is as wide as its text up to a share of its row (message bubbles).
   */
  readonly kind: "column" | "inner" | "bubble"
  /** Modes that make sense for the region; the settings page offers only these. */
  readonly modes: readonly Mode[]
}

const COLUMN: readonly Mode[] = ["native", "adaptive", "percent", "max", "unrestricted"]
// A block inside its row can only be as wide as the row, so it is capped in pixels: a percentage of a nested container
// would compound with the percentages around it.
const INNER: readonly Mode[] = ["native", "max"]

export const REGIONS = [
  { id: "timeline", group: "conversation", kind: "column", modes: COLUMN },
  { id: "userMessages", group: "conversation", kind: "bubble", modes: COLUMN },
  { id: "composer", group: "conversation", kind: "column", modes: COLUMN },
  { id: "code", group: "technical", kind: "inner", modes: INNER },
  { id: "diffs", group: "technical", kind: "inner", modes: INNER },
  { id: "tools", group: "technical", kind: "inner", modes: INNER },
  { id: "reasoning", group: "technical", kind: "inner", modes: INNER },
  { id: "settings", group: "pages", kind: "column", modes: COLUMN },
  { id: "extensions", group: "pages", kind: "column", modes: COLUMN },
  { id: "plugins", group: "pages", kind: "column", modes: COLUMN },
  { id: "dialogs", group: "overlays", kind: "column", modes: COLUMN },
  { id: "home", group: "views", kind: "column", modes: COLUMN },
] as const satisfies readonly RegionInfo[]

export type RegionId = (typeof REGIONS)[number]["id"]
export const REGION_IDS: readonly RegionId[] = REGIONS.map((region) => region.id)
export const GROUPS = ["conversation", "technical", "pages", "overlays", "views"] as const

export function regionInfo(id: string): RegionInfo | undefined {
  return REGIONS.find((region) => region.id === id)
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(value)))

/** The valid range of `value` for a mode. */
export function valueRange(mode: Mode): { min: number; max: number; unit: "%" | "px" } | undefined {
  if (mode === "percent" || mode === "adaptive") return { ...LIMITS.percent, unit: "%" }
  if (mode === "max") return { ...LIMITS.max, unit: "px" }
  return undefined
}

/** The value a mode starts at when the user switches to it. */
export function defaultValue(mode: Mode): number {
  return mode === "max" ? 1200 : mode === "percent" ? 90 : 80
}

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value)
}

/** Reads one override from unknown data, keeping only fields that are valid for their mode. */
export function sanitiseOverride(input: unknown): Override | undefined {
  if (typeof input !== "object" || input === null) return undefined
  const raw = input as Record<string, unknown>
  const out: { enabled?: boolean; mode?: Mode; value?: number; margin?: number } = {}
  if (typeof raw.enabled === "boolean") out.enabled = raw.enabled
  if (typeof raw.mode === "string" && (MODES as readonly string[]).includes(raw.mode)) out.mode = raw.mode as Mode
  if (finite(raw.value)) out.value = Math.round(raw.value)
  if (finite(raw.margin)) out.margin = clamp(raw.margin, LIMITS.margin.min, LIMITS.margin.max)
  return Object.keys(out).length ? out : undefined
}

function sanitiseRule(input: unknown, fallback: Rule): Rule {
  const raw = typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {}
  const mode = typeof raw.mode === "string" && (MODES as readonly string[]).includes(raw.mode) ? (raw.mode as Mode) : fallback.mode
  const range = valueRange(mode)
  const value = finite(raw.value) ? raw.value : mode === fallback.mode ? fallback.value : defaultValue(mode)
  return {
    mode,
    value: range ? clamp(value, range.min, range.max) : fallback.value,
    margin: finite(raw.margin) ? clamp(raw.margin, LIMITS.margin.min, LIMITS.margin.max) : fallback.margin,
  }
}

/** The ids a plugin page may be given an override under: plain characters only, and never a name that means something to an object. */
const PLUGIN_ID = /^[A-Za-z0-9._:@/-]{1,120}$/
const RESERVED_IDS = new Set(["__proto__", "constructor", "prototype"])
export function isPluginId(id: string): boolean {
  return PLUGIN_ID.test(id) && !RESERVED_IDS.has(id)
}

/** A plugin page's own override, if one was set for exactly this id (an inherited property such as `toString` is not one). */
export function pluginOverride(config: Config, id: string): Override | undefined {
  return Object.hasOwn(config.plugins, id) ? config.plugins[id] : undefined
}

function sanitiseMap(input: unknown, allowed?: (key: string) => boolean): Record<string, Override> {
  const out: Record<string, Override> = {}
  if (typeof input !== "object" || input === null) return out
  for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
    if (allowed && !allowed(key)) continue
    // Ids become part of a CSS attribute selector; the generator also escapes them, but an odd id is refused here.
    if (!isPluginId(key)) continue
    const override = sanitiseOverride(value)
    if (override) out[key] = override
  }
  return out
}

/**
 * Makes whatever was stored a valid Config: unknown keys are dropped, numbers are clamped, and a value that cannot be
 * read falls back to its default. It never throws, so a damaged store can only ever cost the settings, not the window.
 */
export function sanitise(input: unknown): Config {
  const raw = typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {}
  const prose = typeof raw.prose === "object" && raw.prose !== null ? (raw.prose as Record<string, unknown>) : {}
  return {
    version: 1,
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : DEFAULT_CONFIG.enabled,
    global: sanitiseRule(raw.global, DEFAULT_RULE),
    prose: {
      enabled: typeof prose.enabled === "boolean" ? prose.enabled : DEFAULT_PROSE.enabled,
      measure: finite(prose.measure) ? clamp(prose.measure, LIMITS.measure.min, LIMITS.measure.max) : DEFAULT_PROSE.measure,
    },
    regions: sanitiseMap(raw.regions, (key) => regionInfo(key) !== undefined),
    pluginScope: raw.pluginScope === "all" ? "all" : "optin",
    cards: finite(raw.cards) ? clamp(raw.cards, LIMITS.cards.min, LIMITS.cards.max) : DEFAULT_CARDS,
    plugins: sanitiseMap(raw.plugins),
  }
}

/** Reads the stored text (see the store in gui.tsx); anything that is not valid JSON reads as the defaults. */
export function parse(text: string | undefined): Config {
  if (!text) return DEFAULT_CONFIG
  try {
    return sanitise(JSON.parse(text))
  } catch {
    return DEFAULT_CONFIG
  }
}

export function serialise(config: Config): string {
  return JSON.stringify(config)
}

/** A region's effective rule: the global default under the region's explicit fields, or `undefined` when it is switched off. */
export function resolveRegion(config: Config, id: RegionId): Rule | undefined {
  return resolveOverride(config, config.regions[id])
}

/**
 * A plugin page's effective rule: global, then the plugin-page region, then the plugin's own override. A plugin's
 * override can switch its page on while the region is off, and off while the region is on.
 */
export function resolvePlugin(config: Config, pluginId: string): Rule | undefined {
  const region = config.regions.plugins
  const own = pluginOverride(config, pluginId)
  if (own?.enabled === false) return undefined
  if (region?.enabled === false && own?.enabled !== true) return undefined
  return layer(layer(config.global, region), own)
}

function resolveOverride(config: Config, override: Override | undefined, ignoreEnabled = false): Rule | undefined {
  if (!ignoreEnabled && override?.enabled === false) return undefined
  return layer(config.global, override)
}

/** A rule with an override's explicit fields laid over it; what the settings page shows for a row, switched on or not. */
export function layer(base: Rule, override: Override | undefined): Rule {
  const mode = override?.mode ?? base.mode
  const range = valueRange(mode)
  // A value is only meaningful for the mode it was set in, so a changed mode without its own value takes the mode's default
  // instead of a percentage read as pixels.
  const inherited = override?.mode !== undefined && override.mode !== base.mode ? defaultValue(mode) : base.value
  const value = override?.value ?? inherited
  return { mode, value: range ? clamp(value, range.min, range.max) : base.value, margin: override?.margin ?? base.margin }
}

/** Whether the user has set anything for the region (it is not simply following the global default). */
export function isOverridden(config: Config, id: RegionId): boolean {
  return config.regions[id] !== undefined
}

/** The same config with a region's override replaced; `undefined` clears it so the region follows the default again. */
export function withRegion(config: Config, id: RegionId, override: Override | undefined): Config {
  const regions = { ...config.regions }
  if (override && Object.keys(override).length) regions[id] = override
  else delete regions[id]
  return { ...config, regions }
}

export function withPlugin(config: Config, id: string, override: Override | undefined): Config {
  const plugins = { ...config.plugins }
  if (override && Object.keys(override).length) plugins[id] = override
  else delete plugins[id]
  return { ...config, plugins }
}

/** Merges fields into a region's override, dropping fields that now equal nothing (kept simple: callers pass explicit values). */
export function patchOverride(current: Override | undefined, patch: Override): Override {
  const next: { -readonly [K in keyof Override]: Override[K] } = { ...current, ...patch }
  if (patch.mode !== undefined && patch.mode !== current?.mode && patch.value === undefined) delete next.value
  return next
}
