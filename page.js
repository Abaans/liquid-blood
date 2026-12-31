document.addEventListener("click", async ev => {
  const b = ev.target.closest("[data-copy]"); if (!b) return
  const say = b.querySelector("b")
  try { await navigator.clipboard.writeText(b.dataset.copy); say.textContent = "Copied" } catch { getSelection().selectAllChildren(b.querySelector("code") || b); say.textContent = "Selected" }
  clearTimeout(b.wait); b.wait = setTimeout(() => say.textContent = b.dataset.say || "Copy", 1800)
})
