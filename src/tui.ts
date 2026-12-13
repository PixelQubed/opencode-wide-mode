import { Plugin } from "@opencode/plugin/tui"
import { createEffect, onCleanup } from "solid-js"
import { available, defaults, effective, homeTarget, limits, parseWidth, preferences, supported, widen, type Field, type StoredWidth, type Width } from "./core/home-width"

const fields: Record<Field, string> = { adaptive: "Adaptive Target", percent: "Percentage", max: "Fixed Maximum" }

export default Plugin.define({
  id: "wide-mode",
  setup(ctx) {
    const renderer = ctx.renderer
    if (!supported(ctx.app.version) || typeof renderer?.root?.findDescendantById !== "function" ||
      typeof renderer.on !== "function" || typeof renderer.off !== "function") return

    const [stored, save] = ctx.storage.store<StoredWidth>("terminal-home", { initial: {} })
    let disposed = false
    let home: ReturnType<typeof homeTarget>
    const store = (next: Width) => save(draft => { Object.assign(draft, next) })

    async function settings() {
      const { dialog } = ctx.ui
      const prefs = preferences(stored)
      const room = home && available(home)
      const summary = (width: Width["width"], requested: string) => {
        const cells = room && effective({ ...prefs, width }, room)
        return cells ? requested + " → " + cells + " cols" : requested
      }
      const choice = await dialog.select<Width["width"] | "reset" | "defaults">({
        title: "Home Composer Width",
        placeholder: room ? room + " available columns" : "Applies to the Home composer",
        current: prefs.width,
        options: [
          { title: "Native", value: "native", footer: summary("native", "75") },
          { title: "Adaptive", value: "adaptive", footer: summary("adaptive", "80% up to " + prefs.adaptive) },
          { title: "Percentage", value: "percent", footer: summary("percent", prefs.percent + "%") },
          { title: "Fixed Maximum", value: "max", footer: summary("max", String(prefs.max)) },
          { title: "Unrestricted", value: "unrestricted", footer: summary("unrestricted", "Full") },
          { title: "Reset One Value", value: "reset" },
          { title: "Restore Defaults", value: "defaults" },
        ],
      })
      if (!choice || disposed) return
      if (choice === "defaults") return store(defaults)
      if (choice === "reset") {
        const field = await dialog.select<Field>({
          title: "Reset One Value",
          options: (Object.keys(fields) as Field[]).map(value => ({
            value, title: fields[value], footer: String(defaults[value]) + (value === "percent" ? "%" : " cols"),
          })),
        })
        if (field && !disposed) return store({ ...preferences(stored), [field]: defaults[field] })
        return
      }
      if (choice === "native" || choice === "unrestricted") return store({ ...prefs, width: choice })
      const { min, max } = limits[choice]
      const range = min + " to " + max + (choice === "percent" ? "%" : " columns")
      let value = String(prefs[choice])
      let description = choice === "adaptive" ? "Cap 80% of the available columns at this target." :
        choice === "percent" ? "Share of the available width, with a 40-column minimum where possible." :
          "The composer shrinks to fit smaller terminals."
      while (!disposed) {
        const answer = await dialog.prompt({ title: fields[choice] + " (" + range + ")", description, value })
        if (disposed || answer === undefined) return
        const number = parseWidth(choice, answer)
        if (number !== undefined) return store({ ...preferences(stored), width: choice, [choice]: number })
        description = "Enter a whole number from " + range + "."
        value = answer
      }
    }

    ctx.keymap.layer(() => ({ mode: "global", commands: [{
      id: "wide-mode.home", title: "Wide Mode", group: "Wide Mode", palette: true,
      description: "Choose the Home composer width", slash: { name: "wide-mode" },
      run: settings,
    }] }))

    // Mount with the Home prompt. Nothing is inserted into the footer.
    const remove = ctx.ui.slot({ append: "prompt.footer", render(input) {
      createEffect(() => {
        const prefs = preferences(stored)
        if (input.sessionID || ctx.ui.router.current().type !== "home") return
        let restore: (() => void) | undefined
        const apply = () => {
          if (home || disposed || ctx.ui.router.current().type !== "home") return
          const marker = renderer.root.findDescendantById("prompt.footer.location")
          const target = homeTarget(marker, renderer.currentFocusedEditor)
          if (target) {
            home = target
            restore = widen(target, prefs)
          }
        }
        // A dialog temporarily owns focus while a setting changes.
        renderer.on("focused_editor", apply)
        onCleanup(() => { renderer.off("focused_editor", apply); restore?.(); home = undefined })
        apply()
      })
      return null
    } })
    return () => { disposed = true; remove() }
  },
})
