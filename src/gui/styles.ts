/**
 * Layout for Wide Mode's own settings page: controls on a row and the preview bars. Colours, fonts and radii come from
 * the app's theme tokens, so the page follows the user's theme; every class is prefixed `wm-`.
 */
export const pageStyles = `
.wm-page { display: flex; flex-direction: column; gap: 24px; min-width: 0; }
.wm-controls { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; min-width: 0; }
.wm-controls.wm-off { opacity: 0.85; }
.wm-number { display: inline-flex; align-items: center; gap: 4px; width: 92px; flex: none; }
.wm-number > :first-child { flex: 1 1 auto; min-width: 0; width: auto; }
.wm-unit { color: var(--v2-text-text-muted, #8f8f8f); font-size: 12px; min-width: 16px; }
.wm-plugin-id { width: 260px; max-width: 100%; }
.wm-note { margin: 0; font-size: 12px; line-height: 1.5; color: var(--v2-text-text-muted, #8f8f8f); }
.wm-muted { color: var(--v2-text-text-muted, #8f8f8f); }

.wm-preview { display: flex; flex-direction: column; gap: 10px; padding: 12px 16px; }
.wm-bar-row { display: grid; grid-template-columns: minmax(96px, 140px) minmax(0, 1fr) minmax(120px, auto); align-items: center; gap: 4px 12px; font-size: 12px; color: var(--v2-text-text-base); }
.wm-bar-track { position: relative; height: 14px; border-radius: 4px; background: color-mix(in srgb, var(--v2-text-text-base, #8a8a8a) 9%, transparent); overflow: hidden; }
.wm-bar-native { position: absolute; inset-block: 0; inset-inline-start: 0; background: color-mix(in srgb, var(--v2-text-text-base, #8a8a8a) 26%, transparent); }
.wm-bar-fill { position: absolute; inset-block: 4px; inset-inline-start: 0; border-radius: 2px; background: var(--v2-text-text-accent, #3e9bf5); }
.wm-bar-value { text-align: end; font-variant-numeric: tabular-nums; white-space: nowrap; }
@media (max-width: 640px) {
  .wm-bar-row { grid-template-columns: minmax(0, 1fr); }
  .wm-bar-value { text-align: start; }
  .wm-controls { justify-content: flex-start; }
}
`
