// OpenTUI exposes the original Yoga values separately from measured cells.
// Only these host layouts have been qualified. Never infer a target from size alone.
export const supported = (version: string) => ["2.4.4", "2.4.5", "2.5.1"].includes(version)
export type Width = "native" | "readable" | "full"
type Dimension = { unit: number; value: number }
interface Node {
  parent: Node | null
  isDestroyed: boolean
  zIndex: number
  getMaxWidth(): Dimension
  getWidth(): Dimension
  getFlexShrink(): number
  getPadding(edge: number): Dimension
  set maxWidth(value: number | "100%")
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
    if (matches(node.getMaxWidth(), points, 75) && matches(node.getWidth(), percent, 100) &&
      node.getFlexShrink() === 0 && matches(node.getPadding(top), points, 1)) return node
  }
}

export function widen(target: Node, mode: Exclude<Width, "native">) {
  const previous = target.getMaxWidth()
  if (target.isDestroyed || !matches(previous, points, 75)) return
  const full = mode === "full"
  target.maxWidth = full ? "100%" : 120
  return () => {
    // A subsequent layout owner may have changed the property since activation.
    if (!target.isDestroyed && matches(target.getMaxWidth(), full ? percent : points, full ? 100 : 120))
      target.maxWidth = previous.value
  }
}
