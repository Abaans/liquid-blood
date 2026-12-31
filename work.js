let e, text = new TextEncoder
const stages = {}, stage = id => stages[id] ??= e.glass_new()
const lend = (b, f) => { const p = e.blood_alloc(b.length || 1, 16) >>> 0; new Uint8Array(e.memory.buffer, p, b.length).set(b); const r = f(p, b.length); e.blood_free(p, b.length || 1); return r }
const jobs = {
  read: m => lend(text.encode(m.text), (p, n) => e.glass_read(stage(m.id), p, n, m.size)),
  pool: m => e.glass_pool(stage(m.id), m.wide, m.high, m.size),
  tone: m => e.glass_tone(stage(m.id), m.kind, ...m.color),
  behind: m => { back = new Uint32Array(m.px.buffer); across = m.w; lend(m.px, (p, n) => e.glass_behind(stage(m.id), p, n, m.w, m.h)) },
  draw: m => {
    const s = stage(m.id), n = m.tiles.reduce((a, t) => a + t[2] * t[3] * 4, 0), out = new Uint8ClampedArray(n)
    m.beads?.forEach((b, i) => e.glass_put(s, i, b[0], b[1], 1))
    let at = 0
    for (const [x, y, w, h] of m.tiles) {
      const size = w * h * 4, p = e.blood_alloc(size, 16) >>> 0
      e.glass_view(s, x * m.unit, y * m.unit, m.unit); e.glass_pose(s, m.time, m.wide); e.glass_rows(s, p, size, w, 0)
      out.set(new Uint8Array(e.memory.buffer, p, size), at); e.blood_free(p, size); 
      if (m.beads) { const o = new Uint32Array(out.buffer, at, w * h); for (let j = 0, i = 0; j < h; j++) for (let k = (y + j) * across + x, l = k + w; k < l; k++, i++) if (near(o[i], back[k])) o[i] = 0 }
      at += size
    }
    postMessage({ id: m.id, turn: m.turn, tiles: m.tiles, out }, [out.buffer])
  },
}
const early = []
// What lies behind the glass. Where the glass changes nothing the picture stays clear, and the page itself shows.
let back, across
const near = (a, b) => Math.abs((a & 255) - (b & 255)) < 7 && Math.abs((a >> 8 & 255) - (b >> 8 & 255)) < 7 && Math.abs((a >> 16 & 255) - (b >> 16 & 255)) < 7
onmessage = async ({ data: m }) => {
  if (m.module) { e = (await WebAssembly.instantiate(m.module, {})).exports; e.__wasm_call_ctors?.(); early.forEach(x => jobs[x.op](x)); return }
  if (e) jobs[m.op](m); else early.push(m)
}
