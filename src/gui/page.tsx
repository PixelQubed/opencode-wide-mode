/**
 * The Wide Mode settings page. Every control writes the saved config and the stylesheet follows at once, so the page is
 * also the live preview: there is no apply step. Rows use the app's own settings components.
 */
import { For, Show, createEffect, createMemo, createSignal, onCleanup, type Accessor, type JSX } from "solid-js"
import type { Context } from "@opencode/plugin/gui"
import {
  GROUPS,
  LIMITS,
  REGIONS,
  DEFAULT_CONFIG,
  MODES,
  type Config,
  type Mode,
  type Override,
  type RegionId,
  type RegionInfo,
  type Rule,
  defaultValue,
  isPluginId,
  layer,
  patchOverride,
  pluginOverride,
  resolvePlugin,
  resolveRegion,
  valueRange,
  withPlugin,
  withRegion,
} from "../core/config"
import type { Support } from "../core/host"
import { previewLayout, type PreviewRow } from "../core/measure"

type Translate = (key: string, values?: Record<string, string | number>) => string

interface Props {
  ctx: Context
  config: Accessor<Config>
  save: (next: Config) => void
  support: Accessor<Support>
  target?: string
}

export function WidePage(props: Props) {
  const { ctx } = props
  const ui = ctx.ui
  const t = ctx.t as unknown as Translate
  const config = props.config
  const save = props.save

  return (
    <ui.SettingsLayout title={t("title")} description={t("description")}>
      <div class="wm-page" data-wide-mode>
        <ui.SettingsSection title={t("status.section")} footer={<p class="wm-note">{hostNote(t, props.support())}</p>}>
          <ui.SettingsRow id="general" title={t("status.enabled")} description={t("status.enabledHint")}>
            <ui.Switch checked={config().enabled} label={t("status.enabled")} hideLabel onChange={(enabled) => save({ ...config(), enabled })} />
          </ui.SettingsRow>
        </ui.SettingsSection>

        <Preview ctx={ctx} config={config} />

        <ui.SettingsSection title={t("default.section")} footer={<p class="wm-note">{t("default.hint")}</p>}>
          <ui.SettingsRow title={t("default.mode")} description={t("default.modeHint")}>
            <div class="wm-controls">
              <ui.Select
                label={t("default.mode")}
                value={config().global.mode}
                options={MODES.map((mode) => ({ value: mode, label: t(`mode.${mode}`) }))}
                onChange={(mode) => save({ ...config(), global: switchMode(config().global, mode) })}
              />
              <Show when={valueRange(config().global.mode)}>
                {(range) => (
                  <NumberField
                    ctx={ctx}
                    label={t("default.value")}
                    value={config().global.value}
                    min={range().min}
                    max={range().max}
                    unit={range().unit}
                    onCommit={(value) => save({ ...config(), global: { ...config().global, value } })}
                  />
                )}
              </Show>
            </div>
          </ui.SettingsRow>
          <ui.SettingsRow title={t("default.margin")} description={t("default.marginHint")}>
            <NumberField
              ctx={ctx}
              label={t("default.margin")}
              value={config().global.margin}
              min={LIMITS.margin.min}
              max={LIMITS.margin.max}
              unit="px"
              onCommit={(margin) => save({ ...config(), global: { ...config().global, margin } })}
            />
          </ui.SettingsRow>
        </ui.SettingsSection>

        <ui.SettingsSection title={t("prose.section")} footer={<p class="wm-note">{t("prose.hint")}</p>}>
          <ui.SettingsRow title={t("prose.enabled")}>
            <ui.Switch
              checked={config().prose.enabled}
              label={t("prose.enabled")}
              hideLabel
              onChange={(enabled) => save({ ...config(), prose: { ...config().prose, enabled } })}
            />
          </ui.SettingsRow>
          <Show when={config().prose.enabled}>
            <ui.SettingsRow title={t("prose.measure")}>
              <NumberField
                ctx={ctx}
                label={t("prose.measure")}
                value={config().prose.measure}
                min={LIMITS.measure.min}
                max={LIMITS.measure.max}
                unit="ch"
                onCommit={(measure) => save({ ...config(), prose: { ...config().prose, measure } })}
              />
            </ui.SettingsRow>
          </Show>
        </ui.SettingsSection>

        <For each={GROUPS}>
          {(group) => (
            <ui.SettingsSection title={t(`group.${group}`)}>
              <For each={REGIONS.filter((region) => region.group === group)}>
                {(region) => <RegionRow ctx={ctx} config={config} save={save} region={region} first={region.id === "timeline"} />}
              </For>
            </ui.SettingsSection>
          )}
        </For>

        <PluginPages ctx={ctx} config={config} save={save} />

        <ui.SettingsSection title={t("reset.section")}>
          <ResetRows ctx={ctx} config={config} save={save} />
        </ui.SettingsSection>
      </div>
    </ui.SettingsLayout>
  )
}

function hostNote(t: Translate, support: Support): string {
  return support.kind === "unknown" ? t("status.host.unknown") : t(`status.host.${support.kind}`, { version: support.version })
}

/** Switching a rule's mode: a value only means something in the mode it was set in, so a new mode starts from its own. */
function switchMode(rule: Rule, mode: Mode): Rule {
  return mode === rule.mode ? rule : { ...rule, mode, value: valueRange(mode) ? defaultValue(mode) : rule.value }
}

/** A whole number in a field of the app's own. Edits that are not valid are shown as such and are not applied. */
function NumberField(props: { ctx: Context; label: string; value: number; min: number; max: number; unit: string; onCommit: (value: number) => void }) {
  const [text, setText] = createSignal(String(props.value))
  createEffect(() => setText(String(props.value)))
  const parsed = (value: string) => (/^\d{1,5}$/.test(value.trim()) ? Number(value.trim()) : Number.NaN)
  const valid = (value: string) => {
    const n = parsed(value)
    return n >= props.min && n <= props.max
  }
  const ui = props.ctx.ui
  return (
    <div class="wm-number">
      <ui.TextInput
        class="wm-number-field"
        label={`${props.label} (${props.min}–${props.max} ${props.unit})`}
        value={text()}
        invalid={!valid(text())}
        onInput={(value) => {
          setText(value)
          if (valid(value)) props.onCommit(parsed(value))
        }}
      />
      <span class="wm-unit" aria-hidden="true">
        {props.unit}
      </span>
    </div>
  )
}

/** One width rule editor: switch, mode (or follow the default), amount, margin, reset. Shared by regions and plugin pages. */
function RuleRow(props: {
  ctx: Context
  id?: string
  title: string
  description?: string
  override: Override | undefined
  /** The rule this row inherits: the default, or the default under the plugin-page region. */
  base: Rule
  info: Pick<RegionInfo, "kind" | "modes">
  on: boolean
  onEnabled: (on: boolean) => void
  onChange: (override: Override | undefined) => void
  extra?: JSX.Element
}) {
  const ui = props.ctx.ui
  const t = props.ctx.t as unknown as Translate
  const shown = createMemo(() => layer(props.base, props.override))
  // A column takes an amount in every width mode; a capped block only in pixels; a message bubble in pixels or as a share.
  const range = () => {
    const mode = shown().mode
    if (props.info.kind === "inner" && mode !== "max") return undefined
    if (props.info.kind === "bubble" && mode !== "max" && mode !== "percent") return undefined
    return valueRange(mode)
  }
  const mode = () => props.override?.mode ?? "inherit"
  const patch = (next: Override) => {
    const merged = patchOverride(props.override, next)
    props.onChange(Object.keys(merged).length ? merged : undefined)
  }
  function setMode(value: string) {
    if (value === "inherit") {
      const next: { -readonly [K in keyof Override]: Override[K] } = { ...props.override }
      delete next.mode
      delete next.value
      props.onChange(Object.keys(next).length ? next : undefined)
    } else patch({ mode: value as Mode })
  }
  return (
    <ui.SettingsRow
      id={props.id}
      title={props.title}
      description={props.description}
    >
      <div class="wm-controls" classList={{ "wm-off": !props.on }}>
        {props.extra}
        <ui.Switch checked={props.on} label={t("region.enabled", { name: props.title })} hideLabel onChange={props.onEnabled} />
        <ui.Select
          label={t("region.mode", { name: props.title })}
          disabled={!props.on}
          value={mode()}
          options={[
            { value: "inherit", label: t("mode.inherit") },
            ...props.info.modes.map((value) => ({ value, label: t(`mode.${value}`) })),
          ]}
          onChange={setMode}
        />
        <Show when={props.on && range()}>
          {(r) => (
            <NumberField
              ctx={props.ctx}
              label={t("region.value", { name: props.title })}
              value={shown().value}
              min={r().min}
              max={r().max}
              unit={r().unit}
              onCommit={(value) => patch({ value })}
            />
          )}
        </Show>
        <Show when={props.on && props.info.kind === "column" && shown().mode !== "native"}>
          <NumberField
            ctx={props.ctx}
            label={t("region.margin", { name: props.title })}
            value={shown().margin}
            min={LIMITS.margin.min}
            max={LIMITS.margin.max}
            unit="px"
            onCommit={(margin) => patch({ margin })}
          />
        </Show>
        <ui.Button
          size="small"
          variant="ghost"
          icon="reset"
          disabled={props.override === undefined}
          onClick={() => props.onChange(undefined)}
        >
          {t("region.reset")}
        </ui.Button>
      </div>
    </ui.SettingsRow>
  )
}

function RegionRow(props: { ctx: Context; config: Accessor<Config>; save: (next: Config) => void; region: RegionInfo & { id: RegionId }; first: boolean }) {
  const t = props.ctx.t as unknown as Translate
  const id = () => props.region.id
  return (
    <RuleRow
      ctx={props.ctx}
      id={props.first ? "regions" : undefined}
      title={t(`region.${id()}`)}
      description={t(`region.${id()}.hint`)}
      override={props.config().regions[id()]}
      base={props.config().global}
      info={props.region}
      on={resolveRegion(props.config(), id()) !== undefined}
      onEnabled={(on) => {
        const current = props.config().regions[id()]
        const next: { -readonly [K in keyof Override]: Override[K] } = { ...current }
        if (on) delete next.enabled
        else next.enabled = false
        props.save(withRegion(props.config(), id(), Object.keys(next).length ? next : undefined))
      }}
      onChange={(override) => {
        // Clearing a row clears its switch as well; "follow the default" means all of it.
        props.save(withRegion(props.config(), id(), override))
      }}
    />
  )
}

function PluginPages(props: { ctx: Context; config: Accessor<Config>; save: (next: Config) => void }) {
  const ui = props.ctx.ui
  const t = props.ctx.t as unknown as Translate
  const [draft, setDraft] = createSignal("")
  const idValid = (value: string) => isPluginId(value.trim())
  const ids = () => Object.keys(props.config().plugins)
  const base = () => layer(props.config().global, props.config().regions.plugins)
  const info = REGIONS.find((region) => region.id === "plugins")!

  function add() {
    const id = draft().trim()
    if (!idValid(id) || pluginOverride(props.config(), id)) return
    // An empty override would be dropped as nothing; this one says the page is switched on, which is what adding means.
    props.save(withPlugin(props.config(), id, { enabled: true }))
    setDraft("")
  }

  return (
    <ui.SettingsSection
      title={t("plugins.section")}
      footer={
        <p class="wm-note">
          {t("plugins.scopeHint")}
        </p>
      }
    >
      <ui.SettingsRow id="plugins" title={t("plugins.scope")}>
        <ui.Select
          label={t("plugins.scope")}
          value={props.config().pluginScope}
          options={[
            { value: "optin", label: t("plugins.scope.optin") },
            { value: "all", label: t("plugins.scope.all") },
          ]}
          onChange={(pluginScope) => props.save({ ...props.config(), pluginScope })}
        />
      </ui.SettingsRow>
      <ui.SettingsRow title={t("plugins.cards")} description={t("plugins.cardsHint")}>
        <NumberField
          ctx={props.ctx}
          label={t("plugins.cards")}
          value={props.config().cards}
          min={LIMITS.cards.min}
          max={LIMITS.cards.max}
          unit="px"
          onCommit={(cards) => props.save({ ...props.config(), cards })}
        />
      </ui.SettingsRow>
      <ui.SettingsRow title={t("plugins.overrides")} description={t("plugins.overridesHint")}>
        <div class="wm-controls">
          <ui.TextInput
            class="wm-plugin-id"
            label={t("plugins.addLabel")}
            placeholder={t("plugins.addPlaceholder")}
            value={draft()}
            invalid={draft().trim() !== "" && !idValid(draft())}
            onInput={setDraft}
            onSubmit={add}
          />
          <ui.Button size="small" icon="plus-small" disabled={!idValid(draft())} onClick={add}>
            {t("plugins.addButton")}
          </ui.Button>
        </div>
      </ui.SettingsRow>
      <For each={ids()} fallback={<ui.SettingsRow title={<span class="wm-muted">{t("plugins.empty")}</span>} />}>
        {(id) => (
          <RuleRow
            ctx={props.ctx}
            title={id}
            override={pluginOverride(props.config(), id)}
            base={base()}
            info={info}
            on={resolvePlugin(props.config(), id) !== undefined}
            onEnabled={(on) => {
              const current = pluginOverride(props.config(), id)
              const next: { -readonly [K in keyof Override]: Override[K] } = { ...current }
              if (on) next.enabled = true
              else next.enabled = false
              props.save(withPlugin(props.config(), id, next))
            }}
            // Clearing a plugin row removes it from the list: an override that says nothing has no reason to stay.
            onChange={(override) => props.save(withPlugin(props.config(), id, override))}
          />
        )}
      </For>
    </ui.SettingsSection>
  )
}

function ResetRows(props: { ctx: Context; config: Accessor<Config>; save: (next: Config) => void }) {
  const ui = props.ctx.ui
  const t = props.ctx.t as unknown as Translate
  const [armed, setArmed] = createSignal(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(timer))
  function everything() {
    if (!armed()) {
      setArmed(true)
      timer = setTimeout(() => setArmed(false), 4000)
      return
    }
    clearTimeout(timer)
    setArmed(false)
    props.save(DEFAULT_CONFIG)
  }
  return (
    <>
      <ui.SettingsRow title={t("reset.regions")} description={t("reset.regionsHint")}>
        <ui.Button
          size="small"
          disabled={Object.keys(props.config().regions).length === 0}
          onClick={() => props.save({ ...props.config(), regions: {} })}
        >
          {t("reset.regions")}
        </ui.Button>
      </ui.SettingsRow>
      <ui.SettingsRow title={t("reset.all")} description={t("reset.allHint")}>
        <ui.Button size="small" variant={armed() ? "danger" : "neutral"} onClick={everything}>
          {armed() ? t("reset.confirm") : t("reset.all")}
        </ui.Button>
      </ui.SettingsRow>
    </>
  )
}

const WINDOWS = [1280, 1920, 2560, 3440] as const

/** A span as the share of the window it covers, so every bar of the preview is drawn on one scale. */
const share = (span: { left: number; width: number }, window: number) => ({
  left: `${(span.left / window) * 100}%`,
  width: `${(span.width / window) * 100}%`,
})

/**
 * What the saved widths give at a chosen window width, drawn as the app draws it: each region centred in the space the app
 * gives it (the conversation in the pane a side panel leaves, the settings sidebar and column as one group), every bar on the
 * same scale, the app's own width as a dashed outline and Wide Mode's width as the filled bar. The arithmetic is the
 * stylesheet's (see core/measure.ts), and tools/check-preview.mjs compares it with the real window.
 */
function Preview(props: { ctx: Context; config: Accessor<Config> }) {
  const ui = props.ctx.ui
  const t = props.ctx.t as unknown as Translate
  const [choice, setChoice] = createSignal<string>("current")
  const [panel, setPanel] = createSignal(false)
  const [current, setCurrent] = createSignal(window.innerWidth)
  const onResize = () => setCurrent(window.innerWidth)
  window.addEventListener("resize", onResize)
  onCleanup(() => window.removeEventListener("resize", onResize))

  const width = () => (choice() === "current" ? current() : Number(choice()))
  const rows = createMemo(() => previewLayout(props.config(), width(), panel()).filter((row) => row.shown))
  const minimum = () => rows().find((row) => row.atMinimum)
  const label = (row: PreviewRow) => `${t(`preview.${row.key}`)}: ${row.configured.width}px, ${t("preview.native", { px: row.native.width })}`

  return (
    <ui.SettingsSection title={t("preview.section")} footer={<p class="wm-note">{t("preview.panelHint")}</p>}>
      <ui.SettingsRow title={t("preview.window")}>
        <div class="wm-controls">
          <ui.Select
            label={t("preview.window")}
            value={choice()}
            options={[
              { value: "current", label: t("preview.current", { width: current() }) },
              ...WINDOWS.map((w) => ({ value: String(w), label: `${w}px` })),
            ]}
            onChange={setChoice}
          />
          <ui.Switch checked={panel()} onChange={setPanel} label={t("preview.panel")} />
        </div>
      </ui.SettingsRow>
      <div class="wm-preview">
        <ul class="wm-legend" aria-hidden="true">
          <li><span class="wm-swatch wm-swatch-native" />{t("preview.legend.native")}</li>
          <li><span class="wm-swatch wm-swatch-wide" />{t("preview.legend.wide")}</li>
          <li><span class="wm-swatch wm-swatch-aside" />{t("preview.legend.aside")}</li>
        </ul>
        <ul class="wm-bars">
          <For each={rows()}>
            {(row) => (
              <li class="wm-bar-row" aria-label={label(row)}>
                <span class="wm-bar-name">{t(`preview.${row.key}`)}</span>
                <span class="wm-bar-track" aria-hidden="true">
                  <span class="wm-bar-area" style={share(row.area, width())} />
                  <Show when={row.aside}>
                    {(aside) => <span class="wm-bar-aside" data-kind={aside().kind} style={share(aside().span, width())} />}
                  </Show>
                  <span class="wm-bar-wide" style={share(row.configured, width())} />
                  <span class="wm-bar-native" style={share(row.native, width())} />
                </span>
                <span class="wm-bar-value">
                  {row.configured.width}px <span class="wm-muted">{t("preview.native", { px: row.native.width })}</span>
                </span>
              </li>
            )}
          </For>
        </ul>
        <Show when={minimum()}>
          {(row) => <p class="wm-note">{t("preview.minimum", { px: row().configured.width })}</p>}
        </Show>
      </div>
    </ui.SettingsSection>
  )
}
