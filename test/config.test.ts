import { describe, expect, test } from "bun:test"
import { DEFAULT_CONFIG, isPluginId, parse, pluginOverride, resolvePlugin, resolveRegion, sanitise, serialise, withRegion } from "../src/core/config"

describe("config", () => {
  test("damaged storage reads as the defaults", () => {
    expect(parse(undefined)).toEqual(DEFAULT_CONFIG)
    expect(parse("{not json")).toEqual(DEFAULT_CONFIG)
    expect(parse("42")).toEqual(DEFAULT_CONFIG)
  })

  test("values are clamped and unknown fields dropped", () => {
    const c = sanitise({ global: { mode: "percent", value: 5000, margin: -3 }, prose: { measure: 1 }, regions: { timeline: { mode: "bogus", value: 70.4 }, nope: { mode: "max" } }, extra: 1 })
    expect(c.global).toEqual({ mode: "percent", value: 100, margin: 0 })
    expect(c.prose.measure).toBe(40)
    expect(c.regions).toEqual({ timeline: { value: 70 } })
    expect("extra" in c).toBe(false)
  })

  test("a round trip is lossless", () => {
    const c = withRegion(DEFAULT_CONFIG, "code", { mode: "max", value: 1234 })
    expect(parse(serialise(c))).toEqual(c)
  })

  test("regions inherit the global default and only override what they set", () => {
    const base = sanitise({ global: { mode: "percent", value: 70, margin: 10 } })
    expect(resolveRegion(base, "timeline")).toEqual({ mode: "percent", value: 70, margin: 10 })
    const own = withRegion(base, "timeline", { margin: 50 })
    expect(resolveRegion(own, "timeline")).toEqual({ mode: "percent", value: 70, margin: 50 })
    const moved = sanitise({ ...own, global: { mode: "percent", value: 60, margin: 10 } })
    expect(resolveRegion(moved, "timeline")?.value).toBe(60)
  })

  test("a region that changes mode does not read the default's percentage as pixels", () => {
    const c = withRegion(DEFAULT_CONFIG, "code", { mode: "max" })
    expect(resolveRegion(c, "code")).toEqual({ mode: "max", value: 1200, margin: 24 })
  })

  test("a region can be switched off and the plugin override still layers", () => {
    const c = withRegion(DEFAULT_CONFIG, "timeline", { enabled: false })
    expect(resolveRegion(c, "timeline")).toBeUndefined()
    const p = sanitise({ regions: { plugins: { mode: "max", value: 1000 } }, plugins: { acme: { margin: 80 } } })
    expect(resolvePlugin(p, "acme")).toEqual({ mode: "max", value: 1000, margin: 80 })
    expect(resolvePlugin(p, "other")).toEqual({ mode: "max", value: 1000, margin: 24 })
  })
})

describe("plugin ids", () => {
  test("names that mean something to an object are refused, and inherited properties are not overrides", () => {
    const stored = JSON.parse('{"plugins":{"__proto__":{"enabled":true},"constructor":{"mode":"max","value":900},"ok":{"enabled":true}}}')
    const c = sanitise(stored)
    expect(Object.keys(c.plugins)).toEqual(["ok"])
    expect(Object.getPrototypeOf(c.plugins)).toBe(Object.prototype)
    expect(isPluginId("toString")).toBe(true)
    expect(pluginOverride(c, "toString")).toBeUndefined()
    expect(resolvePlugin(c, "toString")).toEqual(resolvePlugin(DEFAULT_CONFIG, "toString"))
    expect(isPluginId("__proto__")).toBe(false)
    expect(isPluginId('a"]{x:y}')).toBe(false)
    expect(isPluginId("a".repeat(121))).toBe(false)
  })
})
