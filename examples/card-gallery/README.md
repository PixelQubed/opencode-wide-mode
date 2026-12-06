# Card gallery: a page that supports Wide Mode

A small settings page that shows twelve cards in a grid. It is the example for [Supporting Wide Mode in your plugin](../../docs/plugin-developers.md).

- `src/gui.tsx`: the page. Step 1 is `data-wide-mode`, steps 2 and 3 are the grid in the stylesheet.
- It imports nothing from Wide Mode and looks the same without it.

Build and try it in an isolated profile:

```powershell
cd examples/card-gallery
npx vite build
```

Then add `file:///<path>/examples/card-gallery` to the `plugins` of that profile's configuration.
