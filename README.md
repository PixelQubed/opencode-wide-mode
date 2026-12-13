![OpenCode Wide Mode: let conversations, settings and dialogs use the screen you have.](https://raw.githubusercontent.com/PixelQubed/.github/main/branding/assets/opencode-wide-mode/banner.svg)

[![npm](https://img.shields.io/npm/v/@pixelqubed/opencode-wide-mode?style=flat-square&label=npm&color=2CC5B0)](https://www.npmjs.com/package/@pixelqubed/opencode-wide-mode)
![OpenCode Desktop 2.4.4 or later](https://img.shields.io/badge/OpenCode%20Desktop-2.4.4%2B-3B3350?style=flat-square)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-3B3350?style=flat-square)](https://github.com/PixelQubed/opencode-wide-mode/blob/main/LICENSE)
[![Buy me a brew](https://img.shields.io/badge/Buy%20me%20a%20brew-FF5E5B?style=flat-square&logo=ko-fi&logoColor=white)](https://ko-fi.com/pixelqubed)

**Wide Mode gives the Home prompt more room in the OpenCode terminal.** Set a percentage, choose a
maximum in columns or use the space available. On **OpenCode Desktop 2.4.4 or later**, set widths for
conversations, code, settings and other regions.

- **Choose a mode** from Native, Adaptive, Percentage, Fixed Maximum and Unrestricted.
- **See the effective width** in terminal columns as you resize, without losing your custom values.
- **On Desktop**, preview layouts from 1280 to 3440 px with the side panel open or closed.
- **Keep paragraphs readable** while code, tables and diffs use the full column.
- **Override individual plugin pages** and adjust card sizes in grids that support them.
- **Toggle Wide Mode** from the Desktop command palette without changing fonts or zoom.

![The same conversation in a 2560px window: a 744px column without Wide Mode, and a much wider column with it](https://raw.githubusercontent.com/PixelQubed/opencode-wide-mode/main/docs/images/hero-before-after.png)

![Wide Mode in the TUI showing the Home composer set to 80% and the resulting width in columns](https://raw.githubusercontent.com/PixelQubed/opencode-wide-mode/main/docs/screenshots/terminal.png)

*OpenCode 2.5.1 on Windows with optional Configurator. The terminal setting affects Home only.*

## Install

```powershell
opencode plugin add @pixelqubed/opencode-wide-mode
```

Restart OpenCode. On terminal Home, run `/wide-mode`, choose **Percentage** and enter a value from
40 to 100. Changes apply immediately. Without Configurator, the command opens Wide Mode’s own controls.

On Desktop, open **Settings → Wide Mode** and adjust **Default width**.
See the [user guide](https://github.com/PixelQubed/opencode-wide-mode/blob/main/docs/guide.md) for manual installation.

## Compatibility and limits

- **Desktop applies a stylesheet** and saves preferences in Desktop’s global store. It makes no network requests,
  reads no conversation content and leaves your OpenCode configuration files alone.
- **The Desktop plugin API is experimental.** A change to Desktop’s layout can stop a region widening.
- **By default, only plugin pages that opt in are widened.** You can include all pages or override one by ID.
- **Percentage can narrow a column.** Settings and plugin pages keep at least 320 px for content. Preview shows
  when that limit applies. Choose Adaptive to keep Desktop’s usual width where space allows.
- **Windows TUI** supports OpenCode 2.4.4, 2.4.5 and 2.5.1. Other versions keep the native layout. Sessions and sidebars are unchanged.
- **Windows Desktop** was checked on 2.4.5 and 2.5.1. Linux checks covered builds and tests. Linux and macOS interfaces, light theme, Desktop keyboard-only use and screen readers remain unverified.

See the [test results](https://github.com/PixelQubed/opencode-wide-mode/blob/main/docs/qualification.md)
and [security and vulnerability reporting guide](https://github.com/PixelQubed/opencode-wide-mode/blob/main/SECURITY.md).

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
