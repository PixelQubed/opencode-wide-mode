# Extension Manager and Wide Mode

Status: findings and proposed changes. Nothing in the Extension Manager repository has been modified.

## What already works with no change

Settings › Plugin manager is on Wide Mode's list of pages known to lay out responsively, so it is widened without any marker. Its Installed and Discover grids use `repeat(auto-fill, minmax(min(100%, 250px), 1fr))`, so they add columns by themselves as the page grows. Measured in the isolated Desktop on OpenCode 2.4.5:

| Window | Page content | Discover columns |
| --- | --- | --- |
| 3072px | 2126px | 8 |
| native layout (Wide Mode off) | 728px | 2 |

## Defect found: holes in the Discover grid on wide pages

Discover draws its results in chunks of 12 (`CHUNK` in `src/gui/chunks.ts`, `Windowed` in `src/gui/windowed.tsx`), and each chunk is its own grid (`.oxm-chunk[data-layout="grid"]`). A chunk holds 12 cards whatever the column count, so any column count that does not divide 12 leaves a short last row at the end of every chunk:

| Columns | Cards per row of a chunk | Hole |
| --- | --- | --- |
| 8 | 8 + 4 | 4 empty cells |
| 7 | 7 + 5 | 2 empty cells |
| 5 | 5 + 5 + 2 | 3 empty cells |
| 1, 2, 3, 4, 6, 12 | whole rows | none |

Observed live at 3072px: `gridTemplateColumns` is eight tracks of 254px, the chunks hold 12 cards each, and the second, fourth and sixth rows show four cards followed by blank space. The cards are not missing; the layout leaves their cells empty. The defect exists today on any wide enough Desktop window (five, seven or eight columns). Wide Mode makes it common.

Wide Mode cannot repair this from outside. A stylesheet that made live chunks `display: contents` would join their cards into one grid, but the chunk's `IntersectionObserver` and height measurement need a box, so a live chunk would be turned into a placeholder at once and back again.

### Proposed change (needs approval, in the Extension Manager repository)

Make the chunk size a whole number of rows. Either of these works:

1. **Measured columns.** Observe the results element's width with a `ResizeObserver`, work out the column count from the same rule the stylesheet uses (`floor((width + gap) / (250 + gap))`, at least 1) and use `CHUNK = columns * ceil(12 / columns)`. Chunk identity changes with a resize, which redraws; debounce it.
2. **One grid.** Keep one grid for the whole result list. A live chunk is `display: contents` and measures its height from its first and last card; a dormant chunk is a single placeholder that spans every column (`grid-column: 1 / -1`) with the recorded height. The observer watches a zero-height sentinel at the top of each chunk, not the chunk itself.

Option 1 is the smaller change. Either needs a regression test (`chunks.test.ts`) for column counts 1 to 12 and a check in the isolated Desktop at 1280, 1920, 2560 and 3440px.

## Optional opt-in

The Plugin manager is on the known list, so it needs nothing. Adding `data-wide-mode` to the page root (`.oxm-page`) would make the page widen even if the known list changed, and costs nothing when Wide Mode is absent. See [contract.md](contract.md).
