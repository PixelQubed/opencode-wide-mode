# Supporting Wide Mode in your plugin

This guide is for people who write OpenCode Desktop plugins with a settings page and want that page to use a wide window well. Supporting Wide Mode takes one attribute and, for a page of cards, one line of CSS. Your plugin does not depend on Wide Mode: without it, the page looks exactly as it did.

The reference for every rule is [contract.md](contract.md). A complete, working page is in [`examples/card-gallery`](../examples/card-gallery).

## What the owner sees

OpenCode's settings column is 728px wide whatever the window. On a 2560px window that leaves most of the screen empty, and a page of cards shows two columns:

![A plugin page in a 2560px window without Wide Mode: two columns of cards in a 728px column](images/plugin-page-native.png)

With Wide Mode on, and a page that has opted in, the same page is as wide as the owner chose, and the grid gains columns:

![The same page with Wide Mode: four columns of cards](images/plugin-page-wide.png)

Both images are the same window and the same page. The only difference is Wide Mode's stylesheet.

The owner chooses the widths in Settings › Wide Mode, which also shows what each region gets at common window sizes, with and without a side panel open:

![Wide Mode's preview of each region at a 3440px window with a side panel open](images/preview-side-panel.png)

The conversation uses the same rules. Code, tables and text follow the column:

| Without Wide Mode | With Wide Mode |
| --- | --- |
| ![Conversation in a 744px column](images/conversation-native.png) | ![Conversation using the width the window has](images/conversation-wide.png) |

## Three steps

### 1. Opt in

Put `data-wide-mode` on an element inside your page:

```tsx
render: () => (
  <ctx.ui.SettingsLayout title="Card gallery">
    <div data-wide-mode>
      {/* your page */}
    </div>
  </ctx.ui.SettingsLayout>
)
```

That is the whole opt-in. It says: "my layout copes with more than 728px". A page without it keeps the app’s column unless the user overrides the default scope.

### 2. Let the layout gain columns, not stretch

Use a CSS grid whose columns are added as room appears:

```css
.cards {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
}
```

Do not put a `max-width` on the page root. Wide Mode widens the host's column; a cap of your own would undo it. If a block of running text needs a limit, cap that block (`max-width: 70ch`), not the page.

### 3. Read the card size (optional)

On a page it widens, Wide Mode sets `--wide-mode-card-min` to the card size the owner prefers (380px by default, 200 to 600px). Use it as the minimum of your grid, with your own size as the fallback:

```css
.cards {
  --gap: 12px;
  --min: 250px; /* your size without Wide Mode */
  display: grid;
  gap: var(--gap);
  grid-template-columns: repeat(
    auto-fill,
    minmax(min(100%, min(var(--wide-mode-card-min, var(--min)), max(var(--min), calc((100% - var(--gap)) / 2)))), 1fr)
  );
}
```

The inner `min()` and `max()` keep two columns fitting, so a large card size never takes a column away from a page that is not much wider than before. Without Wide Mode the property is unset and the grid is `250px`.

If you work out the column count in JavaScript (for a virtual list, say), read the same property and apply the same cap:

```ts
const wanted = parseFloat(getComputedStyle(grid).getPropertyValue("--wide-mode-card-min")) || 250
const min = Math.min(wanted, Math.max(250, (grid.clientWidth - gap) / 2))
const columns = Math.max(1, Math.floor((grid.clientWidth + gap) / (min + gap)))
```

## What else to check

| Content | What to do |
| --- | --- |
| Rows of label and control | Fine as they are. The app's own rows stretch to the column. |
| Tables | Put them in a block with `overflow: auto`, so a narrow window scrolls the table, not the page. |
| Code and logs | Same: `overflow: auto` in the block. Never wrap them in a fixed width. |
| Paragraphs | Cap the block (`max-width: 70ch`) if long lines would hurt. |
| Images and charts | Give them `max-width: 100%` and let height follow. |
| Fixed pixel widths | Replace with `min()`, `%` or grid tracks. A fixed 700px block in a 2000px column looks lost. |
| Absolute positioning | Position against your own root, not the window. |

## What Wide Mode does, exactly

- It acts only on windows 1024px wide or more. Below that the app fits the page to the window itself and Wide Mode changes nothing.
- Growing modes preserve the app’s usual width. Percentage can produce a narrower column.
- It changes two host elements on a page that opted in: the settings area's side padding and centring, and the content column's `max-width`. It does not touch your elements, font sizes, zoom or any inline style.
- It adds nothing to your page. Nothing remains when Wide Mode is off or removed.

## Owners can still decide

Settings › Wide Mode › Plugin pages lets the owner:

- switch plugin pages off as a group, or give them their own width;
- give one plugin its own rule by the id of its `SettingsPage`, whether or not it opted in;
- widen every plugin page that is not one of the app's own ("All plugin pages"), for owners who prefer that.

So the id you give your `SettingsPage` is part of how owners find it. Keep it stable.

## Test your page

Test in an isolated OpenCode profile so your own configuration is not touched: give the Desktop its own data and configuration directories and load your plugin and Wide Mode from there.

1. Open your page in a 1280px window, then 1920px, 2560px and 3440px. The grid should gain columns and nothing should clip or scroll sideways.
2. Narrow the window below 1024px. The page must look like it did before Wide Mode.
3. Run **Toggle Wide Mode** from the command palette. The page must return to its own layout and back.
4. Raise the app's zoom (Ctrl +) until the window is about 700 CSS pixels wide. Nothing should overflow.
5. Check the page without Wide Mode installed at all.

The settings page's preview is drawn from the same arithmetic as the stylesheet and was compared with the real window at widths from 1024 to 3440px, see [qualification.md](qualification.md).

## Checklist

- [ ] `data-wide-mode` is on an element inside the page.
- [ ] The page sets no `max-width` of its own on its root.
- [ ] Cards sit in `auto-fill` / `minmax` tracks, not fixed columns.
- [ ] Tables and code scroll inside their own block.
- [ ] The page is unchanged without Wide Mode.
- [ ] The page is unchanged below 1024px.
- [ ] Optional: the grid reads `--wide-mode-card-min` with a fallback and the two-column cap.
- [ ] Your `SettingsPage` id is stable.
