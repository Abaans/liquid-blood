const calm = matchMedia("(prefers-reduced-motion:reduce)")
document.addEventListener("click", async ev => {
  const b = ev.target.closest("[data-copy]"); if (!b) return
  const say = b.querySelector("b")
  try { await navigator.clipboard.writeText(b.dataset.copy); say.textContent = "Copied" } catch { getSelection().selectAllChildren(b.querySelector("code") || b); say.textContent = "Selected" }
  clearTimeout(b.wait); b.wait = setTimeout(() => say.textContent = b.dataset.say || "Copy", 1800)
})

// The race. One second here is a thousandth of a second there.
const race = document.querySelector("#race"), LONG = 4410
const lanes = [...race.querySelectorAll("[data-ms]")].map(el => {
  const ms = +el.dataset.ms * 1000, track = el.querySelector(".track"), n = Math.floor(LONG / ms + .01), drops = []
  for (let i = 1; i <= n; i++) { const d = document.createElement("i"); d.style.left = Math.min(100, i * ms / LONG * 100) + "%"; track.append(d); drops.push(d) }
  return { ms, drops, ray: track.querySelector("u"), count: el.querySelector("output") }
})
const at = t => { for (const l of lanes) { l.ray.style.transform = `scaleX(${t / LONG})`; const n = l.drops.filter((d, i) => { const on = t >= (i + 1) * l.ms - 1; d.classList.toggle("on", on); return on }).length; l.count.textContent = n } }
let turn = 0
const run = () => { const me = ++turn, from = performance.now(); if (calm.matches) return at(LONG); const go = now => { if (me != turn) return; const t = Math.min(LONG, Math.max(0, now - from)); at(t); if (t < LONG) requestAnimationFrame(go) }; requestAnimationFrame(go) }
at(0); race.querySelector("#again").addEventListener("click", run)
new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { o.disconnect(); run() } }, { threshold: .55 }).observe(race.querySelector(".lanes"))

// The film loads when somebody asks for it.
const film = document.querySelector("#film video"), start = document.querySelector("#film button")
start.addEventListener("click", () => { film.src = film.dataset.src; film.controls = true; start.hidden = true; film.play().catch(() => {}); film.focus() })
document.querySelectorAll("a[href='#film']").forEach(a => a.addEventListener("click", () => setTimeout(() => start.hidden || start.focus({ preventScroll: true }), 50)))
