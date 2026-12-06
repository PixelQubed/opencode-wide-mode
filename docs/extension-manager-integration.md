# Extension Manager and Wide Mode

Status: the two changes below are made in the Extension Manager repository, on its `feat/discover-infinite-scroll` branch, commit `9583757`. They are not released or published.

## What already works with no change

Settings › Plugin manager is on Wide Mode's list of pages known to lay out responsively, so it is widened without any marker. Its grids add columns by themselves as the page grows. Measured in the isolated Desktop on OpenCode 2.4.5 (content width, columns, card width):

| Window | Native layout (Wide Mode off) | Wide Mode, card size 380px |
| --- | --- | --- |
| 3072px | 728px, 2 columns of about 358px | 2126px, 5 columns of 414px |
| 2560px | same | 4 columns of 418px |
| 1920px | same | 3 columns of 391px |
| 1600px | same | 2 columns of 464px |
| 1280px | same | 2 columns of about native width (the page keeps the app's column) |

## Two defects the wide page exposed, now fixed in the Extension Manager

### 1. Holes in the Discover grid

Discover draws results in chunks of 12, and each chunk is its own grid. At any column count that does not divide 12 every chunk ended in a short row: 8 columns gave 8 + 4, 7 gave 7 + 5, 5 gave 5 + 5 + 2. It existed before Wide Mode on any wide enough window; Wide Mode made it common. A stylesheet cannot repair it from outside, because a chunk needs a box for its visibility checks.

Change: a grid chunk is the smallest whole number of rows that holds 12 cards. The column count is read from the width of the results box (debounced `ResizeObserver`) with the same rule the stylesheet uses; both are written from the same constants (`GRID_MIN`, `GRID_GAP` in `src/gui/chunks.ts`). The list layout keeps 12.

Checked live: no chunk ended in a short row at any width from 900px to 3072px (8 columns gave 16-card chunks, 5 columns 15, others 12).

### 2. Cards got narrower on a wide page

The grid's minimum card width is 250px, so a wide page packed in many narrow cards: 8 columns of 254px against the 358px cards of the app's own 728px column. Wide Mode now asks for larger cards through a documented custom property, `--wide-mode-card-min` (see [contract.md](contract.md)). The Extension Manager's grid reads it with its own 250px as the fallback, so it still works without Wide Mode, and it caps the value so that two columns always fit, so a larger card size can never take columns from a page that was not made wider.

The default card size is 380px and is a Wide Mode setting (Plugin pages › Card size in grids, 200 to 600px).

## Optional opt-in

The Plugin manager is on the known list, so it needs nothing. Adding `data-wide-mode` to the page root (`.oxm-page`) would make the page widen even if the known list changed, and costs nothing when Wide Mode is absent.
