import { expect, test } from "bun:test"
import { homeTarget, supported, widen } from "../src/core/home-width"

class Box {
  constructor(public parent: Box | null = null, public zIndex = 0) {}
  isDestroyed = false
  maxWidth: number | "100%" = 75
  getMaxWidth() {
    return this.maxWidth === "100%" ? { unit: 2, value: 100 } : { unit: 1, value: this.maxWidth }
  }
  getWidth() { return { unit: 2, value: 100 } }
  getPadding() { return { unit: 1, value: 1 } }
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
  const target = new Box()
  const restore = widen(target, "full")!
  expect(target.maxWidth).toBe("100%")
  restore()
  expect(target.maxWidth).toBe(75)
  const leave = widen(target, "readable")!
  expect(target.maxWidth).toBe(120)
  target.maxWidth = 96
  leave()
  expect(target.maxWidth).toBe(96)
  expect(widen(target, "full")).toBeUndefined()
  target.maxWidth = 75
  const dispose = widen(target, "full")!
  target.isDestroyed = true
  dispose()
  expect(target.getMaxWidth()).toEqual({ unit: 2, value: 100 })
})
