/**
 * The Desktop part: one stylesheet generated from the saved settings, a Settings page that edits them, and two commands.
 *
 * Everything the plugin does to the app is that stylesheet, registered through the host's own `Style` registry. The host
 * removes it when the plugin unloads and when the settings produce no rules, so switching Wide Mode off, or removing it,
 * leaves the app's own layout with nothing of ours behind.
 */
import { createMemo } from "solid-js"
import { Command, Plugin, SettingsPage, Style, Store } from "@opencode/plugin/gui"
import { Schema } from "effect"
import { applies, support } from "./core/host"
import { buildCss } from "./core/css"
import { parse, serialise, type Config } from "./core/config"
import { i18n } from "./i18n"
import { WidePage } from "./gui/page"
import { pageStyles } from "./gui/styles"

const PAGE = "wide-mode"

// The settings are kept as one JSON text and read through `parse`, so a value from another version or a damaged one can
// only ever fall back to the defaults; a struct schema here would make the host's decoder the judge instead.
const prefs = Store.global(Schema.Struct({ config: Schema.String }), { config: "" })

export default Plugin.define({
  i18n,
  stores: { prefs },
  setup(ctx) {
    const config = createMemo(() => parse(ctx.stores.prefs.value.config))
    const save = (next: Config) => ctx.stores.prefs.update((draft) => void (draft.config = serialise(next)))
    const state = () => support(ctx.app.version)

    // The generated layout. Undefined (no element at all) when off, when nothing differs from native, or on an unsupported host.
    ctx.add(Style, () => (applies(state()) ? buildCss(config()) || undefined : undefined))
    ctx.add(Style, () => pageStyles)

    ctx.add(SettingsPage, (): SettingsPage => ({
      id: PAGE,
      title: ctx.t("title"),
      icon: "outline-maximize",
      entries: [
        { id: "general", title: ctx.t("entry.general"), keywords: "wide mode width layout ultrawide full screen conversation margin" },
        { id: "regions", title: ctx.t("entry.regions"), keywords: "width region timeline composer code diff dialog settings home override reset" },
        { id: "plugins", title: ctx.t("entry.plugins"), keywords: "plugin extension page width opt in data-wide-mode" },
      ],
      render: (view) => <WidePage ctx={ctx} config={config} save={save} support={state} target={view.target} />,
    }))

    ctx.add(Command, (): Command => ({
      id: "toggle",
      title: ctx.t("command.toggle"),
      keywords: "wide mode width layout on off",
      section: "navigation",
      run: () => save({ ...config(), enabled: !config().enabled }),
    }))
    ctx.add(Command, (): Command => ({
      id: "open",
      title: ctx.t("command.open"),
      keywords: "wide mode width layout settings",
      section: "navigation",
      run: () => ctx.layout.settings(PAGE),
    }))
  },
})
