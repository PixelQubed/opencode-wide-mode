# OpenCode Wide Mode

[![Buy me a brew](https://img.shields.io/badge/Buy%20me%20a%20brew-FF5E5B?style=for-the-badge&logo=ko-fi&logoColor=white)](https://ko-fi.com/pixelqubed)

A layout enhancement for OpenCode V2 Desktop. It lets the conversation, composer, code and tool output, settings pages, plugin pages, dialogs and the project view use the screen you have, instead of a fixed 744px column. It keeps OpenCode's own look; it is not a theme.

Version 1.0.2. Tested on OpenCode Desktop 2.4.5 on Windows and built and checked on Linux. The Desktop GUI plugin API it uses is experimental, so a later OpenCode release can need a later Wide Mode. See [docs/qualification.md](docs/qualification.md) for what has and has not been checked.

![The conversation without Wide Mode in a 744px column, and with Wide Mode using the width of a 2560px window](docs/images/conversation-wide.png)

*A 2560px window with Wide Mode on. Without it the same conversation is a 744px column; see [docs/images/conversation-native.png](docs/images/conversation-native.png).*

## What it does

- One width rule per region, all following a global default until you change them: conversation, your messages, composer, code and tables, diffs, tool calls, reasoning, settings pages, the Extensions page, plugin pages, dialogs, and projects and sessions.
- Modes: native, adaptive (the app's width, growing up to a share of the space), percentage, fixed maximum and unrestricted, with a side margin.
- Widths follow the space the app leaves after sidebars and panels, never the window. There is no zoom, scaling or font change, and the app's narrow layouts, scrolling and keyboard navigation are untouched.
- Wide Mode never makes a column narrower than the app's own in the same container, so a side panel or a small window costs nothing.
- Conversation text follows the column. An optional limit on the length of a line of text (Readable text) keeps paragraphs and lists readable on very wide screens while code, tables and tool output keep the room they have.
- Changes apply as you make them, with a preview drawn to scale of what your widths give at 1280, 1920, 2560 and 3440px: every region centred in the space the app gives it, the side panel and settings sidebar shown, and the app's own width drawn dashed beside the width you chose.
- Off, or removed, it leaves nothing behind: the whole effect is one stylesheet that the app withdraws.

## Settings

Settings › Wide Mode. Command palette: "Toggle Wide Mode" and "Open Wide Mode settings".

![Settings › Wide Mode with the preview of each region](docs/images/settings-page.png)

## Other plugins

A plugin's settings page is widened only when it says it copes with width, by carrying the `data-wide-mode` attribute. It can also read a card size from Wide Mode (`--wide-mode-card-min`) for grids of cards. Nothing in Wide Mode names a plugin.

- [Supporting Wide Mode in your plugin](docs/plugin-developers.md): a guide with screenshots, recipes and a checklist.
- [examples/card-gallery](examples/card-gallery): a small working page that supports it.
- [docs/contract.md](docs/contract.md): the reference.

## Install

Add the package to `plugins` in your OpenCode configuration:

```json
{ "plugins": ["@pixelqubed/opencode-wide-mode"] }
```

Then open Settings › Wide Mode. To try a checkout instead, use a `file:///` entry that points at the folder.

## Development

```powershell
bun run check
```

Architecture: `src/core` is pure (config, host selector table, CSS generator, preview arithmetic) and unit-tested; `src/gui.tsx` and `src/gui/` are the Desktop settings page. Every host selector is in `src/core/host.ts`.

Licence: MIT.

## Support

If you've found this project useful and fancy buying me a brew, you can support my work on Ko-fi. Contributions are always appreciated, but never expected. ☕

[Buy me a brew](https://ko-fi.com/pixelqubed)
