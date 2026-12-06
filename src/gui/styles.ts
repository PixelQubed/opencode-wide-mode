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

/* The preview: one scale for every bar, so the same width is always the same length. */
.wm-preview { display: flex; flex-direction: column; gap: 12px; padding: 12px 16px; --wm-ink: var(--v2-text-text-base, #8a8a8a); --wm-accent: var(--v2-text-text-accent, #3e9bf5); }
.wm-legend { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 0; padding: 0; list-style: none; font-size: 12px; color: var(--v2-text-text-muted, #8f8f8f); }
.wm-legend li { display: inline-flex; align-items: center; gap: 6px; }
.wm-swatch { display: inline-block; width: 22px; height: 10px; box-sizing: border-box; border-radius: 2px; }
.wm-swatch-native { border: 1.5px dashed var(--wm-ink); }
.wm-swatch-wide { background: var(--wm-accent); }
.wm-swatch-aside { background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--wm-ink) 38%, transparent) 0 2px, transparent 2px 4px); }
.wm-bars { display: flex; flex-direction: column; gap: 10px; margin: 0; padding: 0; list-style: none; }
.wm-bar-row { display: grid; grid-template-columns: minmax(96px, 140px) minmax(0, 1fr) minmax(130px, auto); align-items: center; gap: 4px 12px; font-size: 12px; color: var(--wm-ink); }
.wm-bar-track { position: relative; display: block; height: 22px; border-radius: 4px; background: color-mix(in srgb, var(--wm-ink) 6%, transparent); overflow: hidden; }
.wm-bar-track > span { position: absolute; top: 0; bottom: 0; display: block; box-sizing: border-box; }
.wm-bar-area { background: color-mix(in srgb, var(--wm-ink) 9%, transparent); }
.wm-bar-aside { background: repeating-linear-gradient(135deg, color-mix(in srgb, var(--wm-ink) 38%, transparent) 0 2px, transparent 2px 4px); }
.wm-bar-wide { top: 5px; bottom: 5px; border-radius: 2px; background: var(--wm-accent); }
.wm-bar-native { border: 1.5px dashed var(--wm-ink); border-radius: 3px; }
.wm-bar-value { text-align: end; font-variant-numeric: tabular-nums; white-space: nowrap; }
@media (max-width: 640px) {
  .wm-bar-row { grid-template-columns: minmax(0, 1fr); }
  .wm-bar-value { text-align: start; }
  .wm-controls { justify-content: flex-start; }
}
`
