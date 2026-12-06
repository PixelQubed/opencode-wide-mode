/**
 * The same widths css.ts writes, worked out in numbers, for the settings page's preview ("what would my 3440px monitor
 * get?"). A test compares each result with the CSS expression it mirrors, so the preview cannot drift from what the host
 * is actually given.
 */
import type { Rule } from "./config"
import { NATIVE } from "./host"

const px = (n: number) => Math.max(0, Math.round(n))

/** A column inside a container of `container` pixels: the timeline, composer and home columns. */
export function columnWidth(rule: Rule | undefined, native: number, container: number): number {
  if (!rule || rule.mode === "native") return px(Math.min(native, container))
  const free = container - rule.margin * 2
  const share = (container * rule.value) / 100
  const raw =
    rule.mode === "unrestricted"
      ? free
      : rule.mode === "max"
        ? Math.min(rule.value, free)
        : rule.mode === "percent"
          ? Math.min(share, free)
          : Math.min(Math.max(native, Math.min(share, NATIVE.adaptiveCap)), free)
  // A growing mode is never narrower than the app's own column in the same container (see `floor` in css.ts).
  return px(rule.mode === "percent" ? raw : Math.max(Math.min(native, container), raw))
}

/** The settings content column, in a settings area of `area` pixels (the sidebar is part of the area). */
export function settingsColumn(rule: Rule | undefined, area: number): number {
  if (!rule || rule.mode === "native") return NATIVE.settings
  const gutter = Math.max(NATIVE.settingsGutter, rule.margin)
  const usable = area - gutter * 2
  const available = usable - NATIVE.settingsSidebar
  const share = (usable * rule.value) / 100 - NATIVE.settingsSidebar
  if (rule.mode === "unrestricted") return px(available)
  if (rule.mode === "max") return px(Math.min(rule.value, available))
  if (rule.mode === "percent") return px(Math.min(share, available))
  return px(Math.min(Math.max(NATIVE.settings, Math.min(share, NATIVE.adaptiveCap)), available))
}

/** A large dialog's width in a window of `window` pixels. */
export function dialogWidth(rule: Rule | undefined, native: number, window: number): number {
  const free = window - Math.max(32, (rule?.margin ?? 0) * 2)
  if (!rule || rule.mode === "native") return px(Math.min(native, window - 32))
  const share = (window * rule.value) / 100
  const raw =
    rule.mode === "unrestricted"
      ? free
      : rule.mode === "max"
        ? Math.min(rule.value, free)
        : rule.mode === "percent"
          ? Math.min(share, free)
          : Math.min(Math.max(native, Math.min(share, NATIVE.dialogAdaptiveCap)), free)
  return px(rule.mode === "percent" ? raw : Math.max(Math.min(native, window - 32), raw))
}
