(async () => {
const root = document.documentElement, pick = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)]
const plain = () => root.className = ""
if (!root.className) return
const mark = new URL(document.currentScript.src).search, text = new TextEncoder, back = new TextDecoder
const calm = matchMedia("(prefers-reduced-motion:reduce)"), touch = matchMedia("(pointer:coarse)")
const card = document.createElement("canvas"), gl = card.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" })
if (!gl) return plain()
const get = f => fetch(f + mark).then(r => { if (!r.ok) throw f; return r })
let e, GLASS, LIGHT
try {
  const [m, a, b] = await Promise.all([get("/glass.wasm").then(r => r.arrayBuffer()), get("/glass.frag").then(r => r.text()), get("/light.frag").then(r => r.text())])
  e = (await WebAssembly.instantiate(m, {})).instance.exports; GLASS = a; LIGHT = b
} catch { return plain() }
e.__wasm_call_ctors?.()

// Memory the modules and the page share.
const hold = n => e.blood_alloc(n || 1, 16) >>> 0, drop = (p, n) => e.blood_free(p, n || 1)
const lend = (b, f) => { const p = hold(b.length); new Uint8Array(e.memory.buffer, p, b.length).set(b); const r = f(p, b.length); drop(p, b.length); return r }
const borrow = (n, f, Kind) => { const p = hold(n); const r = f(p, n), out = new Kind(e.memory.buffer.slice(p, p + n)); drop(p, n); return [out, r] }

// The graphics chip. One of it draws for every canvas on the page.
let glass, light, rows, dots, black
const program = src => {
  const p = gl.createProgram()
  for (const [kind, s] of [[gl.VERTEX_SHADER, "#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0,1);}"], [gl.FRAGMENT_SHADER, src]]) { const x = gl.createShader(kind); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x) }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p)
  gl.useProgram(p)
  const at = {}; for (const n of ["size", "bubble", "cover_a", "cover_b", "rows", "store", "plate_a", "plate_b"]) at[n] = gl.getUniformLocation(p, n)
  gl.uniform1i(at.store, 0); gl.uniform1i(at.rows, 1); gl.uniform1i(at.plate_a, 2); gl.uniform1i(at.plate_b, 3)
  return { p, at }
}
const sheet = (smooth, wrap = gl.CLAMP_TO_EDGE) => {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smooth ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, smooth ? gl.LINEAR : gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
  return t
}
const plates = {}
const plate = name => plates[name]?.t || black
const paint = (name, from) => {
  const x = plates[name] ??= {}; x.from = from; x.t ??= sheet(true); gl.bindTexture(gl.TEXTURE_2D, x.t)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, from); gl.generateMipmap(gl.TEXTURE_2D)
}
const want = name => { if (plates[name]) return; plates[name] = {}; const i = new Image; i.src = `/${name}.webp`; i.decode().then(() => { if (!plates[name].t) paint(name, i) }, () => {}) }
const build = () => {
  glass = program(GLASS); light = program(LIGHT); rows = sheet(); dots = sheet(); black = sheet(true)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); gl.generateMipmap(gl.TEXTURE_2D)
}
try { build() } catch (x) { console.warn("Liquid Blood:", x); return plain() }
const bind = (slot, t) => { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, t) }
const show = (s, using) => {
  const w = s.canvas.width, h = s.canvas.height
  if (card.width < w || card.height < h) { card.width = Math.max(card.width, w); card.height = Math.max(card.height, h) }
  gl.viewport(0, 0, w, h); gl.uniform2f(using.at.size, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3)
  s.pen.drawImage(card, 0, card.height - h, w, h, 0, 0, w, h)
}
// Sheets of glass over plates, or over nothing but the colours of the scene.
const draw_glass = (s, fields, long, panes, a, b, cover_a, cover_b, bubble) => {
  const w = s.canvas.width
  if (!s.store) { s.store = sheet(); const [f, _] = borrow(long * 4, fields, Uint8Array), high = Math.ceil(long / 2048), all = new Uint8Array(high * 8192); all.set(f); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 2048, high, 0, gl.RED, gl.FLOAT, new Float32Array(all.buffer)) }
  const [data, n] = borrow(256 * 64, (p, l) => panes(p, l, w), Uint32Array)
  gl.useProgram(glass.p)
  bind(1, rows); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32UI, 16, n + 1, 0, gl.RGBA_INTEGER, gl.UNSIGNED_INT, data.subarray(0, (n + 1) * 64))
  bind(2, a); bind(3, b); bind(0, s.store)
  gl.uniform4f(glass.at.cover_a, ...cover_a); gl.uniform4f(glass.at.cover_b, ...cover_b); gl.uniform4f(glass.at.bubble, ...bubble, 0)
  show(s, glass)
}
const NONE = [0, 0, 0, 0]

// One canvas on the page. A slower machine gets a softer picture, not a jerky one.
const stages = []
class Stage {
  constructor(canvas, budget, draw) {
    this.canvas = canvas; this.pen = canvas.getContext("2d", { alpha: false }); this.budget = budget; this.draw = draw; this.soft = 1; stages.push(this)
    new IntersectionObserver(x => { this.seen = x.at(-1).isIntersecting; this.last = 0; wake() }).observe(canvas); this.fit()
  }
  fit() {
    const w = this.w = this.canvas.clientWidth, h = this.h = this.canvas.clientHeight; if (!w || !h) return
    const k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(this.budget / (w * h))) * this.soft, a = Math.max(2, Math.round(w * k)), b = Math.max(2, Math.round(h * k))
    this.k = a / w; if (this.canvas.width != a || this.canvas.height != b) { this.canvas.width = a; this.canvas.height = b }
    this.fresh = true
  }
}
let mouse = null, held = false
const spot = s => { if (!mouse) return null; const b = s.canvas.getBoundingClientRect(), x = mouse[0] - b.left, y = mouse[1] - b.top; return x >= 0 && y >= 0 && x <= b.width && y <= b.height ? [x, y] : null }
const through = el => { const b = el.getBoundingClientRect(); return Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - el.firstElementChild.offsetHeight))) }
const soft = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

// Captions come word by word, as in the film.
const captions = el => {
  const list = [...el.querySelectorAll("[data-at]")].map(p => {
    const [a, b] = p.dataset.at.split(" ").map(Number), parts = p.textContent.split(" ")
    p.textContent = ""; return { p, a, b, words: parts.map((w, i) => { const s = document.createElement("span"); s.textContent = w; p.append(s, i < parts.length - 1 ? " " : ""); return s }) }
  })
  return at => { for (const c of list) {
    const span = c.b - c.a, out = 1 - soft(at, c.b - span * .16, c.b), on = at > c.a && at < c.b
    if (!on && c.off) continue; c.off = !on; c.p.style.visibility = on ? "visible" : "hidden"; c.p.style.setProperty("--o", soft(at, c.a, c.a + span * .2) * out)
    c.words.forEach((w, i) => { const v = soft(at, c.a + span * .3 * i / c.words.length, c.a + span * (.14 + .3 * i / c.words.length)) * out; w.style.opacity = v; w.style.filter = v > .98 ? "" : `blur(${(1 - v) * 6}px)` })
  } }
}

// The drop you hold.
const bend = pick("#bend"), hero = pick("#hero"), say = captions(bend), ball = e.drop_new(), read = i => e.drop_read(ball, i)
let grabbed = false
const angles = s => {
  const at = read(7), k = Math.min(1, Math.max(0, 1 - at / .09)) * s.told
  s.told = Math.min(1, Math.max(0, s.told + (read(6) && s.clock > 1.7 ? .04 : -.12)))
  if (k <= 0) return
  const { pen, h, w } = s, c = s.canvas, u = c.height / 2, x = (read(0) * u) + c.width / 2, y = (1 - read(1)) * u, nx = read(2), ny = -read(3), px = s.k
  pen.save(); pen.translate(x, y); pen.globalAlpha = k; pen.strokeStyle = pen.fillStyle = "#fff"; pen.lineWidth = 1.25 * px; pen.lineCap = "round"
  const far = Math.min(u * .36, 150 * px), a = Math.atan2(ny, nx)
  pen.setLineDash([2 * px, 7 * px]); pen.beginPath(); pen.moveTo(nx * far, ny * far); pen.lineTo(-nx * far * .75, -ny * far * .75); pen.stroke(); pen.setLineDash([])
  const r = far * .56, from = -Math.PI; pen.beginPath(); pen.arc(0, 0, r, from, a); pen.stroke()
  const size = Math.max(15, Math.min(26, w / 52)) * px; pen.font = `400 ${size}px Figtree`; pen.textBaseline = "middle"; pen.textAlign = "center"
  const mid = (from + a) / 2; pen.fillText(read(4).toFixed(1) + "°", Math.cos(mid) * (r + size * 1.7), Math.sin(mid) * (r + size * 1.25))
  pen.textAlign = "left"; pen.fillText(read(5).toFixed(1) + "°", -nx * far * .75 + size * .5, -ny * far * .75 + size * .2)
  pen.restore()
}
const first = new Stage(pick("#drop"), 1.5e6, (s, dt) => {
  const at = through(bend), m = spot(s), { w, h } = s, x = m ? (m[0] * 2 - w) / h : 0, y = m ? 1 - m[1] * 2 / h : 0
  s.clock = (s.clock || 0) + dt; s.told ??= 0
  e.drop_step(ball, dt, s.canvas.width, s.canvas.height, at, x, y, m ? (grabbed ? 2 : 1) : 0, calm.matches ? 1 : 0)
  const [data] = borrow(3200, (p, n) => e.drop_data(ball, p, n), Float32Array)
  gl.useProgram(light.p); bind(0, dots); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 200, 1, 0, gl.RGBA, gl.FLOAT, data)
  show(s, light); if (calm.matches) s.clock = 9; angles(s)
  const now = calm.matches ? at : read(7); say(now)
  hero.style.opacity = 1 - soft(now, .03, .1); hero.style.visibility = now > .1 ? "hidden" : ""; hero.style.transform = `translateY(${-now * 500}px)`
})

// Four things to point it at.
const any = pick("#any"), tell = captions(any), film = pick("#world"), labels = all("#labels p"), NAMES = ["letter", "room", "screen", "world"]
let frame_seen = -1, thing = 0, told = ""
// The clock on the screen says what yours says, the way yours says it.
const clock = () => {
  const now = new Date, half = Intl.DateTimeFormat(undefined, { hour: "numeric" }).resolvedOptions().hour12, h = half ? now.getHours() % 12 || 12 : now.getHours(), m = now.getMinutes()
  if (told == h + ":" + m) return
  told = h + ":" + m; thing = e.any_new(half && h < 10 ? h + 100 : h, m); pick("#labels .date").textContent = now.toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" })
}
clock()
const second = new Stage(pick("#over"), 2.2e6, (s, dt) => {
  const at = through(any), m = spot(s), { w, h } = s, u = 24 / h, wide = w * u
  if (s.fitted != wide) { s.fitted = wide; pick("#labels").style.setProperty("--f", Math.min(1, (wide - 1) / 17)) }
  e.any_step(thing, dt, wide, at, m ? m[0] * u : 0, m ? m[1] * u : 0, m ? 1 : 0, calm.matches ? 1 : 0)
  const v = i => e.any_read(thing, i), a = NAMES[v(0)], b = NAMES[v(1)]
  if ((a == "world" || b == "world") && !calm.matches) { if (film.paused) film.play().catch(() => {}); if (film.readyState > 1 && film.currentTime != frame_seen) { frame_seen = film.currentTime; paint("world", film) } } else if (!film.paused) film.pause()
  draw_glass(s, (p, n) => e.any_fields(thing, p, n), e.any_long(thing), (p, n, x) => e.any_panes(thing, p, n, x), plate(a), plate(b), [6, 7, 8, 9].map(v), [10, 11, 12, 13].map(v), [v(2), v(3), v(4)])
  tell(at); labels.forEach((p, i) => { const on = v(14 + i); if (on != p.on) { p.on = on; p.style.opacity = on * on; p.style.visibility = on > .02 ? "visible" : "hidden" } })
})
const near = (el, f) => new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { o.disconnect(); f() } }, { rootMargin: "120% 0px" }).observe(el)
new IntersectionObserver(x => { if (x.at(-1).isIntersecting) { const was = told; clock(); if (was != told && second.store) { gl.deleteTexture(second.store); second.store = null } } }).observe(any)
near(any, () => { ["letter", "room", "screen", "world"].forEach(want); film.preload = "auto"; film.load() })

// The scene you can write in, and our name.
const scene = pick("#scene"), verdict = pick("#verdict"), pad = e.glass_new(), sign = e.glass_new()
let began = 0, lasts = 0
const load = (g, words) => lend(text.encode(words), (p, l) => e.glass_read(g, p, l, 700)) >>> 0
const play = new Stage(pick("#play"), 1.2e6, s => {
  const still = !lasts || calm.matches
  if (still && !s.fresh) return
  s.fresh = false; e.glass_pose(pad, still ? lasts : ((performance.now() - began) / 1000) % (lasts + 1.3), s.canvas.width)
  draw_glass(s, (p, n) => e.glass_fields(pad, p, n), e.glass_long(pad), (p, n, x) => e.glass_panes(pad, p, n, x), black, black, NONE, NONE, [0, 0, 0])
})
const check = () => {
  const n = load(pad, scene.value)
  if (n) { const [said] = borrow(n, (p, l) => e.glass_said(pad, p, l), Uint8Array); verdict.textContent = back.decode(said); verdict.className = "wrong"; return }
  if (play.store) { gl.deleteTexture(play.store); play.store = null }
  lasts = e.glass_lasts(pad); play.canvas.style.aspectRatio = e.glass_shape(pad); play.fit(); verdict.className = ""
  verdict.textContent = `Reads fine. ${text.encode(scene.value).length.toLocaleString("en")} bytes, ${lasts ? `and it moves for ${lasts.toFixed(1)} seconds.` : "and it stands still."}`; wake()
}
let typing
scene.addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(() => { began = performance.now(); check() }, 90) })
const press = (b, group) => all(group).forEach(x => x.setAttribute("aria-pressed", x == b))
all("[data-scene]").forEach(b => b.addEventListener("click", () => { press(b, "[data-scene]"); scene.value = pick("#scene-" + b.dataset.scene).content.textContent.trim() + "\n"; scene.scrollTop = 0; began = performance.now(); check() }))
all("[data-tone]").forEach(b => b.addEventListener("click", () => { press(b, "[data-tone]"); e.glass_tone(pad, +b.dataset.tone, 1, .54, .12); play.fresh = true; wake() }))

load(sign, pick("#scene-sign").content.textContent)
const name = new Stage(pick("#name"), 1.4e6, (s, dt) => {
  // The ray follows the pointer up and down, and drifts when nobody is there.
  const m = spot(s), wide = 120.8, high = wide * s.h / s.w; s.time = (s.time || 0) + (calm.matches ? 0 : dt)
  const y = m ? m[1] / s.h : .5 + .16 * Math.sin(s.time * .7), x = m ? m[0] / s.w : .5 + .3 * Math.sin(s.time * .4), k = 1 - Math.exp(-dt * 7)
  s.y = (s.y ?? .5) + (y - (s.y ?? .5)) * k; s.x = (s.x ?? .5) + (x - (s.x ?? .5)) * k
  e.glass_pose(sign, 0, s.canvas.width)
  const sx = .8 / wide, sy = .8 / wide * 16 / 9
  draw_glass(s, (p, n) => e.glass_fields(sign, p, n), e.glass_long(sign), (p, n, w) => e.glass_panes(sign, p, n, w), plate("beam"), black, [sx, sy, .1 + (.5 - s.x) * .5 + .0, .5 - s.y * high * sy], NONE, [0, 0, 0])
})
near(name.canvas, () => want("beam"))

// The pointer.
const point = v => mouse = [v.clientX, v.clientY]
addEventListener("pointermove", point, { passive: true })
addEventListener("pointerdown", v => { point(v); if (v.target == first.canvas) grabbed = true; root.classList.toggle("held", grabbed) }, { passive: true })
const let_go = v => { grabbed = false; root.classList.remove("held"); if (v.pointerType != "mouse") mouse = null }
addEventListener("pointerup", let_go); addEventListener("pointercancel", let_go); document.addEventListener("pointerleave", () => mouse = null)

// Every frame.
let going = false
const frame = now => {
  let busy = false
  if (!document.hidden && !gl.isContextLost()) for (const s of stages) if (s.seen && s.w) {
    busy = true
    const gap = s.last ? now - s.last : 16; s.last = now
    s.draw(s, Math.min(.05, gap / 1000))
    s.slow = (s.slow || 0) * .94 + (gap > 21 ? .06 : 0); s.age = (s.age || 0) + 1
    if (s.age > 70 && s.slow > .45 && s.soft > .42) { s.soft *= .8; s.slow = 0; s.age = 20; s.fit() }
  }
  going = busy; if (busy) requestAnimationFrame(frame)
}
const wake = () => { if (!going) { going = true; requestAnimationFrame(frame) } }
document.addEventListener("visibilitychange", () => { stages.forEach(s => s.last = 0); wake() })
card.addEventListener("webglcontextlost", v => v.preventDefault())
card.addEventListener("webglcontextrestored", () => { build(); stages.forEach(s => { s.store = null; s.fresh = true }); for (const [n, x] of Object.entries(plates)) { x.t = null; if (x.from) paint(n, x.from) } wake() })
let size; new ResizeObserver(() => { clearTimeout(size); size = setTimeout(() => { stages.forEach(s => s.fit()); wake() }, 60) }).observe(root)
await document.fonts.ready
began = performance.now(); check(); root.classList.add("on"); wake()
})()
