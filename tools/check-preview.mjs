#!/usr/bin/env bun
/**
 * Compares the settings page's preview model (src/core/measure.ts `previewLayout`) with the real Desktop window.
 * Development only: needs the QA harness (tools/qa-harness) in an isolated Desktop, showing the screen to check.
 *
 *   bun tools/check-preview.mjs <settings|session|home|dialog> [width ...] [--height 900] [--config file.json]
 *
 * For each width it resizes the window, reads where the regions really sit (tools/geometry.js) and prints the model's span
 * beside the measured one. Exit code 1 if any differ by more than 1px. The Desktop must run with the same config as the
 * one given (the default config when --config is omitted).
 */
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { DEFAULT_CONFIG, sanitise } from "../src/core/config"
import { previewLayout } from "../src/core/measure"

const root = resolve(import.meta.dirname, "..")
const token = readFileSync(resolve(root, ".qualification", "harness.token"), "utf8").trim()
const port = process.env.WIDE_QA_PORT ?? "29033"
const argv = process.argv.slice(2)
const flag = (name) => {
  const i = argv.indexOf(`--${name}`)
  if (i < 0) return undefined
  const [, value] = argv.splice(i, 2)
  return value
}
const height = Number(flag("height") ?? 900)
const configFile = flag("config")
const [screen, ...rest] = argv
const widths = (rest.length ? rest : ["900", "1280", "1920", "2560", "3072"]).map(Number)
const config = configFile ? sanitise(JSON.parse(readFileSync(configFile, "utf8"))) : DEFAULT_CONFIG

const call = async (path, body) => {
  const res = await fetch(`http://127.0.0.1:${port}${path}`, {
    method: "POST",
    headers: { "x-harness-token": token, "content-type": "application/json" },
    body: JSON.stringify(body),
  })
  return (await res.json()).value
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const geometry = readFileSync(resolve(root, "tools", "geometry.js"), "utf8")

const near = (a, b) => a && b && Math.abs(a.left - b.left) <= 1 && Math.abs(a.width - b.width) <= 1
const show = (span) => (span ? `${span.left}+${span.width}` : "-")
let failed = 0
const check = (label, expected, actual) => {
  const ok = near(expected, actual)
  if (!ok) failed++
  console.log(`  ${ok ? "ok  " : "DIFF"} ${label.padEnd(26)} model ${show(expected).padEnd(12)} real ${show(actual)}`)
}

// A window that is behind others stops laying out; a screenshot request turns that throttling off for good.
await call("/shot", { file: "check-preview.png" })
for (const width of widths) {
  let real
  for (let attempt = 0; attempt < 6; attempt++) {
    await call("/size", { width, height })
    await sleep(700)
    real = JSON.parse(await call("/eval", { js: geometry }))
    if (real.window === width) break
  }
  const rows = Object.fromEntries(previewLayout(config, real.window, false).map((r) => [r.key, r]))
  console.log(`window ${real.window}px (asked ${width})`)
  if (screen === "settings") {
    const row = rows.settings
    if (!row.shown) console.log("  settings are not laid out as a group below 1024px")
    else {
      check("settings sidebar", row.aside?.span, real.settingsSidebar)
      check("settings column", row.configured, real.settingsContent)
    }
  } else if (screen === "session") {
    // The pane is what the side panel leaves: with the panel open the scroll area is narrower than the frame.
    const area = real.scrollArea
    const panel = area && area.width < real.window - 16 - 100
    const model = Object.fromEntries(previewLayout(config, real.window, !!panel).map((r) => [r.key, r]))
    console.log(`  side panel ${panel ? "open" : "closed"}`)
    check("conversation area", model.timeline.area, area)
    check("conversation column", model.timeline.configured, real.timelineColumn)
    check("composer column", model.composer.configured, real.composerColumn)
  } else if (screen === "home") {
    if (!rows.home.shown) console.log("  home columns not shown below 1024px")
    else check("home columns", rows.home.configured, real.home)
  } else if (screen === "dialog") {
    check("large dialog", rows.dialogs.configured, real.dialog)
  } else {
    console.error("screen must be settings, session, home or dialog")
    process.exit(2)
  }
}
process.exit(failed ? 1 : 0)
