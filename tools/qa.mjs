#!/usr/bin/env node
/**
 * Client for the QA harness (tools/qa-harness). Development only.
 *   node tools/qa.mjs windows
 *   node tools/qa.mjs eval "<js>" [--window id]
 *   node tools/qa.mjs shot <name.png> [--window id]
 *   node tools/qa.mjs size <width> <height>      (content size, CSS pixels at zoom 1)
 *   node tools/qa.mjs zoom <factor>
 *   node tools/qa.mjs key ctrl+,    (a real key event into the window)
 *   node tools/qa.mjs click x y     (a real left click at CSS pixel x, y)
 *   node tools/qa.mjs type "text"   (real character events into the focused element)
 */
import { readFileSync } from "node:fs"
import { resolve } from "node:path"

const root = resolve(import.meta.dirname, "..", ".qualification")
const token = readFileSync(resolve(root, "harness.token"), "utf8").trim()
const port = process.env.WIDE_QA_PORT ?? "29033"
const args = process.argv.slice(2)
const flag = (name) => { const i = args.indexOf(`--${name}`); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v }
const win = flag("window")
const [cmd, a, b] = args
const body = { window: win === undefined ? undefined : Number(win) }
let path
if (cmd === "windows") path = "/windows"
else if (cmd === "eval") { path = "/eval"; body.js = a }
else if (cmd === "shot") { path = "/shot"; body.file = a }
else if (cmd === "size") { path = "/size"; body.width = Number(a); body.height = Number(b) }
else if (cmd === "key") { path = "/input"; const parts = a.split("+"); const key = parts.pop(); const modifiers = parts; body.events = [{ type: "keyDown", keyCode: key, modifiers }, { type: "char", keyCode: key, modifiers }, { type: "keyUp", keyCode: key, modifiers }] }
else if (cmd === "click") { path = "/input"; const x = Math.round(Number(a)), y = Math.round(Number(b)); body.events = [{ type: "mouseMove", x, y }, { type: "mouseDown", x, y, button: "left", clickCount: 1 }, { type: "mouseUp", x, y, button: "left", clickCount: 1 }] }
else if (cmd === "type") { path = "/input"; body.events = [...a].map((c) => ({ type: "char", keyCode: c })) }
else if (cmd === "zoom") { path = "/zoom"; body.factor = Number(a) }
else { console.error("unknown command"); process.exit(2) }
const res = await fetch(`http://127.0.0.1:${port}${path}`, { method: "POST", headers: { "x-harness-token": token, "content-type": "application/json" }, body: JSON.stringify(body) })
const out = await res.json()
console.log(typeof out.value === "string" ? out.value : JSON.stringify(out.value ?? out, null, 2))
if (!res.ok) process.exit(1)
