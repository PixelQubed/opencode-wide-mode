import { DEFAULT_RULE, LIMITS, MODES, defaultValue, type Mode } from "./config"
import { columnWidth } from "./measure"

// OpenTUI exposes the original Yoga values separately from measured cells.
// Only these host layouts have been qualified. Never infer a target from size alone.
export const supported = (version: string) => ["2.4.4", "2.4.5", "2.5.1"].includes(version)
export type Field = "adaptive" | "max" | "percent"
export type Width = Record<Field, number> & { width: Mode }
export type StoredWidth = Partial<Record<Field, number>> & { width?: Mode | "full" | "readable" }

const native = 75
export const defaults: Width = { width: "native", percent: defaultValue("percent"), adaptive: 120, max: 120 }
const columns = { min: native, max: 1000 }
export const limits = { percent: LIMITS.percent, adaptive: columns, max: columns }

export function parseWidth(field: Field, raw: string) {
  const value = raw.trim()
  if (!/^\d+$/.test(value)) return
  const n = Number(value)
  const { min, max } = limits[field]
  if (Number.isSafeInteger(n) && n >= min && n <= max) return n
}

export function preferences(stored: StoredWidth): Width {
  const mode = stored.width === "full" ? "unrestricted" : stored.width === "readable" ? "max" : stored.width
  const field = (key: Field) => parseWidth(key, String(stored[key])) ?? defaults[key]
  return {
    width: MODES.find(m => m === mode) ?? "native",
    percent: field("percent"), adaptive: field("adaptive"), max: field("max"),
  }
}

// The shared column function operates in the units of its inputs. Supply a
// terminal cap for adaptive mode so no Desktop dimensions enter the calculation.
export function effective(prefs: Width, room: number) {
  const free = Number.isFinite(room) ? Math.max(0, Math.floor(room)) : 0
  const mode = prefs.width === "adaptive" ? "max" : prefs.width
  const value = prefs.width === "adaptive" ? Math.min(prefs.adaptive, free * DEFAULT_RULE.value / 100)
    : mode === "percent" ? prefs.percent : prefs.max
  const size = columnWidth({ mode, value, margin: 0 }, native, free)
  return mode === "percent" ? Math.min(free, Math.max(40, size)) : size
}

type Dimension = { unit: number; value: number }
interface Node {
  parent: Node | null
  isDestroyed: boolean
  zIndex: number
  getMaxWidth(): Dimension
  getWidth(): Dimension
  getFlexShrink(): number
  getPadding(edge: number): Dimension
  readonly width: number
  on(event: "resize", handler: () => void): void
  off(event: "resize", handler: () => void): void
  set maxWidth(value: number)
}
const points = 1, percent = 2, top = 1
const matches = (size: Dimension, unit: number, value: number) => size.unit === unit && size.value === value

export function homeTarget(location: Node | undefined, editor: Node | null) {
  if (!location || !editor || location.isDestroyed || editor.isDestroyed) return
  const path = new Set<Node>()
  for (let node: Node | null = editor; node; node = node.parent) path.add(node)
  for (let node = location.parent; node; node = node.parent) {
    if (!path.has(node) || node.isDestroyed || node.zIndex !== 1000) continue
    if (typeof node.getMaxWidth !== "function" || typeof node.getWidth !== "function" ||
      typeof node.getPadding !== "function" || typeof node.getFlexShrink !== "function") return
    if (matches(node.getMaxWidth(), points, native) && matches(node.getWidth(), percent, 100) &&
      node.getFlexShrink() === 0 && matches(node.getPadding(top), points, 1)) return node
  }
}

export function available(target: Node) {
  const parent = target.parent
  if (target.isDestroyed || !parent || parent.isDestroyed || typeof parent.getPadding !== "function") return
  const left = parent.getPadding(0), right = parent.getPadding(2)
  if (left.unit !== points || right.unit !== points) return
  const room = parent.width - left.value - right.value
  return Number.isFinite(room) && room > 0 ? room : undefined
}

export function widen(target: Node, prefs: Width) {
  const parent = target.parent
  if (target.isDestroyed || !parent || parent.isDestroyed || prefs.width === "native" ||
      typeof parent.on !== "function" || typeof parent.off !== "function") return
  const previous = target.getMaxWidth()
  if (!matches(previous, points, native)) return
  let owned = previous.value
  let released = false
  function release() {
    if (released) return
    released = true
    if (!parent!.isDestroyed) parent!.off("resize", apply)
    if (!target.isDestroyed && matches(target.getMaxWidth(), points, owned)) target.maxWidth = previous.value
  }
  function apply() {
    if (released) return
    if (target.isDestroyed || !matches(target.getMaxWidth(), points, owned)) return release()
    const room = available(target)
    if (!room) return
    const cap = effective(prefs, room)
    if (cap === owned) return
    owned = cap
    target.maxWidth = cap
  }
  parent.on("resize", apply)
  apply()
  return release
}
