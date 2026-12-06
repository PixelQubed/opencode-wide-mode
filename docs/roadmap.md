# Roadmap

| Milestone | Scope | State |
| --- | --- | --- |
| M0 | Inspect the 2.4.5 Desktop and GUI SDK; QA harness for an isolated profile (measure, screenshot, resize, zoom, input) | Done |
| M1 | Config model, host compatibility table, CSS generator, unit tests | Done (36 tests) |
| M2 | Settings page with live application, preview, per-region and per-plugin rules, reset | Done |
| M3 | Qualification in the isolated Desktop (see [qualification.md](qualification.md)) | Partly done; see the open items there |
| M3b | Card size for plugin grids; Extension Manager fixes (chunk rows, card size) | Done and committed in both repositories (not pushed) |
| M4 | Release candidate: README, changelog, packed install check, owner review | README and changelog written; install check not done |
| M5 | Publication | Not started; needs owner approval |

## Candidates for later

- A code-block breakout: let code and tables extend past the text column into the margins.
- An automations page region (`.automations-content`, 728px in the app).
- Separate widths for the Installed list and the Discover grid of pages that opt in.
- A named-profile switch (for example "ultrawide" and "laptop") that follows the window width.
