import { Plugin } from "@opencode/plugin/tui"
import { createEffect, onCleanup } from "solid-js"
import { homeTarget, supported, widen, type Width } from "./core/home-width"

export default Plugin.define({
  id: "wide-mode",
  setup(ctx) {
    const renderer = ctx.renderer
    if (!supported(ctx.app.version) || typeof renderer?.root?.findDescendantById !== "function" ||
      typeof renderer.on !== "function" || typeof renderer.off !== "function") return

    const [prefs, save] = ctx.storage.store<{ width: Width }>("terminal-home", { initial: { width: "native" } })
    const width = () => prefs.width === "full" || prefs.width === "readable" ? prefs.width : "native"
    let disposed = false
    ctx.keymap.layer(() => ({ mode: "global", commands: [{
      id: "wide-mode.home", title: "Wide Mode", group: "Wide Mode", palette: true,
      description: "Choose the Home composer width", slash: { name: "wide-mode" },
      run: async () => {
        const next = await ctx.ui.dialog.select<Width>({
          title: "Home Composer Width", current: width(), options: [
            { title: "Native", value: "native", footer: "75 cells" },
            { title: "Readable", value: "readable", footer: "120 cells" },
            { title: "Full Width", value: "full", footer: "Available space" },
          ],
        })
        if (next && !disposed) await save(draft => { draft.width = next })
      },
    }] }))

    // Mount with the Home prompt. Nothing is inserted into the footer.
    const remove = ctx.ui.slot({ append: "prompt.footer", render(input) {
      createEffect(() => {
        const mode = width()
        if (mode === "native" || input.sessionID || ctx.ui.router.current().type !== "home") return
        let restore: (() => void) | undefined
        const apply = () => {
          if (restore || disposed || ctx.ui.router.current().type !== "home") return
          const marker = renderer.root.findDescendantById("prompt.footer.location")
          const target = homeTarget(marker, renderer.currentFocusedEditor)
          if (target) restore = widen(target, mode)
        }
        // A dialog temporarily owns focus while a setting changes.
        renderer.on("focused_editor", apply)
        onCleanup(() => { renderer.off("focused_editor", apply); restore?.() })
        apply()
      })
      return null
    } })
    return () => { disposed = true; remove() }
  },
})
