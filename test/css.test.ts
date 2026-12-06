import { describe, expect, test } from "bun:test"
import { DEFAULT_CONFIG, sanitise, withPlugin, withRegion, type Config } from "../src/core/config"
import { activeRegions, buildCss } from "../src/core/css"

const config = (patch: Partial<Config> = {}): Config => ({ ...DEFAULT_CONFIG, ...patch })

describe("buildCss", () => {
  test("a switched-off config adds nothing", () => {
    expect(buildCss(config({ enabled: false }))).toBe("")
  })

  test("plugin pages get the card size, and no other page does", () => {
    const css = buildCss(config())
    // The one place the property is written: the content column of the plugin pages (opt-in marker and known pages).
    const rules = [...css.matchAll(/([^{}]*)\{[^{}]*--wide-mode-card-min: (\d+)px;[^{}]*\}/g)]
    expect(rules.length).toBe(1)
    expect(rules[0]![2]).toBe("380")
    // Its selector is the plugin pages' content column: the opt-in marker, not the app's own pages.
    expect(rules[0]![1]).toContain("[data-wide-mode]")
    expect(rules[0]![1]).not.toContain("-content-general")
    expect(rules[0]![1]).not.toContain("-content-extensions")
    expect(buildCss(config({ cards: 450 }))).toContain("--wide-mode-card-min: 450px;")
    // A plugin's own override carries it too; a native plugin page carries nothing.
    expect(buildCss(withPlugin(config(), "acme", { mode: "max", value: 1000 }))).toContain('[id$="-content-acme"]')
    expect(buildCss(config({ regions: { plugins: { mode: "native" } } }))).not.toContain("--wide-mode-card-min")
  })

  test("the card size is kept within its range", () => {
    expect(sanitise({ cards: 5 }).cards).toBe(200)
    expect(sanitise({ cards: 5000 }).cards).toBe(600)
    expect(sanitise({ cards: "wide" }).cards).toBe(380)
    expect(sanitise({}).cards).toBe(380)
  })

  test("an all-native config adds nothing", () => {
    expect(buildCss(config({ global: { mode: "native", value: 80, margin: 24 } }))).toBe("")
  })

  test("the default config widens by token, not by overriding containers", () => {
    const css = buildCss(config())
    expect(css).toContain("[data-slot=session-timeline-scroll]")
    expect(css).toContain("--container-session: max(min(744px, 100%), min(max(744px, min(80%, 2200px)), calc(100% - 48px)));")
    expect(css).not.toMatch(/zoom|scale|font-size/)
  })

  test("generated utility classes are never matched", () => {
    expect(buildCss(config())).not.toMatch(/max-w-\[|\\\[/)
  })

  test("the composer gets its own scope of the token", () => {
    const css = buildCss(withRegion(config(), "composer", { mode: "max", value: 900 }))
    expect(css).toContain("[data-component=session-composer-dock] {\n  --container-session: max(min(744px, 100%), min(900px, calc(100% - 48px)));")
  })

  test("conversation text follows the column unless a readable measure is chosen", () => {
    expect(buildCss(config())).not.toContain("ch;")
    expect(buildCss(config({ prose: { enabled: true, measure: 90 } }))).toContain("max-width: 90ch;")
    // A measure has nothing to limit while the timeline keeps the app's own width.
    expect(buildCss(withRegion(config({ prose: { enabled: true, measure: 90 } }), "timeline", { mode: "native" }))).not.toContain("ch;")
  })

  test("message bubbles follow the column and lose the character limit", () => {
    const css = buildCss(config())
    expect(css).toContain("[data-component=user-message] [data-slot=user-message-body]")
    expect(css).toContain("max-width: 82%;")
    expect(buildCss(withRegion(config(), "userMessages", { mode: "max", value: 900 }))).toContain("max-width: 900px;")
    expect(buildCss(withRegion(config(), "userMessages", { mode: "native" }))).not.toContain("user-message")
  })

  test("inner regions only cap, and only in pixels", () => {
    const css = buildCss(withRegion(withRegion(config(), "code", { mode: "max", value: 1100 }), "diffs", { mode: "percent", value: 50 }))
    expect(css).toContain("[data-component=markdown-code]")
    expect(css).toContain("max-width: 1100px;")
    expect(css).not.toContain("apply-patch-tool")
  })

  test("settings are centred and widened only from the host's desktop breakpoint", () => {
    const css = buildCss(config())
    expect(css).toContain("@media (width >= 1024px)")
    expect(css).toContain("justify-content: center")
    expect(css).toContain("calc(80% - 280px)")
  })

  test("plugin pages need an opt-in unless the scope is all", () => {
    const optin = buildCss(config())
    expect(optin).toContain("[data-wide-mode]")
    // The marker is the only way in: no plugin is named, and a page that does not carry it is untouched.
    expect(optin).not.toContain("-content-extension-manager")
    const all = buildCss(config({ pluginScope: "all" }))
    expect(all).toContain(":not(:has(")
  })

  test("a per-plugin override comes after the groups, and an unsafe id is dropped", () => {
    const base = withPlugin(config(), "acme", { mode: "max", value: 1500 })
    const css = buildCss(base)
    expect(css.lastIndexOf('-content-acme')).toBeGreaterThan(css.indexOf("[data-wide-mode]"))
    expect(css).toContain("max-width: 1500px;")
    const clean = sanitise({ plugins: { 'a"]{x:y}': { mode: "max", value: 1500 }, ok: { mode: "max", value: 1500 } } })
    expect(Object.keys(clean.plugins)).toEqual(["ok"])
  })

  test("a plugin can be switched on while its region is off", () => {
    const c = withPlugin(withRegion(config(), "plugins", { enabled: false }), "acme", { enabled: true })
    const css = buildCss(c)
    expect(css).toContain("-content-acme")
    expect(css).not.toContain("[data-wide-mode]")
  })

  test("dialogs widen the large sizes against the window and keep the host's side margin", () => {
    const css = buildCss(config())
    expect(css).toContain("[data-component=dialog-v2][data-size=large] [data-slot=dialog-container]")
    expect(css).toContain("[data-component=dialog-v2][data-size=x-large] [data-slot=dialog-container]")
    expect(css).not.toContain("data-size=normal")
    expect(css).toContain("calc(100vw - max(32px, 48px))")
  })

  test("home changes the two-column layout only", () => {
    const css = buildCss(config())
    expect(css).toContain("@media (width >= 1024px)")
    expect(css).toContain("grid-template-columns: 256px minmax(0, 1fr)")
  })

  test("unrestricted keeps the gutter as the space that is left", () => {
    const css = buildCss(withRegion(config(), "timeline", { mode: "unrestricted", margin: 40 }))
    expect(css).toContain("--container-session: max(min(744px, 100%), calc(100% - 80px));")
  })

  test("activeRegions lists what changes", () => {
    expect(activeRegions(config())).toContain("timeline")
    expect(activeRegions(withRegion(config(), "timeline", { enabled: false }))).not.toContain("timeline")
    expect(activeRegions(config({ enabled: false }))).toEqual([])
  })

  test("the output is deterministic", () => {
    expect(buildCss(config())).toBe(buildCss(sanitise(JSON.parse(JSON.stringify(config())))))
  })
})
