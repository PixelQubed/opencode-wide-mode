(() => {
  const out = []
  const label = (e) => {
    const parts = [e.tagName.toLowerCase()]
    if (e.dataset.component) parts.push(`[c=${e.dataset.component}]`)
    if (e.dataset.slot) parts.push(`[s=${e.dataset.slot}]`)
    if (e.id) parts.push(`#${e.id.slice(0, 30)}`)
    const cls = [...e.classList].filter((c) => !c.startsWith("--")).slice(0, 5).join(".")
    if (cls) parts.push("." + cls)
    return parts.join("")
  }
  for (const e of document.querySelectorAll("body *")) {
    const r = e.getBoundingClientRect()
    if (r.width < 200 || r.height < 8) continue
    const cs = getComputedStyle(e)
    if (cs.display === "none" || cs.visibility === "hidden") continue
    const mw = cs.maxWidth
    const p = e.parentElement?.getBoundingClientRect()
    const capped = mw !== "none" && parseFloat(mw) < (p?.width ?? 1e9) + 1
    const narrow = p && p.width - r.width > 120 && cs.position !== "absolute" && cs.position !== "fixed"
    if (capped || narrow) out.push({ el: label(e), w: Math.round(r.width), mw, pw: p ? Math.round(p.width) : null, x: Math.round(r.x) })
  }
  return JSON.stringify(out.slice(0, 80), null, 0)
})()
