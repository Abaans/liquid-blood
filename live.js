(async () => {
const root = document.documentElement, pick = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)]
const mark = new URL(document.currentScript.src).search, text = new TextEncoder, back = new TextDecoder
const calm = matchMedia("(prefers-reduced-motion:reduce)")
const module = await WebAssembly.compileStreaming(fetch("/glass.wasm" + mark)), e = (await WebAssembly.instantiate(module, {})).exports
e.__wasm_call_ctors?.()
const crew = Array.from({ length: Math.min(12, Math.max(2, (navigator.hardwareConcurrency || 4) - 2)) }, () => { const w = new Worker("/work.js" + mark); w.postMessage({ module }); return w })
const tell = m => crew.forEach(w => w.postMessage(m))
const lend = (b, f) => { const p = e.blood_alloc(b.length || 1, 16) >>> 0; new Uint8Array(e.memory.buffer, p, b.length).set(b); const r = f(p, b.length); e.blood_free(p, b.length || 1); return r }

// A picture on the page. It asks the crew for tiles and shows them once all are there.
const live = {}
let going = false
class Picture {
  constructor(id, canvas) { this.id = id; this.canvas = canvas; this.pen = canvas.getContext("2d", { willReadFrequently: true }); this.stage = e.glass_new(); this.sharp = Math.min(innerWidth > 900 ? 1.5 : 2, devicePixelRatio || 1); this.wait = 0; this.turn = 0; this.slow = 0; this.seen = false; live[id] = this
    new IntersectionObserver(x => { this.seen = x[0].isIntersecting; wake() }).observe(canvas) }
  ask(tiles, more) {
    const hands = crew.map(() => [])
    tiles.forEach((t, i) => hands[i % crew.length].push(t))
    this.turn++; this.began = performance.now(); this.got = []
    hands.forEach((h, i) => { if (h.length) { this.wait++; crew[i].postMessage({ op: "draw", id: this.id, turn: this.turn, tiles: h, unit: this.unit, wide: this.canvas.width, ...more }) } })
  }
  take(m) {
    if (m.turn != this.turn) return
    this.got.push(m)
    if (--this.wait) return
    this.before?.()
    for (const g of this.got) { let at = 0; for (const [x, y, w, h] of g.tiles) { this.pen.putImageData(new ImageData(g.out.subarray(at, at += w * h * 4), w, h), x, y) } }
    this.got = []; this.after?.()
    // A slower machine gets a softer picture, not a jerky one. The first second does not count: everything is still loading.
    const now = performance.now(), ms = now - this.began
    this.since ??= now
    if (now - this.since > 1200) this.slow = ms > 30 ? this.slow + 1 : Math.max(0, this.slow - .5)
    if (this.slow > 14 && this.sharp > .75) { this.slow = 0; this.sharp *= .8; this.fit(); return }
    // When a frame only just missed the screen, the next one starts at once.
    if (ms > 9 && going && this.seen) step(this, now)
  }
}
crew.forEach(w => w.onmessage = ({ data }) => live[data.id].take(data))

// The top of the page: the words are drawn into the picture behind the glass, so the glass can bend them.
const top = new Picture("top", pick("#pond")), hero = pick("#top"), words = document.createElement("canvas")
const TILE = 64
let mouse = null, old = new Set
const ink = () => {
  const pen = words.getContext("2d", { willReadFrequently: true }), box = hero.getBoundingClientRect(), k = top.canvas.width / box.width
  pen.fillStyle = getComputedStyle(document.body).backgroundColor; pen.fillRect(0, 0, words.width, words.height)
  pen.setTransform(k, 0, 0, k, -box.left * k, -box.top * k); pen.fontKerning = "none"
  for (const el of all("[data-ink]")) {
    const c = getComputedStyle(el); pen.fillStyle = c.getPropertyValue("--ink-of").trim(); pen.font = `${c.fontWeight} ${c.fontSize} Figtree`
    const up = pen.measureText("x").fontBoundingBoxAscent, down = pen.measureText("x").fontBoundingBoxDescent, r = document.createRange(), walk = document.createTreeWalker(el, 4)
    for (let n; n = walk.nextNode();) for (let i = 0; i < n.length; i++) { if (!n.data[i].trim()) continue; r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); pen.fillText(n.data[i], b.left, b.top + (b.height - up - down) / 2 + up) }
  }
  pen.setTransform(1, 0, 0, 1, 0, 0)
}
top.fit = () => {
  const w = hero.clientWidth, h = hero.clientHeight, c = top.canvas
  c.width = words.width = Math.round(w * top.sharp); c.height = words.height = Math.round(h * top.sharp)
  top.cell = Math.max(13, Math.min(26, w / 54)); top.unit = w / top.cell / c.width
  const wide = w / top.cell, high = h / top.cell, size = Math.max(c.width, c.height)
  if (top.w != w || top.h != h) { top.n = e.glass_pool(top.stage, wide, high, 64); top.w = w; top.h = h; if (calm.matches || top.old) for (let i = 0; i < 200; i++) e.glass_flow(top.stage, .05, 0, 0, 0); top.old = true }
  tell({ op: "pool", id: "top", wide, high, size })
  ink(); old = new Set
  tell({ op: "behind", id: "top", px: words.getContext("2d").getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height })
  top.wait = 0; top.turn++; top.still = false; wake()
}
top.draw = dt => {
  e.glass_flow(top.stage, dt, mouse ? mouse[0] / top.cell : 0, mouse ? mouse[1] / top.cell : 0, mouse ? 1 : 0)
  const beads = Array.from({ length: top.n }, (_, i) => [0, 1, 2].map(k => e.glass_bead(top.stage, i, k)))
  const { width, height } = top.canvas, now = new Set, tiles = []
  for (const [x, y, r] of beads) {
    const far = (r + 2) / top.unit, cx = x / top.unit, cy = y / top.unit
    for (let ty = Math.max(0, Math.floor((cy - far) / TILE)); ty * TILE < Math.min(height, cy + far); ty++) for (let tx = Math.max(0, Math.floor((cx - far) / TILE)); tx * TILE < Math.min(width, cx + far); tx++) {
      const nx = Math.max(tx * TILE, Math.min(cx, (tx + 1) * TILE)) - cx, ny = Math.max(ty * TILE, Math.min(cy, (ty + 1) * TILE)) - cy
      if (nx * nx + ny * ny < far * far) now.add(tx + ty * 4096)
    }
  }
  for (const t of now) { const x = t % 4096 * TILE, y = (t >> 12) * TILE; tiles.push([x, y, Math.min(TILE, width - x), Math.min(TILE, height - y)]) }
  const gone = [...old].filter(t => !now.has(t)); old = now
  top.before = () => gone.forEach(t => { const x = t % 4096 * TILE, y = (t >> 12) * TILE; top.pen.clearRect(x, y, TILE, TILE) })
  if (tiles.length) top.ask(tiles, { time: 0, beads })
}
const point = v => { const b = hero.getBoundingClientRect(), x = v.clientX - b.left, y = v.clientY - b.top; mouse = x >= 0 && y >= 0 && x <= b.width && y <= b.height ? [x, y] : null }
addEventListener("pointermove", point, { passive: true })
addEventListener("pointerdown", point, { passive: true })
document.addEventListener("pointerleave", () => mouse = null)
addEventListener("pointerup", v => v.pointerType == "mouse" || (mouse = null)); addEventListener("pointercancel", () => mouse = null)

// The scene you can write in.
const play = new Picture("play", pick("#play")), scene = pick("#scene"), verdict = pick("#verdict")
let began = 0
const read = () => {
  const n = lend(text.encode(scene.value), (p, l) => e.glass_read(play.stage, p, l, 64)) >>> 0
  if (n) { const p = e.blood_alloc(n, 16) >>> 0; e.glass_said(play.stage, p, n); verdict.textContent = back.decode(new Uint8Array(e.memory.buffer, p, n)); e.blood_free(p, n); verdict.className = "wrong"; return }
  verdict.className = ""; play.lasts = e.glass_lasts(play.stage); play.shape = e.glass_shape(play.stage)
  verdict.textContent = play.lasts ? `Reads fine. It moves for ${play.lasts.toFixed(1)} seconds.` : "Reads fine. It stands still."
  play.fit()
}
play.fit = () => {
  const box = play.canvas.parentElement.clientWidth, c = play.canvas, w = Math.max(16, Math.round(box * play.sharp)), h = Math.max(1, Math.round(w / play.shape))
  if (c.width != w || c.height != h) { c.width = w; c.height = h }
  tell({ op: "read", id: "play", text: scene.value, size: Math.max(w, h) })
  play.wide = 0; play.wait = 0; play.turn++; play.fresh = true; wake()
}
play.draw = () => {
  const { width: w, height: h } = play.canvas, still = !play.lasts || calm.matches
  if (still && !play.fresh) return
  play.fresh = false
  const t = still ? play.lasts : ((performance.now() - began) / 1000) % (play.lasts + 1.3), rows = Math.ceil(h / (crew.length * 3)), tiles = []
  play.unit = play.canvas.width ? play.units() / w : 1
  for (let y = 0; y < h; y += rows) tiles.push([0, y, w, Math.min(rows, h - y)])
  play.ask(tiles, { time: t })
}
play.units = () => { const m = scene.value.match(/^\s*canvas\s+([\d.]+)/m); return m ? +m[1] : 24 }
let typing
scene.addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(() => { began = performance.now(); read() }, 90) })
const press = (b, group) => all(group).forEach(x => x.setAttribute("aria-pressed", x == b))
all("[data-scene]").forEach(b => b.addEventListener("click", () => { press(b, "[data-scene]"); scene.value = pick("#scene-" + b.dataset.scene).content.textContent.trim() + "\n"; scene.scrollTop = 0; began = performance.now(); read() }))
all("[data-tone]").forEach(b => b.addEventListener("click", () => {
  press(b, "[data-tone]"); const kind = +b.dataset.tone, m = { op: "tone", kind, color: [1, .54, .12] }
  tell({ ...m, id: "play" }); tell({ ...m, id: "top" }); play.fresh = true; wake()
}))

const step = (p, t) => { const dt = Math.min(.05, (t - (p.last || t)) / 1000); p.last = t; p.draw(dt); p.still = true }
const frame = () => {
  let busy = false
  if (!document.hidden) for (const p of [top, play]) if (p.seen && !(p == top && calm.matches && p.still)) { busy = true; if (!p.wait) step(p, performance.now()) }
  going = busy; if (busy) requestAnimationFrame(frame)
}
const wake = () => { if (!going) { going = true; top.last = 0; requestAnimationFrame(frame) } }
document.addEventListener("visibilitychange", wake)
await document.fonts.load("700 80px Figtree"); await document.fonts.ready
top.fit(); began = performance.now(); read()
let size; addEventListener("resize", () => { clearTimeout(size); size = setTimeout(() => { if (top.w != hero.clientWidth || top.h != hero.clientHeight) top.fit(); play.fit() }, 120) })
})()
