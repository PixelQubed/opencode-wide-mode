#!/usr/bin/env node
/**
 * Imports a synthetic session into the isolated qualification service, so the Desktop's conversation, composer, code
 * blocks, diffs, tables, tool output and reasoning can be measured without a model. Development only; it talks to the
 * service named in .qualification/config/opencode/service.json (loopback, the isolated profile's own password).
 */
import { readFileSync } from "node:fs"
import { resolve } from "node:path"

const root = resolve(import.meta.dirname, "..", ".qualification")
const service = JSON.parse(readFileSync(resolve(root, "config/opencode/service.json"), "utf8"))
const base = `http://127.0.0.1:${service.port}`
const auth = { authorization: `Basic ${Buffer.from(`opencode:${service.password}`).toString("base64")}`, "content-type": "application/json" }
const directory = resolve(root, "projects/demo")

const now = Date.now()
let n = 0
const id = (p) => `${p}_${String(now).padStart(13, "0")}${String(++n).padStart(6, "0")}00000000`
const sid = `ses_${String(now).padStart(13, "0")}wideqa0000000000`
const t = (i) => ({ created: now - (60 - i) * 60_000 })

const prose = "Wide Mode keeps prose readable while technical content uses the room it has. This paragraph is deliberately long so that the measure of a line is visible: a good line length for reading is between sixty and ninety characters, which is far less than the width of an ultrawide display, and the difference should be obvious in the capture."
const code = `export function resolveWidth(config: Config, region: RegionId): Resolved {
  const rule = { ...config.global, ...config.regions[region] }
  if (rule.mode === "native") return { css: undefined }
  const gutter = Math.max(0, rule.margin) * 2
  const limit = rule.mode === "percent" ? \`\${rule.value}%\` : rule.mode === "max" ? \`\${rule.value}px\` : "none"
  return { css: \`min(calc(100% - \${gutter}px), \${limit})\` }
}`
const table = `| Region | Native | Wide Mode |\n| --- | --- | --- |\n| Timeline | 744px | adaptive, 80% of the content area |\n| Composer | 744px | follows the timeline |\n| Settings | 728px | percent, 90% |\n| Dialogs | fixed | native |`
const patch = `--- a/src/width.ts\n+++ b/src/width.ts\n@@ -1,7 +1,9 @@\n export function resolveWidth(config: Config, region: RegionId): Resolved {\n-  const rule = config.regions[region] ?? config.global\n+  const rule = { ...config.global, ...config.regions[region] }\n   if (rule.mode === "native") return { css: undefined }\n-  return { css: String(rule.value) }\n+  const gutter = Math.max(0, rule.margin) * 2\n+  const limit = rule.mode === "percent" ? \`\${rule.value}%\` : \`\${rule.value}px\`\n+  return { css: \`min(calc(100% - \${gutter}px), \${limit})\` }\n }\n`

const model = { id: "wide-qa", providerID: "wide-qa" }
const user = (i, text) => ({ id: id("msg"), type: "user", time: t(i), text })
const tool = (i, name, input, content, metadata = {}) => ({
  type: "tool", id: `call_${i}`, name, executed: true, time: { created: now - 1000, ran: now - 900, completed: now - 800 },
  state: { status: "completed", input, content: [{ type: "text", text: content }], metadata },
})
const assistant = (i, content) => ({ id: id("msg"), type: "assistant", time: { created: now - (60 - i) * 60_000, completed: now - (60 - i) * 60_000 + 5000 }, agent: "build", model, content, finish: "stop", cost: 0, tokens: { input: 10, output: 10, reasoning: 0, cache: { read: 0, write: 0 } } })

const messages = [
  user(1, "Make the conversation use the whole window on a wide monitor, but keep paragraphs readable."),
  assistant(2, [
    { type: "reasoning", text: "The timeline column is capped by a single token. I should scope that token instead of overriding every container, and keep technical blocks on the full row while prose gets a measure in characters.", time: { created: now - 3_500_000, completed: now - 3_499_000 } },
    { type: "text", text: `${prose}\n\n${prose}\n\n- A list item that is long enough to wrap on a narrow window but not on an ultrawide one, which is the point of the measure.\n- A second item.\n\n\`\`\`ts\n${code}\n\`\`\`\n\n${table}\n` },
    tool(1, "shell", { command: "bun test --filter width && git status --short && " + "echo ".repeat(30) }, Array.from({ length: 14 }, (_, i) => `test/width.test.ts > case ${i + 1} ${"ok ".repeat(24)}`).join("\n"), { exit: 0 }),
    tool(2, "patch", { patchText: patch }, "Updated src/width.ts", { files: [{ file: "src/width.ts", patch, additions: 5, deletions: 2, status: "modified" }] }),
    { type: "text", text: prose },
  ]),
  user(3, "Now check it at 200% zoom and in a narrow window."),
  assistant(4, [{ type: "text", text: prose }]),
]

const post = async (path, body) => {
  const res = await fetch(base + path, { method: "POST", headers: auth, body: JSON.stringify(body) })
  const text = await res.text()
  if (!res.ok) throw new Error(`${path} ${res.status} ${text.slice(0, 600)}`)
  return text
}
const info = { id: sid, projectID: "global", cost: 0, tokens: { input: 1, output: 1, reasoning: 0, cache: { read: 0, write: 0 } }, time: { created: now - 3_600_000, updated: now }, title: "Wide Mode layout fixture", agent: "build", model, location: { directory } }
console.log((await post("/api/experimental/session/import", { info, messages, location: { directory } })).slice(0, 400))
console.log("session", sid)
