// Evaluated inside the Desktop window by tools/qa.mjs: widths of the regions Wide Mode reaches, in CSS pixels, for whatever
// screen is showing. Missing regions are null. Usage: node tools/qa.mjs eval "$(cat tools/measure.js)"
(() => {
  const w = (selector) => {
    const element = document.querySelector(selector)
    return element ? Math.round(element.getBoundingClientRect().width) : null
  }
  const paragraph = [...document.querySelectorAll("[data-slot=session-timeline-scroll] [data-component=markdown] p")].find((p) => p.textContent.length > 120)
  const sc = document.documentElement
  return JSON.stringify({
    window: innerWidth,
    zoomDevicePixelRatio: devicePixelRatio,
    timeline: w("[data-slot=session-timeline-scroll]"),
    composer: w("[data-component=session-composer-dock]"),
    prose: paragraph ? Math.round(paragraph.getBoundingClientRect().width) : null,
    code: w("[data-component=markdown-code]"),
    table: w("[data-component=markdown-table]"),
    userBubble: w("[data-component=user-message] [data-slot=user-message-body]"),
    settings: w(".settings-screen > .settings > .settings-content"),
    dialog: w("[data-component=dialog-v2] [data-slot=dialog-container]"),
    home: w("[data-slot=home-panel] .scroll-view__viewport > .grid"),
    horizontalScroll: sc.scrollWidth > sc.clientWidth,
    wideStyles: document.querySelectorAll("style[data-plugin=wide-mode]").length,
  })
})()
