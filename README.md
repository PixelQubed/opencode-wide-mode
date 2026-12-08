![OpenCode Wide Mode: let conversations, settings and dialogs use the screen you have.](https://raw.githubusercontent.com/PixelQubed/.github/main/branding/assets/opencode-wide-mode/banner.svg)

[![npm](https://img.shields.io/npm/v/@pixelqubed/opencode-wide-mode?style=flat-square&label=npm&color=2CC5B0)](https://www.npmjs.com/package/@pixelqubed/opencode-wide-mode)
![OpenCode Desktop 2.4.4 or later](https://img.shields.io/badge/OpenCode%20Desktop-2.4.4%2B-3B3350?style=flat-square)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-3B3350?style=flat-square)](https://github.com/PixelQubed/opencode-wide-mode/blob/main/LICENSE)
[![Buy me a brew](https://img.shields.io/badge/Buy%20me%20a%20brew-FF5E5B?style=flat-square&logo=ko-fi&logoColor=white)](https://ko-fi.com/pixelqubed)

A layout enhancement for **OpenCode V2 Desktop** (2.4.4 or later; tested on 2.4.5). It lets the conversation, composer,
code and tool output, settings pages, plugin pages, dialogs and the project view use the screen you have, instead of a
fixed 744px column. It keeps OpenCode's own look; it is not a theme.

- **A width for each region**, all following one default until you change them.
- **Five modes:** native, adaptive, percentage, fixed maximum and unrestricted, with a side margin.
- **Never narrower than OpenCode:** widths follow the space left after sidebars and panels.
- **Readable text, if you want it:** limit the length of a line of text while code and tables keep their room.
- **Live preview**, drawn to scale at 1280, 1920, 2560 and 3440px.
- **Nothing left behind:** one stylesheet, with no zoom or font changes.

![The same conversation in a 2560px window: a 744px column without Wide Mode, and a much wider column with it](https://raw.githubusercontent.com/PixelQubed/opencode-wide-mode/main/docs/images/hero-before-after.png)

## Install

```powershell
opencode plugin add @pixelqubed/opencode-wide-mode
```

Restart OpenCode Desktop, then open **Settings → Wide Mode**. To edit the configuration yourself or try a checkout, see
[Using Wide Mode](https://github.com/PixelQubed/opencode-wide-mode/blob/main/docs/guide.md#installing-by-hand).

## Compatibility and limits

- **Tested on OpenCode Desktop 2.4.5 on Windows.** On Linux it is only built and unit-tested; macOS is untested.
- **The Desktop plugin API it uses is experimental**, so a later OpenCode release can need a later Wide Mode.
- **Other plugins' pages are widened only if they ask**, by saying they cope with width.
- **Not verified:** the light theme, and keyboard-only or screen-reader use of the settings page.

Details: [what has and has not been checked](https://github.com/PixelQubed/opencode-wide-mode/blob/main/docs/qualification.md).

## Documentation

- [Using Wide Mode](https://github.com/PixelQubed/opencode-wide-mode/blob/main/docs/guide.md): everything it does, settings, commands and screenshots.
- [Supporting Wide Mode in your plugin](https://github.com/PixelQubed/opencode-wide-mode/blob/main/docs/plugin-developers.md), with a [working example](https://github.com/PixelQubed/opencode-wide-mode/tree/main/examples/card-gallery) and the [contract reference](https://github.com/PixelQubed/opencode-wide-mode/blob/main/docs/contract.md).
- [Development](https://github.com/PixelQubed/opencode-wide-mode/blob/main/docs/development.md): checks and code layout.
- [Changelog](https://github.com/PixelQubed/opencode-wide-mode/blob/main/CHANGELOG.md): what changed in each version.

<!-- pixelqubed:more (generated from PixelQubed/.github branding/products.json; do not edit by hand) -->
![](https://raw.githubusercontent.com/PixelQubed/.github/main/branding/assets/opencode-wide-mode/divider.svg)

## More from PixelQubed

[![Extension Manager for OpenCode: find and manage plugins](https://raw.githubusercontent.com/PixelQubed/.github/main/branding/assets/opencode-extension-manager/card.svg)](https://github.com/PixelQubed/opencode-extension-manager)
[![Status Bar for OpenCode: allowances, context, branch](https://raw.githubusercontent.com/PixelQubed/.github/main/branding/assets/opencode-status-bar/card.svg)](https://github.com/PixelQubed/opencode-status-bar)
[![Configurator for OpenCode: every setting, with previews](https://raw.githubusercontent.com/PixelQubed/.github/main/branding/assets/opencode-configurator/card.svg)](https://github.com/PixelQubed/opencode-configurator)
<!-- /pixelqubed:more -->

## Support

If you've found this project useful and fancy buying me a brew, you can support my work on Ko-fi. Contributions are
always appreciated, but never expected. ☕

[Buy me a brew](https://ko-fi.com/pixelqubed)

## Licence

MIT, see [LICENSE](https://github.com/PixelQubed/opencode-wide-mode/blob/main/LICENSE).
