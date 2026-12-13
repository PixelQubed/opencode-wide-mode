import { expect, test } from "bun:test"
import { EventEmitter } from "node:events"
import { defaults, preferences, type StoredWidth, type Width } from "../src/core/home-width"
import { directory, type SettingsPage } from "../src/settings"
import wideMode, { homeWidthPage } from "../src/tui"

test("the Wide Mode settings page previews the current Home width and preserves inactive values", async () => {
  let prefs = preferences({ width: "readable", max: 130, percent: 65 })
  let room: number | undefined = 146
  const page = homeWidthPage(() => prefs, () => room, async next => { prefs = { ...prefs, ...next } })
  const section = () => page.sections()[0]!
  const field = (id: string) => section().fields.find(row => row.id === id)!

  expect(page.id).toBe("wide-mode")
  expect(section().id).toBe("width")
  expect(section().preview).toBe("130 of 146 available columns")
  expect(field("mode").options?.map(option => option.value)).toEqual(["native", "adaptive", "percent", "max", "unrestricted"])
  expect(field("mode").value).toBe("max")
  await field("mode").set!("percent")
  expect(section().preview).toBe("95 of 146 available columns")
  expect(field("max").value).toBe(130)
  room = 66
  expect(section().preview).toBe("43 of 66 available columns")
  room = 25
  expect(section().preview).toBe("25 of 25 available columns")
  room = undefined
  expect(section().preview).toBe("Open Home to preview the effective width.")
})

test("each settings edit uses the terminal bounds and resets only the named value", async () => {
  const prefs: Width = { ...defaults, width: "adaptive", percent: 65 }
  const page = homeWidthPage(() => prefs, () => 146, async next => { Object.assign(prefs, next) })
  const section = () => page.sections()[0]!
  const field = (id: string) => section().fields.find(row => row.id === id)!

  expect(field("adaptive").validate!("74")).toBe("Enter a whole number from 75 to 1000 columns.")
  expect(field("max").validate!(1001)).toBeDefined()
  expect(field("percent").validate!("9e1")).toBeDefined()
  expect(field("percent").validate!(false)).toBeDefined()
  expect(() => field("percent").set!(101)).toThrow()
  expect(() => field("mode").set!("full")).toThrow()
  expect(prefs).toEqual({ ...defaults, width: "adaptive", percent: 65 })
  await field("adaptive").set!(" 135 ")
  await field("max").set!(1000)
  await field("percent").reset!()
  expect(prefs).toEqual({ ...defaults, width: "adaptive", adaptive: 135, max: 1000 })
  await field("mode").reset!()
  expect(prefs).toEqual({ ...defaults, adaptive: 135, max: 1000 })
  await section().reset!()
  expect(prefs).toEqual(defaults)
})

test("the stable command supports standalone settings, late Configurator and unloading", async () => {
  const renderer = Object.assign(new EventEmitter(), { root: { findDescendantById() {} } })
  const stored: StoredWidth = { width: "readable", max: 145, adaptive: 165 }
  const choices = ["percent", "reset", "max", "defaults"]
  const answers = ["39", "61"]
  const dialogs: { title: string; description?: string }[] = []
  let command: { slash: { name: string }; run: () => unknown } | undefined
  let removed = false
  const ctx = {
    renderer,
    app: { version: "2.5.1" },
    storage: { store: () => [stored, async (mutate: (draft: StoredWidth) => void) => mutate(stored)] },
    ui: {
      slot: () => () => { removed = true },
      dialog: {
        async select(options: { title: string }) { dialogs.push(options); return choices.shift() },
        async prompt(options: { title: string; description: string }) { dialogs.push(options); return answers.shift() },
      },
    },
    keymap: { layer: (create: () => { commands: NonNullable<typeof command>[] }) => { command = create().commands[0] } },
  } as unknown as Parameters<typeof wideMode.setup>[0]
  const dispose = await wideMode.setup(ctx)
  expect(command?.slash.name).toBe("wide-mode")
  await command!.run()
  expect(stored).toEqual({ ...defaults, width: "percent", percent: 61, adaptive: 165, max: 145 })
  expect(dialogs[0]?.title).toBe("Home Composer Width")
  expect(dialogs[2]?.description).toBe("Enter a whole number from 40 to 100%.")
  await command!.run()
  expect(stored).toEqual({ ...defaults, width: "percent", percent: 61, adaptive: 165 })
  await command!.run()
  expect(stored).toEqual(defaults)

  const registry = directory(renderer)!
  let opened: { page: SettingsPage; section?: string } | undefined
  let changes = 0
  registry.host = {
    open(page, section) { opened = { page, section }; return true },
    changed() { changes++ },
  }
  await command!.run()
  expect(opened?.section).toBe("width")
  await command!.run()
  expect(dialogs).toHaveLength(6)
  const mode = opened!.page.sections()[0]!.fields[0]!
  await mode.set!("adaptive")
  expect(stored.width).toBe("adaptive")

  const version = registry as { version: number }
  version.version = 2
  choices.push("unrestricted")
  await command!.run()
  expect(stored.width).toBe("unrestricted")
  version.version = 1
  delete registry.host
  choices.push("native")
  await command!.run()
  expect(stored).toEqual(defaults)

  registry.host = { open() { throw new Error("host unloaded") }, changed() { changes++ } }
  choices.push("unrestricted")
  await command!.run()
  expect(stored.width).toBe("unrestricted")
  dispose?.()
  expect(removed).toBe(true)
  expect(registry.pages.has("wide-mode")).toBe(false)
  expect(changes).toBe(1)
  await mode.reset!()
  await command!.run()
  expect(stored.width).toBe("unrestricted")
  expect(dialogs).toHaveLength(9)
})
