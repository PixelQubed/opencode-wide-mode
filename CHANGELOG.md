# Changelog

## 0.1.0-rc.1 (unreleased)

First release candidate.

- Width rules for twelve regions with a global default, per-region overrides, per-plugin page overrides, margins, reset and live application.
- Conversation text, code, tables, diffs and tool output follow the column; a line-length limit for running text is optional and off by default.
- Message bubbles keep the app's 82% share and lose its 64-character limit when the column is widened.
- Growing modes never go below the app's own width in a narrow container.
- Card size for plugin grids (`--wide-mode-card-min`, 380px by default), read by the Extension Manager's grid.
- Plugin pages are widened by opt-in (`data-wide-mode`) or by a known list; the Extension Manager is on the list.
