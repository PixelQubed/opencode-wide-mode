// Evaluated inside the Desktop window by tools/qa.mjs: where the regions Wide Mode reaches really sit, as left edge and
// width in CSS pixels, for whatever screen is showing. Used to check the settings page's preview against the real layout.
// Usage: node tools/qa.mjs eval "$(cat tools/geometry.js)"
(() => {
  const span = (element) => {
    if (!element) return null
    const r = element.getBoundingClientRect()
    return { left: Math.round(r.left), width: Math.round(r.width) }
  }
  const q = (selector) => document.querySelector(selector)
  // The element that carries the conversation column's width: the first one in the scroll area whose max-width is a length or
  // a calculation (the host's token), not "none" or a share of its parent.
  const column = (root) => {
    if (!root) return null
    for (const element of [root, ...root.querySelectorAll("*")]) {
      const mw = getComputedStyle(element).maxWidth
      if (mw !== "none" && !/^\d+(\.\d+)?%$/.test(mw) && element.getBoundingClientRect().width > 200) return element
    }
    return null
  }
  const dialog = q("[data-component=dialog-v2] [data-slot=dialog-container]")
  return JSON.stringify({
    window: innerWidth,
    scrollArea: span(q("[data-slot=session-timeline-scroll]")),
    timelineColumn: span(column(q("[data-slot=session-timeline-scroll]"))),
    composerColumn: span(column(q("[data-component=session-composer-dock]"))),
    settingsSidebar: span(q(".settings-screen > .settings > .settings-sidebar")),
    settingsContent: span(q(".settings-screen > .settings > .settings-content")),
    settingsFrame: span(q(".settings-screen > .settings")),
    dialog: span(dialog),
    home: span(q("[data-slot=home-panel] .scroll-view__viewport > .grid")),
    homePanel: span(q("[data-slot=home-panel]")),
  })
})()
