import { describe, expect, test } from "bun:test"
import { DEFAULT_CONFIG, MODES, resolveRegion, sanitise, type Config, type Mode } from "../src/core/config"
import { buildCss } from "../src/core/css"
import { NATIVE } from "../src/core/host"
import { columnWidth, dialogWidth, settingsColumn } from "../src/core/measure"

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
