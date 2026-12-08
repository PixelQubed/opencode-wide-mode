# Using Wide Mode

## What it does

- One width rule per region, all following a global default until you change them: conversation, your messages, composer, code and tables, diffs, tool calls, reasoning, settings pages, the Extensions page, plugin pages, dialogs, and projects and sessions.
- Modes: native, adaptive (the app's width, growing up to a share of the space), percentage, fixed maximum and unrestricted, with a side margin.
- Widths follow the space the app leaves after sidebars and panels, never the window. There is no zoom, scaling or font change, and the app's narrow layouts, scrolling and keyboard navigation are untouched.
- Wide Mode never makes a column narrower than the app's own in the same container, so a side panel or a small window costs nothing.
- Conversation text follows the column. An optional limit on the length of a line of text (Readable text) keeps paragraphs and lists readable on very wide screens while code, tables and tool output keep the room they have.
- Changes apply as you make them, with a preview drawn to scale of what your widths give at 1280, 1920, 2560 and 3440px: every region centred in the space the app gives it, the side panel and settings sidebar shown, and the app's own width drawn dashed beside the width you chose.
- Off, or removed, it leaves nothing behind: the whole effect is one stylesheet that the app withdraws.

Without it, a conversation in a 2560px window is a 744px column ([capture](images/conversation-native.png)); with it,
the same conversation uses the room ([capture](images/conversation-wide.png)).

## Settings

Settings › Wide Mode. Command palette: "Toggle Wide Mode" and "Open Wide Mode settings".

![Settings › Wide Mode with the preview of each region](images/settings-page.png)

## Other plugins

A plugin's settings page is widened only when it says it copes with width, by carrying the `data-wide-mode` attribute. It can also read a card size from Wide Mode (`--wide-mode-card-min`) for grids of cards. Nothing in Wide Mode names a plugin.

- [Supporting Wide Mode in your plugin](plugin-developers.md): a guide with screenshots, recipes and a checklist.
- [examples/card-gallery](../examples/card-gallery): a small working page that supports it.
- [contract.md](contract.md): the reference.

## Installing by hand

Add the package to `plugins` in your OpenCode configuration:

```json
{ "plugins": ["@pixelqubed/opencode-wide-mode"] }
```

Then restart OpenCode Desktop and open Settings › Wide Mode. To try a checkout instead, use a `file:///` entry that
points at the folder.
