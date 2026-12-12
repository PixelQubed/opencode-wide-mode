# Layout contract for plugin pages

This is the reference. For a guide with screenshots and recipes, see [plugin-developers.md](plugin-developers.md).

By default, a plugin page opts in to widening. A page without the attribute keeps Desktop’s own 728 px
column unless the user selects **All plugin pages** or sets a [per-plugin rule](#choosing-a-plugin-by-identity).
The same rules apply to every plugin.

## Opting in

Put the attribute `data-wide-mode` on any element inside your page's render output:

```tsx
render: () => (
  <ctx.ui.SettingsLayout title={ctx.t("title")}>
    <div data-wide-mode>…</div>
  </ctx.ui.SettingsLayout>
)
```

No dependency is needed. Without Wide Mode the attribute does nothing.

When the attribute is present and Wide Mode is on for plugin pages, the page's settings column grows according to the Wide Mode settings, and the page is centred with the sidebar. The content then has more room than 728px and must cope with it:

- Use CSS grid with `repeat(auto-fill, minmax(<min>, 1fr))` for card grids so that columns are added, not stretched.
- Do not set your own `max-width` on the page root. Cap blocks of running text, not the page.
- Keep tables and code scrollable inside their own block (`overflow: auto`).
- Everything keeps working at the app's own width; below 1024px the app fits the settings page to the window itself and Wide Mode adds nothing.

## Card size: `--wide-mode-card-min`

On the content column of a plugin page that Wide Mode widens, Wide Mode sets `--wide-mode-card-min` to the owner's card size (default `380px`, 200 to 600px). A plugin whose page shows items as a grid of cards may read it:

```css
.cards {
  display: grid;
  gap: 12px;
  /* Never so large that two columns stop fitting; 250px is your own minimum without Wide Mode. */
  grid-template-columns: repeat(auto-fill, minmax(min(100%, min(var(--wide-mode-card-min, 250px), max(250px, calc((100% - 12px) / 2)))), 1fr));
}
```

Without Wide Mode the property is unset and the fallback applies. It is set only on widened plugin pages, never on the app's own pages. If you work out the column count in code, read the property with `getComputedStyle(grid).getPropertyValue("--wide-mode-card-min")` and apply the same cap.

## What Wide Mode changes on a page that opts in

Only the two host elements that carry the width: `.settings-screen > .settings` gets `padding-inline` and `justify-content: center`, and `.settings-screen > .settings > .settings-content` gets `max-width`. Both rules are inside `@media (width >= 1024px)` and match only through `:has()` on the page's own tab panel (`[id$="-content-<your SettingsPage id>"]`) or on `[data-wide-mode]`.

Adaptive, Fixed maximum and Unrestricted keep the app’s own minimum width (728 px or the space left beside the sidebar, whichever is smaller). Percentage allows a narrower column. At window widths of 1024 px and above, the settings and plugin content column keeps at least 320 px. The frame reduces the requested side margins if necessary to fit the sidebar and that minimum.

## Choosing a plugin by identity

Settings › Wide Mode › Plugin pages › Per-plugin widths takes a `SettingsPage` id and gives that page its own width rule, or switches it off, whether or not it opted in. A page listed there is left out of the group rules (opted-in pages, or all plugin pages), so switched off or set to native it keeps the app's own column even when it carries `data-wide-mode`. The id is the one in the page's tab (`/settings?tab=<id>`). "All plugin pages" in the same section widens every plugin page that is not one of the app's own, for the owner who prefers that.

## Compatibility rules for other stylesheets

Wide Mode contributes one stylesheet through the host's `Style` registry, with plain rules on the host's `data-component` and `data-slot` attributes and on the host's `--container-session` width token. It does not touch `zoom`, `transform: scale`, font sizes, viewport meta or the elements' inline styles, and adds no attribute to the host page. A stylesheet from another plugin that sets the same properties on the same elements competes by ordinary cascade order; Wide Mode prefixes its rules with `:root` where it needs to win over the app's utilities and no more.
