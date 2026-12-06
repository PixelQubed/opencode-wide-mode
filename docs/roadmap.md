# Roadmap

| Milestone | Scope | State |
| --- | --- | --- |
| M0 | Inspect the 2.4.5 Desktop and GUI SDK; QA harness for an isolated profile (measure, screenshot, resize, zoom, input) | Done |
| M1 | Config model, host compatibility table, CSS generator, unit tests | Done (47 tests) |
| M2 | Settings page with live application, preview, per-region and per-plugin rules, reset | Done |
| M3 | Qualification in the isolated Desktop (see [qualification.md](qualification.md)) | Partly done; see the open items there |
| M3b | Card size for plugin grids; opt-in only for plugin pages | Done |
| M4 | Release: README, changelog, code and dependency audit, Linux qualification, packed install check | See [qualification.md](qualification.md) |
| M5 | Publication | 1.0.0 to npm through the publish workflow; see [release.md](release.md) |

## Candidates for later

- A code-block breakout: let code and tables extend past the text column into the margins.
- An automations page region (`.automations-content`, 728px in the app).
- Separate widths for the Installed list and the Discover grid of pages that opt in.
- A named-profile switch (for example "ultrawide" and "laptop") that follows the window width.
