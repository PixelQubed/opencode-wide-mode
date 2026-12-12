import { describe, expect, test } from "bun:test"
import { DEFAULT_CONFIG, MODES, resolveRegion, sanitise, type Config, type Mode } from "../src/core/config"
import { buildCss } from "../src/core/css"
import { NATIVE } from "../src/core/host"
import { FRAME, PANE_MAX, PANE_MIN, PANEL, columnWidth, dialogWidth, previewLayout, settingsColumn } from "../src/core/measure"

/** A small evaluator for the CSS length expressions css.ts writes: px, %, vw, min(), max(), calc(a - b). */
function evaluate(expression: string, percent: number, viewport: number): number {
  let i = 0
  const s = expression.trim()
  const skip = () => {
    while (s[i] === " ") i++
  }
  function value(): number {
    skip()
    for (const fn of ["min", "max", "calc", "none"]) {
      if (s.startsWith(fn, i)) {
        if (fn === "none") {
          i += 4
          return Number.POSITIVE_INFINITY
        }
        i += fn.length
        return fn === "calc" ? group(fn) : call(fn)
      }
    }
    const match = /^-?\d+(\.\d+)?(px|%|vw)/.exec(s.slice(i))
    if (!match) throw new Error(`cannot read ${s.slice(i)}`)
    i += match[0].length
    const n = parseFloat(match[0])
    return match[2] === "px" ? n : match[2] === "%" ? (n * percent) / 100 : (n * viewport) / 100
  }
  function sum(): number {
    let total = term()
    for (;;) {
      skip()
      if (s[i] === "+" || s[i] === "-") {
        const sign = s[i++] === "+" ? 1 : -1
        total += sign * term()
      } else return total
    }
  }
  function term(): number {
    skip()
    if (s[i] === "(") {
      i++
      const n = sum()
      skip()
      i++
      return n
    }
    return value()
  }
  function group(_name: string): number {
    skip()
    i++
    const n = sum()
    skip()
    i++
    return n
  }
  function call(name: "min" | "max" | string): number {
    skip()
    i++
    const args: number[] = [sum()]
    for (;;) {
      skip()
      if (s[i] === ",") {
        i++
        args.push(sum())
      } else break
    }
    i++
    return name === "min" ? Math.min(...args) : Math.max(...args)
  }
  return sum()
}

function configWith(mode: Mode, value: number, margin: number): Config {
  return sanitise({ ...DEFAULT_CONFIG, global: { mode, value, margin } })
}

/** The value of `--container-session` on the timeline rule. */
function timelineExpression(config: Config): string | undefined {
  const css = buildCss(config)
  return /session-timeline-scroll\][^{]*\{\s*--container-session: ([^;]+);/.exec(css)?.[1]
}

describe("preview arithmetic matches the generated CSS", () => {
  const cases: [Mode, number, number][] = [
    ["adaptive", 80, 24],
    ["adaptive", 60, 0],
    ["percent", 90, 24],
    ["percent", 50, 100],
    ["max", 1200, 24],
    ["max", 900, 0],
    ["unrestricted", 80, 24],
  ]
  const containers = [480, 744, 900, 1280, 1920, 2560, 3440]

  for (const [mode, value, margin] of cases) {
    test(`timeline ${mode} ${value}% / ${margin}px`, () => {
      const config = configWith(mode, value, margin)
      const rule = resolveRegion(config, "timeline")
      const expression = timelineExpression(config)
      expect(expression).toBeDefined()
      for (const container of containers) {
        expect(columnWidth(rule, NATIVE.timeline, container)).toBe(
          // The host reads the token as a maximum width, so a column is never wider than its container.
          Math.max(0, Math.round(Math.min(container, evaluate(expression!, container, container)))),
        )
      }
    })
  }

  test("a growing mode is never narrower than native in a narrow container (side panel open)", () => {
    for (const mode of ["adaptive", "max", "unrestricted"] as const) {
      for (const margin of [0, 24, 100]) {
        const rule = resolveRegion(configWith(mode, 80, margin), "timeline")
        for (const container of [320, 480, 600, 744, 800]) {
          expect(columnWidth(rule, NATIVE.timeline, container)).toBeGreaterThanOrEqual(columnWidth(undefined, NATIVE.timeline, container))
        }
      }
    }
  })

  test("a native rule keeps the host's width, capped by the container", () => {
    expect(columnWidth(undefined, NATIVE.timeline, 3000)).toBe(NATIVE.timeline)
    expect(columnWidth(undefined, NATIVE.timeline, 500)).toBe(500)
  })

  test("every mode produces a width for dialogs that the CSS matches", () => {
    for (const mode of MODES.filter((m) => m !== "native")) {
      const config = configWith(mode, 80, 24)
      const rule = resolveRegion(config, "dialogs")
      const css = buildCss(config)
      const expression = /dialog-v2\]\[data-size=large\] \[data-slot=dialog-container\] \{\s*width: ([^;]+);/.exec(css)?.[1]
      expect(expression).toBeDefined()
      for (const window of [480, 1280, 1920, 3440]) {
        expect(dialogWidth(rule, NATIVE.dialogLarge, window)).toBe(Math.max(0, Math.round(evaluate(expression!, window, window))))
      }
    }
  })

  /** The settings frame's padding and the content column's max-width for the app's own pages. */
  function settingsExpressions(config: Config): { padding: string; maxWidth: string } | undefined {
    const blocks = [...buildCss(config).matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(([, selector]) => selector!.includes('-content-general"]'))
    const padding = blocks.map(([, , body]) => /padding-inline: ([^;]+);/.exec(body!)?.[1]).find(Boolean)
    const maxWidth = blocks.map(([, , body]) => /max-width: ([^;]+);/.exec(body!)?.[1]).find(Boolean)
    return padding && maxWidth ? { padding, maxWidth } : undefined
  }

  test("settings column: the preview equals the CSS for every mode and margin", () => {
    for (const mode of MODES.filter((m) => m !== "native")) {
      for (const [value, margin] of [[80, 24], [400, 0], [1200, 100], [90, 400], [50, 300], [40, 300], [40, 400]] as const) {
        const config = configWith(mode, mode === "max" ? Math.max(320, value) : Math.min(100, Math.max(40, value)), margin)
        const rule = resolveRegion(config, "settings")
        const css = settingsExpressions(config)
        expect(css).toBeDefined()
        for (const area of [1008, 1100, 1264, 1600, 1904, 2544, 3424]) {
          // The frame's padding is read against the settings area, the column's max-width against what the padding leaves,
          // and the column shrinks to the room beside the sidebar.
          const usable = area - 2 * evaluate(css!.padding, area, area)
          const real = Math.min(evaluate(css!.maxWidth, usable, area), usable - NATIVE.settingsSidebar)
          expect(settingsColumn(rule, area)).toBe(Math.max(0, Math.round(real)))
        }
      }
    }
  })

  test("percentage widths preserve a usable settings column even with large margins", () => {
    for (const width of [1024, 1100, 1280, 1920, 3440]) {
      for (const margin of [24, 300, 400]) {
        const row = previewLayout(configWith("percent", 40, margin), width, false).find(row => row.key === "settings")!
        expect(row.configured.width).toBeGreaterThanOrEqual(320)
        expect(row.configured.width + NATIVE.settingsSidebar).toBeLessThanOrEqual(row.area.width)
      }
    }
    expect(settingsColumn(resolveRegion(configWith("percent", 40, 300), "settings"), 1264)).toBe(320)
    expect(settingsColumn(resolveRegion(configWith("percent", 80, 24), "settings"), 1904)).toBe(1205)
  })

  test("a growing mode never makes a settings column narrower than the app's own, whatever the margin", () => {
    for (const mode of ["adaptive", "max", "unrestricted"] as const) {
      for (const value of mode === "max" ? [320, 600, 1200] : [40, 80, 100]) {
        for (const margin of [0, 24, 100, 300, 400]) {
          const rule = resolveRegion(configWith(mode, value, margin), "settings")
          for (const area of [1008, 1040, 1100, 1264, 1500, 1904, 2544, 3424]) {
            expect(settingsColumn(rule, area)).toBeGreaterThanOrEqual(settingsColumn(undefined, area))
          }
        }
      }
    }
  })

  test("a settings margin is kept wherever it leaves the app's own column room", () => {
    const rule = resolveRegion(configWith("unrestricted", 80, 300), "settings")
    // 1904 - 2 * 300 - 280 = 1024: the margin costs nothing the app would give, so it stays.
    expect(settingsColumn(rule, 1904)).toBe(1024)
    // At 1264 a 300px margin would leave 384px; the margin gives way to the app's own 728px.
    expect(settingsColumn(rule, 1264)).toBe(728)
    // A percentage is the owner's explicit share and keeps its margin.
    expect(settingsColumn(resolveRegion(configWith("percent", 90, 300), "settings"), 1264)).toBeLessThan(728)
  })

  test("settings column never exceeds what the area leaves after the sidebar", () => {
    for (const mode of MODES) {
      const rule = resolveRegion(configWith(mode, 90, 24), "settings")
      for (const area of [768, 1024, 1920, 3440]) {
        const px = settingsColumn(rule, area)
        expect(px).toBeGreaterThan(0)
        if (mode !== "native") expect(px + NATIVE.settingsSidebar + 2 * Math.max(NATIVE.settingsGutter, 24)).toBeLessThanOrEqual(Math.max(area, NATIVE.settings + NATIVE.settingsSidebar + 48))
      }
    }
  })
})

describe("previewLayout draws each region centred in the space the app gives it", () => {
  const sizes = [900, 1280, 1920, 2560, 3072, 3440]
  const centre = (span: { left: number; width: number }) => span.left + span.width / 2

  test("every region is centred in its area and inside it", () => {
    for (const width of sizes) {
      for (const panel of [false, true]) {
        for (const row of previewLayout(DEFAULT_CONFIG, width, panel)) {
          if (!row.shown) continue
          for (const span of [row.native, row.configured]) {
            // The settings column shares its area with the sidebar, so it is centred as part of that group instead.
            if (row.key !== "settings") expect(Math.abs(centre(span) - centre(row.area))).toBeLessThanOrEqual(1)
            expect(span.left).toBeGreaterThanOrEqual(row.area.left - 1)
            expect(span.left + span.width).toBeLessThanOrEqual(row.area.left + row.area.width + 1)
          }
        }
      }
    }
  })

  test("a side panel takes its space from the conversation and nothing else", () => {
    for (const width of sizes) {
      const without = previewLayout(DEFAULT_CONFIG, width, false)
      const withPanel = previewLayout(DEFAULT_CONFIG, width, true)
      for (const key of ["timeline", "composer"] as const) {
        const a = without.find((r) => r.key === key)!
        const b = withPanel.find((r) => r.key === key)!
        // The app's rule for the pane: 328px kept for the panel, the pane held between 400 and 2728px.
        expect(b.area.width).toBe(Math.max(PANE_MIN, Math.min(PANE_MAX, Math.max(PANE_MIN, a.area.width - PANEL))))
        expect(b.configured.width).toBeLessThanOrEqual(a.configured.width)
        expect(b.aside?.span.left).toBe(b.area.left + b.area.width)
        expect(b.aside!.span.left + b.aside!.span.width).toBe(width - FRAME / 2)
        expect(b.aside!.span.width).toBeGreaterThanOrEqual(PANEL)
      }
      for (const key of ["settings", "dialogs", "home"] as const) {
        expect(withPanel.find((r) => r.key === key)).toEqual(without.find((r) => r.key === key))
      }
    }
  })

  test("equal widths are equal spans, and Wide Mode off draws the app's own", () => {
    const off = previewLayout({ ...DEFAULT_CONFIG, enabled: false }, 3072, false)
    for (const row of off) expect(row.configured).toEqual(row.native)
    const rows = previewLayout(DEFAULT_CONFIG, 3072, false)
    const timeline = rows.find((r) => r.key === "timeline")!
    const composer = rows.find((r) => r.key === "composer")!
    expect(timeline.configured).toEqual(composer.configured)
  })

  test("it agrees with the figures measured in the real Desktop (OpenCode 2.4.5, 3072px window)", () => {
    const clear = previewLayout(DEFAULT_CONFIG, 3072, false)
    expect(clear.find((r) => r.key === "timeline")!.configured).toEqual({ left: 436, width: 2200 })
    expect(clear.find((r) => r.key === "composer")!.configured).toEqual({ left: 436, width: 2200 })
    expect(clear.find((r) => r.key === "settings")!.configured).toEqual({ left: 617, width: 2126 })
    expect(clear.find((r) => r.key === "settings")!.aside!.span).toEqual({ left: 333, width: 256 })
    const panel = previewLayout(DEFAULT_CONFIG, 3072, true)
    expect(panel.find((r) => r.key === "timeline")!.configured).toEqual({ left: 281, width: 2182 })
    expect(panel.find((r) => r.key === "timeline")!.aside!.span).toEqual({ left: 2736, width: PANEL })
    // At 3440px the app stops growing the pane at 2728px and gives the rest to the side panel (measured: pane 8+2728, panel 2736+696).
    const ultra = previewLayout(DEFAULT_CONFIG, 3440, true).find((r) => r.key === "timeline")!
    expect(ultra.area).toEqual({ left: 8, width: 2728 })
    expect(ultra.configured).toEqual({ left: 281, width: 2182 })
    expect(ultra.aside!.span).toEqual({ left: 2736, width: 696 })
  })
})

describe("previewLayout follows the app's breakpoints", () => {
  test("the settings minimum hint follows the preview width and active rule", () => {
    const config = configWith("percent", 40, 300)
    const hint = (width: number, settings = config) =>
      previewLayout(settings, width, false).find((row) => row.key === "settings")?.atMinimum
    expect(hint(1280)).toBe(true)
    expect(hint(3440)).toBe(false)
    expect(hint(1024)).toBe(true)
    expect(hint(1023)).toBe(false)
    expect(hint(1280, { ...config, enabled: false })).toBe(false)
    expect(hint(1280, configWith("adaptive", 40, 300))).toBe(false)
  })

  test("settings and home are drawn only from the widths where Wide Mode changes them", () => {
    const shown = (width: number, key: string) => previewLayout(DEFAULT_CONFIG, width, false).find((r) => r.key === key)!.shown
    expect(shown(1023, "settings")).toBe(false)
    expect(shown(1024, "settings")).toBe(true)
    expect(shown(1023, "home")).toBe(false)
    expect(shown(1024, "home")).toBe(true)
    expect(shown(480, "timeline")).toBe(true)
  })
})
