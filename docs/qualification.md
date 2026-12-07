# Qualification record

Release `1.0.0` (candidate `0.1.0-rc.1` until qualified), OpenCode Desktop 2.4.5 (Windows 11), isolated profile under `.qualification/` (own config, data, ports 29031 and 29033). The live OpenCode configuration was not touched. Real Desktop windows were driven, measured and captured with the development-only harness in `tools/qa-harness` (never published).

Widths are CSS pixels. "Column" is the conversation column's content width.

## Verified in the real Desktop

| Area | Evidence |
| --- | --- |
| Large and ultrawide windows | Conversation column 2152px at 3072px, 1987 at 2560, 1475 at 1920, 963 at 1280; prose and code use the whole column (2134 at 3072) |
| Narrow window | At 900px (the app's minimum) the column is 696px, identical to native; no horizontal scroll at any size |
| App zoom | Zoom 1.5, 2 and 2.5 give windows of 2048, 1536 and 1228 CSS px; the column follows the CSS width (1520 at zoom 2). No zoom, scale or font-size change is made by the plugin |
| Narrow CSS width | Zoom 3 (a 300px window): column 298, no horizontal scroll |
| Side panel | With the review panel open the conversation pane is 556px at a 900px window and gets exactly the app's own 556px; a defect found here (a side margin made the column narrower than native) was fixed with a native floor and a regression test |
| Settings pages | General, Extensions, an opted-in plugin page and the Wide Mode page are 2126px at 3072px against 728px native, centred with the sidebar |
| Home | Grid 2200, 2035, 1523, 1056 and 884px at 3072, 2560, 1920, 1280 and 900px |
| Dialogs | Large dialog 1025px at a 1282px window (80%) against 680px native |
| Opted-in plugin page with a card grid | 5 columns of 414px at 3072px (native: 2 of about 358px) with the card size at 380px; 4, 3, 2 and 2 columns at 2560, 1920, 1600 and 1280px, never fewer than native. Two defects were found in that plugin's own grid (holes at the end of its chunks; cards narrower on a wide page) and fixed in its repository |
| Live changes | Switching the default mode and typing a margin applied at once; an out-of-range value is marked invalid and not applied |
| Persistence | The saved settings survived a Desktop restart |
| Reset | "Reset everything" (two clicks) restored the defaults |
| Off | The Wide Mode switch removes the generated stylesheet and the settings column returns to 728px; on restores it |
| Removal | With the plugin removed from the profile: no `wide-mode` styles, no `data-wide-mode` attributes, no settings tab, settings column 728px, prose 696px (native) |

Unit tests: 47 pass (`bun test`), `tsc --noEmit` clean, `vite build` clean. A parity test checks the preview's arithmetic against the generated CSS.

## Release checks for 1.0.0 (6 December 2026)

| Check | Evidence |
| --- | --- |
| Dependency audit | `npm audit` finds 0 vulnerabilities in the whole tree and in production; the package has no runtime dependencies (`npm ls --omit=dev` is empty). 290 packages have verified registry signatures. Without the four `overrides` in `package.json` the audit finds 17 (13 moderate, 1 high, 3 critical, all in the development tree), so they stay. |
| Code audit | Read all of `src/`. One defect class fixed: a stored plugin id such as `__proto__` could set the prototype of the overrides map and an id such as `toString` was read as an inherited override; ids are now refused or looked up as own properties, with tests. A stale comment about the settings breakpoint was corrected. Tests were added for host support and selector escaping, and a test feeds damaged and hostile stored values through the generator and checks that none of them reaches the stylesheet. The stylesheet is built only from constants and clamped numbers. |
| Linux | GitHub Actions run [47667895285](https://github.com/PixelQubed/opencode-wide-mode/actions/runs/47667895285) on `cc2cfaf` (`ubuntu-latest`, Node 24, npm 11.21.3, Bun 1.3.14): `npm ci --ignore-scripts` installed 289 packages, esbuild 0.28.2 ran as `linux x64`, 47 tests passed, typecheck and build passed, the build reproduced the committed bundle byte for byte, the production audit found 0, and `verify-pack` accepted the 21-file tarball. Its SHA-256, `38a995d0c20398ae386b13f3934ee3b7182bb9897568dd8fa25bee75a31b96d4`, equals the Windows pack of the same commit. |
| Packed install | The tarball was installed with `npm install` into an empty directory (1 package, no dependencies), and the isolated Desktop was pointed at that installed copy: the plugin loaded, its stylesheet and its Settings tab appeared, and the settings column matched the preview at 1280, 2560 and 3440px. |

## The preview against the real window

`tools/check-preview.mjs` resizes the isolated Desktop, reads where each region really sits (`tools/geometry.js`) and compares it with the preview's model (`previewLayout`, left edge and width in CSS pixels, tolerance 1px for half-pixel rounding). Default settings, OpenCode 2.4.5.

| Screen | Window widths compared | Result |
| --- | --- | --- |
| Settings (sidebar and column) | 1024, 1100, 1280, 1920, 2560, 3072, 3440 | Equal. For example 3072: sidebar 333+256, column 617+2126; 1024: sidebar 32+256, column 316+680 |
| Conversation and composer, side panel closed | 1280, 1920, 2560, 3072, 3440 | Equal within 1px (3072: column 436+2200; 3440: 620+2200) |
| Conversation and composer, side panel open | 900, 1280, 1920, 2560, 3072, 3440 | Equal (900: pane 8+556; 3072: pane 8+2728, column 281+2182) |
| Large dialog | 480, 900, 1280, 1920, 2560, 3072, 3440 | Equal (1280: 128+1024; 3440: 920+1600) |
| Home columns | 1024, 1280, 1920, 2560, 3072, 3440 (not shown below 1024) | Equal within 1px |

Checking found three things the first model had wrong, all fixed and covered by tests:

- With a side panel open the app sets the conversation pane to `max(400px, min(2728px, max(400px, 100% - 328px)))` and gives the rest to the panel. At 3440px the panel is 696px wide, not 328px; the pane stops growing at 2728px.
- Below 1024px the app lays the settings page out itself (stacked below 816px, sidebar and column sharing the width from 816px) and a column of 728px made it narrower than native between 768 and 815px. Wide Mode's settings rules now start at 1024px, and the preview does not draw settings below it.
- The native settings column is less than 728px when the sidebar leaves less room.

Not verified: the preview with a non-default configuration (the model and the CSS share one set of arithmetic and a unit test compares them for every mode, but the real window was only compared with the defaults).

## Not verified

| Item | State |
| --- | --- |
| Light theme | One attempt did not change the host theme; not verified. The plugin uses only the host's colour tokens |
| A real third-party plugin page and a real third-party CSS-injecting plugin | Not done; nothing was installed. Coexistence is by cascade order only |
| Keyboard-only use and screen reader behaviour of the settings page | Not tested. The page uses the host's own controls with accessible names |
| Several windows open together (store sync) | Not tested |
| Settings pages below 1024px | Probed at 700 to 1023px: the app's layout is unchanged by Wide Mode there (sidebar and column positions equal with the stylesheet disabled at 900, 1000 and 1023px); not exercised with a plugin page |
| Versions other than 2.4.5 | Not tested; the compatibility table marks 2.4.4 to 2.4.5 as checked and applies on other 2.x versions without claiming them |

## Fixes after 1.0.1 (7 December 2026)

| Fix | Evidence |
| --- | --- |
| A plugin page with its own rule is left out of the group rules, so switched off or native it is no longer widened when it opted in or the scope is all | Unit tests on the generated selectors for both scopes; they fail on 1.0.1 |
| Settings, Extensions and plugin pages are never narrower than the app's own column in a growing mode (fixed maximum raised to it, margin gives way) | Unit tests: the preview equals the CSS for every mode at areas 1008 to 3424px, and no growing mode is below native for margins 0 to 400px; they fail on 1.0.1 |

The default configuration's stylesheet is byte for byte the one 1.0.1 writes, so the measurements above still hold for it.

Measured in the real Desktop (OpenCode 2.4.5, Windows 11, the isolated profile pointed at the checkout for the run and restored after). Configuration: default Unrestricted with a 300px margin, Extensions at a Fixed maximum of 400px, and the opted-in Card gallery switched off under Per-plugin widths. Each page was measured with Wide Mode's stylesheet on and with it disabled (the app's own layout), and compared with the preview's model. Spans are left edge + width of the content column in CSS pixels.

| Page | 1100px | 1280px | 1920px | 2560px |
| --- | --- | --- | --- | --- |
| Preferences and Appearance (host pages) | 330+728 (native 330+728) | 420+728 (native 420+728; 1.0.1 gave 384) | 592+1024 (native 740+728) | 592+1664 (native 1060+728) |
| Extensions, Fixed maximum 400px | 330+728 | 420+728 | 740+728 | 1060+728, the app's own width at every size |
| Wide Mode page (opted in) | 330+728 | 420+728 | 592+1024 | 592+1664 |
| Card gallery (opted in, switched off) | equal to native, frame padding included | equal | equal | equal |

Every span equals the model, there is no horizontal scroll, and no column is narrower than the app's own. The frame's padding was 38px at 1100px (half of the 1084px settings area less 504px), which confirms that the padding's percentage is read against the settings area. Not measured: the Native per-plugin setting (it takes the same path as switched off in the generator and the unit tests), and the All plugin pages scope.

## Findings

1. Prose line limit: the first design held paragraphs to 90 characters. The owner asked that conversation text follow the wide-mode system, so it is off by default and the limit is an option (Readable text).
2. Native floor in narrow containers (fixed).
3. Cards were narrower on a wide page than in the app's own column. Wide Mode now sets a card size (`--wide-mode-card-min`, 380px by default) that a grid may read; with the cap in the contract a card size never takes columns from a page that was not made wider.
