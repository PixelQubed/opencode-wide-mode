import { Plugin } from "@opencode/plugin/tui"
import { createEffect, createSignal, onCleanup } from "solid-js"
import { DEFAULT_RULE, MODES } from "./core/config"
import { available, defaults, effective, homeTarget, limits, parseWidth, preferences, supported, widen, type Field, type StoredWidth, type Width } from "./core/home-width"
import { contribute, type SettingsPage, type Value } from "./settings"

const fields: Record<Field, { title: string; help: string }> = {
  adaptive: { title: "Adaptive Target", help: `Cap ${DEFAULT_RULE.value}% of the available columns at this target.` },
  percent: { title: "Percentage", help: "Share of the available width, with a 40-column minimum where possible." },
  max: { title: "Fixed Maximum", help: "The composer shrinks to fit smaller terminals." },
}
const fieldKeys = Object.keys(fields) as Field[]
const modeTitles = { native: "Native", adaptive: "Adaptive", percent: "Percentage", max: "Fixed Maximum", unrestricted: "Unrestricted" }

function range(field: Field) {
  const { min, max } = limits[field]
  return min + " to " + max + (field === "percent" ? "%" : " columns")
}

export function homeWidthPage(
  read: () => Width,
  widthAvailable: () => number | undefined,
  store: (next: Partial<Width>) => Promise<void>,
): SettingsPage {
  return {
    id: "wide-mode",
    title: "Wide Mode",
    sections() {
      const prefs = read()
      const room = widthAvailable()
      const mode = (value: Value) => MODES.find(item => item === value)
      return [{
        id: "width",
        title: "Home Composer Width",
        description: "Changes apply immediately to the terminal Home composer.",
        preview: room ? `${effective(prefs, room)} of ${room} available columns` : "Open Home to preview the effective width.",
        reset: () => store(defaults),
        fields: [
          {
            id: "mode", title: "Width Mode", kind: "choice", value: prefs.width, default: defaults.width,
            help: "Use the host's native width, a responsive rule, a fixed maximum or all available columns.",
            options: MODES.map(value => ({ label: modeTitles[value], value })),
            set(value) {
              const width = mode(value)
              if (!width) throw new Error("Choose a Home composer width mode.")
              return store({ width })
            },
            reset: () => store({ width: defaults.width }),
          },
          ...fieldKeys.map(field => {
            const { title, help } = fields[field]
            const invalid = "Enter a whole number from " + range(field) + "."
            const parse = (value: Value) => typeof value === "boolean" ? undefined : parseWidth(field, String(value))
            return {
              id: field, title, kind: "number" as const, value: prefs[field], default: defaults[field],
              help: `${help} ${range(field)}.`,
              validate: (value: Value) => parse(value) === undefined ? invalid : undefined,
              set(value: Value) {
                const number = parse(value)
                if (number === undefined) throw new Error(invalid)
                return store({ [field]: number })
              },
              reset: () => store({ [field]: defaults[field] }),
            }
          }),
        ],
      }]
    },
  }
}

export default Plugin.define({
  id: "wide-mode",
  setup(ctx) {
    const renderer = ctx.renderer
    if (!supported(ctx.app.version) || typeof renderer?.root?.findDescendantById !== "function" ||
      typeof renderer.on !== "function" || typeof renderer.off !== "function") return

    const [stored, save] = ctx.storage.store<StoredWidth>("terminal-home", { initial: {} })
    let disposed = false
    let home: ReturnType<typeof homeTarget>
    const store = (next: Partial<Width>) => disposed ? Promise.resolve() : save(draft => {
      if (!disposed) Object.assign(draft, preferences(draft), next)
    })
    const read = () => preferences(stored)
    // Terminal dimensions change before Yoga measures Home. Publish the actual
    // parent measurement, including when Native has no width override.
    const [roomAvailable, setRoom] = createSignal<number>()
    const link = contribute(renderer, homeWidthPage(read, roomAvailable, store))

    async function settings() {
      if (disposed || link.open("width")) return
      const { dialog } = ctx.ui
      const prefs = read()
      const room = roomAvailable()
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
          { title: "Adaptive", value: "adaptive", footer: summary("adaptive", DEFAULT_RULE.value + "% up to " + prefs.adaptive) },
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
          options: fieldKeys.map(value => ({
            value, title: fields[value].title, footer: String(defaults[value]) + (value === "percent" ? "%" : " cols"),
          })),
        })
        if (field && !disposed) return store({ [field]: defaults[field] })
        return
      }
      if (choice === "native" || choice === "unrestricted") return store({ width: choice })
      const bounds = range(choice)
      let value = String(prefs[choice])
      let description = fields[choice].help
      while (!disposed) {
        const answer = await dialog.prompt({ title: fields[choice].title + " (" + bounds + ")", description, value })
        if (disposed || answer === undefined) return
        const number = parseWidth(choice, answer)
        if (number !== undefined) return store({ width: choice, [choice]: number })
        description = "Enter a whole number from " + bounds + "."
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
        if (input.sessionID || ctx.ui.router.current().type !== "home") return
        const [target, setTarget] = createSignal<ReturnType<typeof homeTarget>>()
        const find = () => {
          if (disposed || (home && !home.isDestroyed) || ctx.ui.router.current().type !== "home") return
          const marker = renderer.root.findDescendantById("prompt.footer.location")
          home = homeTarget(marker, renderer.currentFocusedEditor)
          setTarget(home)
        }
        renderer.on("focused_editor", find)
        onCleanup(() => { renderer.off("focused_editor", find); home = undefined })
        find()
        createEffect(() => {
          const node = target()
          const parent = node?.parent
          if (!node || !parent || parent.isDestroyed || !parent.on || !parent.off) return
          const measure = () => setRoom(available(node))
          parent.on("resize", measure)
          measure()
          onCleanup(() => {
            if (!parent.isDestroyed) parent.off("resize", measure)
            setRoom(undefined)
          })
        })
        // Settings dialogs take focus. Reuse the recognised Home target until its mount ends.
        createEffect(() => {
          const node = target()
          const prefs = read()
          const restore = node && widen(node, prefs)
          if (restore) onCleanup(restore)
        })
      })
      return null
    } })
    return () => { disposed = true; link.dispose(); remove() }
  },
})
