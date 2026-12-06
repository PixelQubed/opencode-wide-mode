# OpenCode Wide Mode

A layout enhancement for OpenCode V2 Desktop. It lets the conversation, composer, code and tool output, settings pages, plugin pages, dialogs and the project view use the screen you have, instead of a fixed 744px column. It keeps OpenCode's own look; it is not a theme.

Release candidate `0.1.0-rc.1`. Tested on OpenCode Desktop 2.4.5. See [docs/qualification.md](docs/qualification.md) for what has and has not been checked.

## What it does

- One width rule per region, all following a global default until you change them: conversation, your messages, composer, code and tables, diffs, tool calls, reasoning, settings pages, the Extensions page, plugin pages, dialogs, and projects and sessions.
- Modes: native, adaptive (the app's width, growing up to a share of the space), percentage, fixed maximum and unrestricted, with a side margin.
- Widths follow the space the app leaves after sidebars and panels, never the window. There is no zoom, scaling or font change, and the app's narrow layouts, scrolling and keyboard navigation are untouched.
- Wide Mode never makes a column narrower than the app's own in the same container, so a side panel or a small window costs nothing.
- Conversation text follows the column. An optional limit on the length of a line of text (Readable text) keeps paragraphs and lists readable on very wide screens while code, tables and tool output keep the room they have.
- Changes apply as you make them, with a preview of what your widths give at 1280, 1920, 2560 and 3440px.
- Off, or removed, it leaves nothing behind: the whole effect is one stylesheet that the app withdraws.

## Settings

Settings › Wide Mode. Command palette: "Toggle Wide Mode" and "Open Wide Mode settings".

## Other plugins

Plugin pages are widened only when they say they cope with width (the `data-wide-mode` attribute) or are known to. See [docs/contract.md](docs/contract.md). The Extension Manager's Installed and Discover grids add columns automatically; Plugin pages can read a card size from Wide Mode (`--wide-mode-card-min`, see the contract); [docs/extension-manager-integration.md](docs/extension-manager-integration.md) records the two Extension Manager defects that wide pages exposed and their fixes.

## Install (candidate)

Not published. Add the folder to a configuration with a `file:///` entry in `plugins`.

## Development

```powershell
bun run check
```

Architecture: `src/core` is pure (config, host selector table, CSS generator, preview arithmetic) and unit-tested; `src/gui.tsx` and `src/gui/` are the Desktop settings page. Every host selector is in `src/core/host.ts`.

Licence: MIT.
