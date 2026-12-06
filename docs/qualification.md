# Qualification record

Candidate `0.1.0-rc.1`, OpenCode Desktop 2.4.5 (Windows 11), isolated profile under `.qualification/` (own config, data, ports 29031 and 29033). The live OpenCode configuration was not touched. Real Desktop windows were driven, measured and captured with the development-only harness in `tools/qa-harness` (never published).

Widths are CSS pixels. "Column" is the conversation column's content width.

## Verified in the real Desktop

| Area | Evidence |
| --- | --- |
| Large and ultrawide windows | Conversation column 2152px at 3072px, 1987 at 2560, 1475 at 1920, 963 at 1280; prose and code use the whole column (2134 at 3072) |
| Narrow window | At 900px (the app's minimum) the column is 696px, identical to native; no horizontal scroll at any size |
| App zoom | Zoom 1.5, 2 and 2.5 give windows of 2048, 1536 and 1228 CSS px; the column follows the CSS width (1520 at zoom 2). No zoom, scale or font-size change is made by the plugin |
| Narrow CSS width | Zoom 3 (a 300px window): column 298, no horizontal scroll |
| Side panel | With the review panel open the conversation pane is 556px at a 900px window and gets exactly the app's own 556px; a defect found here (a side margin made the column narrower than native) was fixed with a native floor and a regression test |
| Settings pages | General, Extensions, Plugin manager and Wide Mode pages are 2126px at 3072px against 728px native, centred with the sidebar |
| Home | Grid 2200, 2035, 1523, 1056 and 884px at 3072, 2560, 1920, 1280 and 900px |
| Dialogs | Large dialog 1025px at a 1282px window (80%) against 680px native |
| Extension Manager | Discover grid: 5 columns of 414px at 3072px (native: 2 of about 358px). Two defects found and fixed in that plugin, see [extension-manager-integration.md](extension-manager-integration.md): holes at the end of every chunk (8 columns gave 8 + 4), and cards narrower on a wide page (254px). After the fix no chunk ended in a short row at 3072, 2560, 2100, 1920, 1600, 1280 and 900px |
| Live changes | Switching the default mode and typing a margin applied at once; an out-of-range value is marked invalid and not applied |
| Persistence | The saved settings survived a Desktop restart |
| Reset | "Reset everything" (two clicks) restored the defaults |
| Off | The Wide Mode switch removes the generated stylesheet and the settings column returns to 728px; on restores it |
| Removal | With the plugin removed from the profile: no `wide-mode` styles, no `data-wide-mode` attributes, no settings tab, settings column 728px, prose 696px (native) |

Unit tests: 36 pass (Extension Manager: 271 pass) (`bun test`), `tsc --noEmit` clean, `vite build` clean. A parity test checks the preview's arithmetic against the generated CSS.

## Not verified

| Item | State |
| --- | --- |
| Light theme | One attempt did not change the host theme; not verified. The plugin uses only the host's colour tokens |
| A real third-party plugin page and a real third-party CSS-injecting plugin | Not done; nothing was installed. Coexistence is by cascade order only |
| Keyboard-only use and screen reader behaviour of the settings page | Not tested. The page uses the host's own controls with accessible names |
| Several windows open together (store sync) | Not tested |
| Settings pages below 768px and narrow plugin pages | Not tested beyond the 300px conversation case |
| Installation from the packed tarball on a clean profile | Not done |
| Versions other than 2.4.5 | Not tested; the compatibility table marks 2.4.4 to 2.4.5 as checked and applies on other 2.x versions without claiming them |

## Findings

1. Prose line limit: the first design held paragraphs to 90 characters. The owner asked that conversation text follow the wide-mode system, so it is off by default and the limit is an option (Readable text).
2. Native floor in narrow containers (fixed).
3. The Extension Manager Discover grid left holes at 5, 7 and 8 or more columns (fixed in that repository, commit `9583757` on its `feat/discover-infinite-scroll` branch).
4. Cards were narrower on a wide page than in the app's own column. Wide Mode now sets a card size (`--wide-mode-card-min`, 380px by default) that the Extension Manager's grid reads; a card size can never take columns from a page that was not made wider (at 1280px the page keeps two columns).
