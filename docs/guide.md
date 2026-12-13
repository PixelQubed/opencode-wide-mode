# Using Wide Mode

## Terminal

Wide Mode 1.2.0 introduced Home composer controls for OpenCode TUI 2.4.4, 2.4.5 and 2.5.1.
These versions were tested on Windows. You can use the terminal without Desktop.

Run `/wide-mode` on Home. Configurator opens **Home Composer Width** when available.
Otherwise the same command opens Wide Mode’s own settings. Both interfaces save immediately to the
terminal’s `terminal-home` preferences. Changes leave Desktop and session layout alone.

| Mode | Home composer |
| --- | --- |
| Native | Keep OpenCode’s 75-column cap |
| Adaptive | Use 80% of the available width between the native cap and your target |
| Percentage | Set 40–100%, with at least 40 columns where possible |
| Fixed Maximum | Set a cap of 75–1,000 columns |
| Unrestricted | Use the available interior |

The adaptive target also accepts 75–1,000 columns. The effective width follows the available space.
Resizing keeps your saved numbers. In Configurator press R to reset one value or Shift+R to reset the
section. In the standalone menu choose **Reset One Value** or **Restore Defaults**. On unrecognised
OpenCode versions the composer keeps its original layout.

## Set your first Desktop width

1. Open **Settings → Wide Mode** or run **Open Wide Mode settings** from the command palette.
2. Under **Default width**, start with **Adaptive**. The defaults are 80% and a 24 px side margin.
3. In **Preview**, switch **Side panel open** on and off. Compare the dashed native width with your new width.
4. If you want shorter paragraphs, turn on **Readable text**. It starts at 90 characters per line.
5. Run **Toggle Wide Mode** to compare the live layout with Desktop’s original layout. Your preferences are retained.

## Desktop layout

- One width rule per region, all following a global default until you change them: conversation, your messages, composer, code and tables, diffs, tool calls, reasoning, settings pages, the Extensions page, plugin pages, dialogs, and projects and sessions.
- Modes: native, adaptive (the app's width, growing up to a share of the space), percentage, fixed maximum and unrestricted, with a side margin.
- Widths follow the space the app leaves after sidebars and panels, never the window. There is no zoom, scaling or font change, and the app's narrow layouts, scrolling and keyboard navigation are untouched.
- Adaptive, Fixed maximum and Unrestricted preserve Desktop’s usual column width when space is tight. Percentage can make the column narrower. On settings and plugin pages, Wide Mode reduces the margins if needed to keep 320 px for the content beside the sidebar. Below a window width of 1024 px, Desktop controls the layout.
- Conversation text follows the column. An optional limit on the length of a line of text (Readable text) keeps paragraphs and lists readable on very wide screens while code, tables and tool output keep the room they have.
- Changes apply as you make them, with a preview drawn to scale of what your widths give at 1280, 1920, 2560 and 3440px: every region centred in the space the app gives it, the side panel and settings sidebar shown, and the app's own width drawn dashed beside the width you chose.
- Off, or removed, it leaves nothing behind: the whole effect is one stylesheet that the app withdraws.

Without it, a conversation in a 2560px window is a 744px column ([capture](images/conversation-native.png)); with it,
the same conversation uses the room ([capture](images/conversation-wide.png)).

## Settings

| Width mode | How it uses the space left after sidebars and panels |
| --- | --- |
| Native | Leaves the region at Desktop’s own width. |
| Adaptive | Grows the column towards a share of the available space, up to the region’s limit. |
| Percentage | Uses your chosen share. Preview tells you when Settings reaches the 320 px minimum. |
| Fixed maximum | Caps growth at a width in CSS pixels. |
| Unrestricted | Uses the available width after side margins. |

Under **Regions**, choose **Follow the default** to undo one override. **Reset all regions** keeps your default
width. **Reset everything** also restores the default width and removes per-plugin overrides.

![Settings › Wide Mode with the preview of each region](images/settings-page.png)

## Other plugins

By default, Wide Mode widens pages that opt in with `data-wide-mode`. Under **Plugin pages**, choose
**All plugin pages** to include pages without that attribute. Check that their controls still fit.

Use **Per-plugin widths** to set a rule for a single settings page ID. This takes priority over the group rule.
Choose **Native** to leave that page alone, or **Remove override** to return it to the group.
**Card size in grids** starts at 380 px and affects only grids that read `--wide-mode-card-min`.

- [Supporting Wide Mode in your plugin](plugin-developers.md): a guide with screenshots, recipes and a checklist.
- [examples/card-gallery](../examples/card-gallery): a small working page that supports it.
- [contract.md](contract.md): the reference.

## Installing by hand

Add the package name to the existing `plugins` list in your global `opencode.json` or `opencode.jsonc`.
Keep other entries. A minimal example looks like this.

```json
{ "plugins": ["@pixelqubed/opencode-wide-mode"] }
```

Restart OpenCode. In the terminal, run `/wide-mode` on Home, set **Percentage** to 80 and check
the resulting column count. Choose **Native** to restore the original Home layout. On Desktop,
open **Settings → Wide Mode**. To try a checkout instead, use a `file:///` entry that points at the folder.
