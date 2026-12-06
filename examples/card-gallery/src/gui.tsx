/**
 * A settings page that supports Wide Mode, in three steps:
 *
 *   1. `data-wide-mode` on the page's root says "my layout copes with width".
 *   2. The cards sit in a CSS grid that adds columns as the page grows; the page sets no `max-width` of its own.
 *   3. The grid reads `--wide-mode-card-min`, the card size the owner chose, and falls back to its own size when Wide Mode
 *      is absent, so the page looks the same as before without it.
 *
 * Nothing here imports or calls Wide Mode.
 */
import { For } from "solid-js"
import { Plugin, SettingsPage, Style } from "@opencode/plugin/gui"

const ITEMS = [
  ["Search", "Find a symbol or a file in the project"],
  ["Review", "Read a diff and leave notes on a change"],
  ["Refactor", "Rename and move code with the callers kept in step"],
  ["Format", "Apply the project's style to the files you touched"],
  ["Test", "Run the checks that cover the change you made"],
  ["Document", "Write the page that explains what changed"],
  ["Profile", "Find where the time goes in a slow path"],
  ["Release", "Prepare the notes and the version for a release"],
  ["Archive", "Put finished work away and keep what you need"],
  ["Sync", "Bring a branch up to date with its parent"],
  ["Inspect", "Look at a value the program holds at a stop"],
  ["Explain", "Summarise what a piece of code does and why"],
] as const

// `--card-min` is the grid's own minimum card width. Inside Wide Mode it becomes the owner's card size, capped so that two
// columns still fit; outside it, the plain 250px.
const css = `
.cg-grid {
  --cg-gap: 12px;
  --cg-min: 250px;
  display: grid;
  gap: var(--cg-gap);
  grid-template-columns: repeat(auto-fill, minmax(min(100%, min(var(--wide-mode-card-min, var(--cg-min)), max(var(--cg-min), calc((100% - var(--cg-gap)) / 2)))), 1fr));
}
.cg-card { display: flex; flex-direction: column; gap: 4px; padding: 14px 16px; min-width: 0; border-radius: 10px; background: var(--v2-background-bg-surface, rgba(128, 128, 128, 0.1)); }
.cg-card strong { font-weight: 600; }
.cg-card span { color: var(--v2-text-text-muted, #8f8f8f); font-size: 13px; line-height: 1.45; }
`

export default Plugin.define({
  setup(ctx) {
    ctx.add(Style, () => css)
    ctx.add(SettingsPage, (): SettingsPage => ({
      id: "card-gallery",
      title: "Card gallery",
      icon: "outline-expand",
      entries: [{ id: "cards", title: "Cards", keywords: "cards grid example wide" }],
      render: () => (
        <ctx.ui.SettingsLayout title="Card gallery" description="Cards that use the room the page has.">
          {/* Step 1: the opt-in. Everything inside may be wider than the app's own 728px column. */}
          <div data-wide-mode>
            <ctx.ui.SettingsSection title="Cards">
              {/* Step 2 and 3: a grid that adds columns, sized by the owner's card size. */}
              <div class="cg-grid" role="list">
                <For each={ITEMS}>
                  {([title, text]) => (
                    <div class="cg-card" role="listitem">
                      <strong>{title}</strong>
                      <span>{text}</span>
                    </div>
                  )}
                </For>
              </div>
            </ctx.ui.SettingsSection>
          </div>
        </ctx.ui.SettingsLayout>
      ),
    }))
  },
})
