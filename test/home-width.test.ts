import { expect, test } from "bun:test"
import { available, defaults, effective, homeTarget, parseWidth, preferences, supported, widen } from "../src/core/home-width"

class Box {
  constructor(public parent: Box | null = null, public zIndex = 0) {}
  isDestroyed = false
  width = 150
  handlers = new Set<() => void>()
  on(_: "resize", handler: () => void) { this.handlers.add(handler) }
  off(_: "resize", handler: () => void) { this.handlers.delete(handler) }
  maxWidth = 75
  getMaxWidth() {
    return { unit: 1, value: this.maxWidth }
  }
  getWidth() { return { unit: 2, value: 100 } }
  getPadding(edge: number) { return { unit: 1, value: edge === 1 ? 1 : 2 } }
  getFlexShrink() { return 0 }
}

test("requires a known host and a shared Home prompt ancestor with its original Yoga properties", () => {
  expect(supported("2.5.1")).toBe(true)
  expect(supported("2.5.2")).toBe(false)
  const panel = new Box(null, 1000)
  const footer = new Box(new Box(panel))
  const editor = new Box(panel)
  expect(homeTarget(footer, editor)).toBe(panel)
  expect(homeTarget(footer, new Box())).toBeUndefined()
  expect(homeTarget(undefined, editor)).toBeUndefined()
  expect(homeTarget(footer, null)).toBeUndefined()
  panel.maxWidth = 90
  expect(homeTarget(footer, editor)).toBeUndefined()
  panel.maxWidth = 75
  panel.getPadding = () => ({ unit: 1, value: 0 })
  expect(homeTarget(footer, editor)).toBeUndefined()
})

test("release restores only the owned maximum on a live target", () => {
  const parent = new Box()
  const target = new Box(parent)
  expect(available(target)).toBe(146)
  const restore = widen(target, preferences({ width: "full" }))!
  expect(target.maxWidth).toBe(146)
  restore()
  expect(target.maxWidth).toBe(75)
  const leave = widen(target, preferences({ width: "readable" }))!
  expect(target.maxWidth).toBe(120)
  target.maxWidth = 96
  leave()
  expect(target.maxWidth).toBe(96)
  expect(widen(target, preferences({ width: "full" }))).toBeUndefined()
  target.maxWidth = 75
  const dispose = widen(target, preferences({ width: "full" }))!
  target.isDestroyed = true
  dispose()
  expect(target.getMaxWidth()).toEqual({ unit: 1, value: 146 })
  expect(parent.handlers.size).toBe(0)
})

test("recomputes against the live interior and relinquishes other plugins' changes", () => {
  const parent = new Box()
  const target = new Box(parent)
  const resize = (width: number) => {
    parent.width = width
    parent.handlers.forEach(notify => notify())
    return target.maxWidth
  }
  const restore = widen(target, { ...defaults, width: "percent", percent: 65 })!
  expect(target.maxWidth).toBe(95)
  expect(resize(34)).toBe(30)
  expect(resize(64)).toBe(40)
  expect(resize(304)).toBe(195)
  target.maxWidth = 101
  expect(resize(200)).toBe(101)
  expect(parent.handlers.size).toBe(0)
  restore()
  expect(target.maxWidth).toBe(101)
})

test("migrates presets, enforces integer limits and keeps each requested width", () => {
  expect(preferences({ width: "readable" })).toEqual({ ...defaults, width: "max" })
  expect(preferences({ width: "full" }).width).toBe("unrestricted")
  expect(preferences({ percent: 101, max: 74, adaptive: Infinity })).toEqual(defaults)
  for (const raw of ["", "-85", "0", "39", "101", "64.2", "9e1", "80%", "9".repeat(100)]) {
    expect(parseWidth("percent", raw)).toBeUndefined()
  }
  expect(parseWidth("percent", " 40 ")).toBe(40)
  expect(parseWidth("percent", "100")).toBe(100)
  expect(parseWidth("max", "75")).toBe(75)
  expect(parseWidth("adaptive", "1000")).toBe(1000)
  expect(parseWidth("max", "1001")).toBeUndefined()
  const prefs = { ...defaults, adaptive: 153, max: 119, percent: 60 }
  for (const width of ["native", "adaptive", "max", "percent", "unrestricted"] as const) {
    const at = (room: number) => effective({ ...prefs, width }, room)
    expect([0, 25, 150, 400].map(at)).toEqual([0, 25, ...{
      native: [75, 75], adaptive: [120, 153], percent: [90, 240], max: [119, 119], unrestricted: [150, 400],
    }[width]])
  }
})
