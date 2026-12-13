# Changelog

## 1.2.1 — 13 December 2026

**Native TUI support is now documented alongside Desktop.** The README now shows how an 80% setting translates into columns. The guide lists the supported terminal versions and explains how to check the Home prompt after installation.

This documentation patch keeps the runtime from 1.2.0 unchanged.

## 1.2.0 — 13 December 2026

### Custom Home prompt widths in the OpenCode terminal

Wide Mode now gives the Home composer more room in the TUI. Run `/wide-mode` to choose how much of the terminal the prompt should use.

- Choose Native, Adaptive, Percentage, Fixed Maximum or Unrestricted. Enter a custom percentage or a limit in columns.
- See the effective width as you resize. Your saved target stays in place when the window gets smaller.
- Change or reset values in Configurator or in Wide Mode’s standalone controls. Changes take effect immediately.
- The terminal adjustment applies to Home on OpenCode 2.4.4, 2.4.5 and 2.5.1. Other versions keep the native layout. Sessions, sidebars and Desktop preferences stay unchanged.

## 1.1.0 — 12 December 2026

- Percentage keeps at least 320 px beside the sidebar on settings and plugin pages, even with large margins.
- Preview shows when Settings reaches that minimum and explains how to widen the column.

## 1.0.2 (7 December 2026)

- A plugin page given its own rule in Per-plugin widths is now left out of the group rules. Switching such a page off,
  or setting it to Native, used to leave it widened when it carried `data-wide-mode` or when the scope was All plugin
  pages; it now keeps the app's own column.
- Settings, Extensions and plugin pages are no longer narrower than the app's own column in a growing mode, as the
  conversation, composer, dialogs and home already were. A Fixed maximum below 728px is raised to the app's width, and a
  side margin gives way where it would leave less (at a 1280px window, a 300px margin with Unrestricted gave a 384px
  column; it now gives 728px). Percentage keeps the owner's share and margin. The preview follows the same rule.

## 1.0.1

No change to the behaviour or the GUI bundle. The release guide is rewritten for publishing by hand, because npm trusted
publishing is not verified yet, and the tarball command now names the file with `./` so npm does not read it as a GitHub
shorthand.

## 1.0.0 (6 December 2026)

First release. It was a release candidate, 0.1.0-rc.1, until its qualification was complete.

- Width rules for twelve regions with a global default, per-region overrides, per-plugin page overrides, margins, reset and live application.
- Conversation text, code, tables, diffs and tool output follow the column; a line-length limit for running text is optional and off by default.
- Message bubbles keep the app's 82% share and lose its 64-character limit when the column is widened.
- Growing modes never go below the app's own width in a narrow container.
- Card size for plugin grids (`--wide-mode-card-min`, 380px by default), for plugin pages that show their items as a grid of cards.
- Plugin pages are widened only by opt-in (`data-wide-mode`); every plugin is treated the same.
- A preview drawn from where each region really sits: every region centred in the space the app gives it, the same width always the same length, an open side panel drawn beside the conversation (the app holds the pane between 400 and 2728px), the settings sidebar drawn beside the settings column, and the app's own width drawn dashed over the width chosen. Compared with the real window; see docs/qualification.md.
- Settings rules start at a 1024px window; below it the app lays the page out itself and Wide Mode changes nothing.
- docs/plugin-developers.md, a guide to supporting Wide Mode with screenshots and a checklist, and examples/card-gallery, a working page that supports it.
- Plugin ids in the per-plugin list refuse names that mean something to an object (`__proto__`, `constructor`, `prototype`), and an inherited property such as `toString` is never read as an override.
- A stylesheet test feeds damaged and hostile stored values through the generator and checks that none of them reaches the output.
