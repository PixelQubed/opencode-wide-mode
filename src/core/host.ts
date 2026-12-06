/**
 * What Wide Mode knows about the host application: which versions it has been checked against, and every selector it
 * relies on. Host-specific selectors live here and nowhere else, so a host release that moves something is a change to
 * one table, and the CSS generator stays free of them.
 *
 * The selectors use, in this order of preference: the host's own width token (`--container-session`), its `data-component`
 * and `data-slot` attributes (which the host's own tests and styles depend on), and, where neither exists, the host's
 * semantic class names. Generated utility classes (`.max-w-[1056px]`) are never matched.
 */

/** Versions of OpenCode Desktop the selectors below were read from and checked in a real window. */
export const TESTED: { readonly from: readonly [number, number, number]; readonly to: readonly [number, number, number] } = {
  from: [2, 4, 4],
  to: [2, 4, 5],
}

/** The host's own layout numbers, used as the floor of "adaptive" widths and the base of its calculations. */
export const NATIVE = {
  timeline: 744,
  composer: 744,
  settings: 728,
  /** Sidebar (256) plus the gap the host leaves between it and the content (28 − 4). */
  settingsSidebar: 280,
  settingsGutter: 24,
  home: 1056,
  dialogLarge: 680,
  dialogXLarge: 880,
  /** The widest an "adaptive" region grows, however wide the window is. */
  adaptiveCap: 2200,
  dialogAdaptiveCap: 1600,
} as const

/** `data-slot`/`data-component` selectors and structure of the host regions Wide Mode reaches. */
export const SELECTORS = {
  /** The conversation's scroll area: every timeline row sits inside it, the composer does not. */
  timeline: ["[data-slot=session-timeline-scroll]", "[data-component=session-preparing]"],
  composer: ["[data-component=session-composer-dock]"],
  userMessage: [
    "[data-component=user-message] [data-slot=user-message-body]",
    "[data-component=user-message] [data-slot=user-message-attachments]",
  ],
  code: ["[data-component=markdown-code]", "[data-component=markdown-table]"],
  diffs: ["[data-component=apply-patch-tool]"],
  tools: ["[data-component=collapsed-tool-group]"],
  reasoning: ["[data-component=reasoning-part]"],
  /** Running text in the conversation: the blocks a prose measure applies to. Code, tables and images are not among them. */
  // The host wraps a message's blocks in one `display: contents` div, so they are its grandchildren.
  prose: [
    "[data-slot=session-timeline-scroll] [data-component=markdown] > :is(p, ul, ol, blockquote, h1, h2, h3, h4, h5, h6)",
    "[data-slot=session-timeline-scroll] [data-component=markdown] > div > :is(p, ul, ol, blockquote, h1, h2, h3, h4, h5, h6)",
  ],
  settingsFrame: ".settings-screen > .settings",
  settingsContent: ".settings-screen > .settings > .settings-content",
  /** A tab panel's id ends with `-content-<SettingsPage id>`; the host builds it from the page's own id. */
  panelId: (id: string) => `[id$="-content-${cssEscape(id)}"]`,
  /** Pages the host itself provides (its own tab values). Everything else is a plugin's page. */
  hostPages: ["general", "appearance", "notifications", "shortcuts", "providers", "models", "projects", "workspaces", "servers", "pairing", "browser", "experimental", "about"],
  extensionsPage: "extensions",
  /** The one attribute a plugin adds to its own page to say that its layout copes with a wide page. */
  optIn: "[data-wide-mode]",
  /** Plugins whose pages are known to lay out responsively, so they need no marker. */
  knownPlugins: ["extension-manager"],
  dialog: (size: "large" | "x-large") => `[data-component=dialog-v2][data-size=${size}] [data-slot=dialog-container]`,
  home: "[data-slot=home-panel] .scroll-view__viewport > .grid",
} as const

/** Escapes a value for use inside a double-quoted CSS attribute selector. */
export function cssEscape(value: string): string {
  return value.replace(/["\\\n\r]/g, (c) => `\\${c.charCodeAt(0).toString(16)} `)
}

export type Support =
  | { readonly kind: "tested"; readonly version: string }
  | { readonly kind: "untested"; readonly version: string }
  | { readonly kind: "unsupported"; readonly version: string }
  | { readonly kind: "unknown" }

function parts(version: string): [number, number, number] | undefined {
  const match = /^v?(\d+)\.(\d+)\.(\d+)/.exec(version)
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : undefined
}

function compare(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return (a[i] ?? 0) - (b[i] ?? 0)
  return 0
}

/**
 * How well the running host is known. `tested`: inside the range checked. `untested`: another 2.x release, where the
 * selectors are applied (they are attributes the host's own code depends on) and a missing target simply matches
 * nothing. `unsupported`: another major version, where Wide Mode adds nothing. `unknown`: no version was reported.
 */
export function support(version: string | undefined): Support {
  if (!version) return { kind: "unknown" }
  const v = parts(version)
  if (!v) return { kind: "unknown" }
  if (v[0] !== TESTED.from[0]) return { kind: "unsupported", version }
  return compare(v, TESTED.from) >= 0 && compare(v, TESTED.to) <= 0 ? { kind: "tested", version } : { kind: "untested", version }
}

/** Whether Wide Mode adds CSS for a host in this state. */
export function applies(s: Support): boolean {
  return s.kind !== "unsupported"
}
