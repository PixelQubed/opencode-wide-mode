/**
 * QA harness (development only, never published). A Desktop plugin for the isolated qualification profile: its main
 * process opens a loopback HTTP endpoint, token-protected, that lets a test script evaluate JavaScript in a window,
 * capture the window's own pixels, resize it and change its zoom. This is how Wide Mode is measured against the real
 * Desktop without remote debugging, which the packaged app does not expose.
 */
import { Plugin } from "@opencode/plugin/gui/main"
import { createServer } from "node:http"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, resolve, sep } from "node:path"

const ROOT = process.env.WIDE_QA_ROOT ?? ""
const PORT = Number(process.env.WIDE_QA_PORT ?? 29033)

type Win = {
  id: number
  isDestroyed(): boolean
  getTitle(): string
  getBounds(): { x: number; y: number; width: number; height: number }
  getContentSize(): [number, number]
  setContentSize(w: number, h: number): void
  isMaximized(): boolean
  unmaximize(): void
  show(): void
  webContents: {
    executeJavaScript(code: string, userGesture?: boolean): Promise<unknown>
    capturePage(): Promise<{ toPNG(): Buffer; getSize(): { width: number; height: number } }>
    getZoomFactor(): number
    setZoomFactor(f: number): void
    getZoomLevel(): number
    setZoomLevel(l: number): void
    sendInputEvent(event: Record<string, unknown>): void
    invalidate(): void
    setBackgroundThrottling(allowed: boolean): void
  }
}

export default Plugin.define({
  main(ctx) {
    if (!ROOT) return
    const token = readFileSync(resolve(ROOT, "harness.token"), "utf8").trim()
    const shots = resolve(ROOT, "shots")
    const pick = (id?: number): Win | undefined => {
      const list = ctx.windows.list() as unknown as Win[]
      return (id === undefined ? (ctx.windows.focused() as unknown as Win | undefined) ?? list[0] : list.find((w) => w.id === id))
    }
    const server = createServer((req, res) => {
      const reply = (status: number, body: unknown) => {
        res.writeHead(status, { "content-type": "application/json" })
        res.end(JSON.stringify(body))
      }
      if (req.headers["x-harness-token"] !== token) return reply(401, { error: "token" })
      let raw = ""
      req.on("data", (chunk) => (raw += chunk))
      req.on("end", async () => {
        try {
          const input = raw ? (JSON.parse(raw) as Record<string, any>) : {}
          const win = pick(input.window)
          if (req.url === "/windows") {
            return reply(200, (ctx.windows.list() as unknown as Win[]).map((w) => ({ id: w.id, title: w.getTitle(), bounds: w.getBounds(), content: w.getContentSize(), zoom: w.webContents.getZoomFactor(), maximized: w.isMaximized() })))
          }
          if (!win) return reply(404, { error: "no window" })
          if (req.url === "/eval") return reply(200, { value: await win.webContents.executeJavaScript(String(input.js), true) })
          if (req.url === "/shot") {
            const file = resolve(shots, String(input.file))
            if (!file.startsWith(shots + sep)) return reply(400, { error: "path" })
            // A window that is behind others stops painting, and capturePage then returns the last frame it drew: ask for a
            // new one and wait for the page to produce it.
            win.webContents.setBackgroundThrottling(false)
            win.webContents.invalidate()
            await win.webContents.executeJavaScript("new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 120))))", true)
            const image = await win.webContents.capturePage()
            mkdirSync(dirname(file), { recursive: true })
            writeFileSync(file, image.toPNG())
            return reply(200, { file, size: image.getSize() })
          }
          if (req.url === "/size") {
            if (win.isMaximized()) win.unmaximize()
            win.setContentSize(Math.round(input.width), Math.round(input.height))
            return reply(200, { content: win.getContentSize() })
          }
          if (req.url === "/zoom") {
            if (typeof input.factor === "number") win.webContents.setZoomFactor(input.factor)
            return reply(200, { zoom: win.webContents.getZoomFactor() })
          }
          if (req.url === "/input") {
            for (const event of input.events as Record<string, unknown>[]) win.webContents.sendInputEvent(event)
            return reply(200, { sent: (input.events as unknown[]).length })
          }
          return reply(404, { error: "unknown" })
        } catch (cause) {
          reply(500, { error: String(cause) })
        }
      })
    })
    server.listen(PORT, "127.0.0.1")
    ctx.log.write("info", "qa harness listening", { port: PORT })
    return () => void server.close()
  },
})
