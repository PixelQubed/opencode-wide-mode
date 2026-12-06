import { describe, expect, test } from "bun:test"
import { DEFAULT_CONFIG, parse, sanitise } from "../src/core/config"
import { buildCss } from "../src/core/css"
import { SELECTORS, TESTED, applies, cssEscape, support } from "../src/core/host"

describe("host support", () => {
  test("the tested range is tested, other 2.x releases are untested but applied, other majors are not applied", () => {
    expect(support("2.4.4").kind).toBe("tested")
    expect(support("2.4.5").kind).toBe("tested")
    expect(support("v2.4.5").kind).toBe("tested")
    expect(support("2.4.5-beta.1").kind).toBe("tested")
    expect(support("2.4.3").kind).toBe("untested")
    expect(support("2.5.0").kind).toBe("untested")
    expect(support("3.0.0").kind).toBe("unsupported")
    expect(support("1.9.9").kind).toBe("unsupported")
    expect(support(undefined).kind).toBe("unknown")
    expect(support("dev").kind).toBe("unknown")
    expect(TESTED.from[0]).toBe(TESTED.to[0])
  })

  test("only an unsupported host is left alone", () => {
    expect(applies(support("2.9.0"))).toBe(true)
    expect(applies(support(undefined))).toBe(true)
    expect(applies(support("3.0.0"))).toBe(false)
  })
})

describe("selectors", () => {
  test("a value is escaped for a quoted attribute selector", () => {
    expect(cssEscape('a"b')).toBe(String.raw`a\22 b`)
    expect(cssEscape(String.raw`a\b`)).toBe(String.raw`a\5c b`)
    expect(cssEscape("a\nb")).toBe(String.raw`a\a b`)
    expect(SELECTORS.panelId('x"]')).toBe(String.raw`[id$="-content-x\22 ]"]`)
  })
})

describe("generated stylesheet", () => {
  // Whatever is stored, the stylesheet is made of constants and clamped numbers: no stored text can reach it.
  const junk: unknown[] = [
    null, undefined, 0, -1, NaN, Infinity, "x", "</style><script>", [], {}, true, 1e308,
    { mode: "percent", value: Infinity, margin: NaN },
    { mode: "max", value: -1e9, margin: 1e9 },
    { mode: "javascript:alert(1)", value: "100%; } body { display: none", margin: "0" },
  ]
  test("damaged values give a valid stylesheet that contains none of them", () => {
    const seen = new Set<string>()
    for (const a of junk) {
      for (const b of junk) {
        const config = sanitise({
          enabled: true,
          global: a,
          prose: { enabled: true, measure: b },
          cards: b,
          pluginScope: a,
          regions: { timeline: a, dialogs: b, settings: a, home: b, code: a },
          plugins: { acme: b, "</style>": a, "a\"]{}": a },
        })
        const css = buildCss(config)
        seen.add(css)
        expect(css).not.toMatch(/NaN|undefined|Infinity|null|<|javascript|display: none/)
        expect((css.match(/\{/g) ?? []).length).toBe((css.match(/\}/g) ?? []).length)
        expect(parse(JSON.stringify(config))).toEqual(config)
      }
    }
    expect(seen.size).toBeGreaterThan(1)
  })

  test("the default stylesheet names only the host's attributes and the documented property", () => {
    const css = buildCss(DEFAULT_CONFIG)
    const words = new Set(css.match(/--[a-z-]+/g))
    expect([...words].sort()).toEqual(["--container-session", "--wide-mode-card-min"])
  })
})
