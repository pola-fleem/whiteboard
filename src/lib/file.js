import { uid } from './db'
import { SHAPE_IDS } from './shapes'

const TYPES = new Set(['pen', 'hl', 'line', 'arrow', 'text', 'note', 'img', 'embed', ...SHAPE_IDS])
const ONE = { ls: ['solid', 'dash', 'dot'], edge: ['sharp', 'round'], ff: ['sans', 'serif', 'mono', 'hand'], al: ['', 'left', 'center', 'right'], dir: ['auto', 'ltr', 'rtl'], a0: ['t', 'r', 'b', 'l'], a1: ['t', 'r', 'b', 'l'] }
const num = (v) => typeof v === 'number' && Number.isFinite(v)
const id = (v) => (typeof v === 'string' ? v.slice(0, 40) : undefined)

// A file can come from anyone, so rebuild every object from known, checked fields only.
function clean(o, imgs) {
  if (!o || typeof o !== 'object' || !TYPES.has(o.t)) return null
  const r = { id: id(o.id) || uid(), t: o.t }
  for (const k of ['x', 'y', 'w', 'h', 'k', 's', 'o', 'r']) if (num(o[k])) r[k] = o[k]
  for (const k of Object.keys(ONE)) if (ONE[k].includes(o[k])) r[k] = o[k]
  for (const k of ['c', 'bg', 'tc']) if (typeof o[k] === 'string' && /^#[0-9a-f]{3,8}$/i.test(o[k])) r[k] = o[k]
  for (const k of ['g', 'b0', 'b1']) if (id(o[k])) r[k] = id(o[k])
  if (typeof o.v === 'string') r.v = o.v.slice(0, 20000)
  if (o.t === 'text' || o.t === 'note' || SHAPE_IDS.includes(o.t)) { r.b = o.b === true; r.i = o.i === true }
  if (o.t === 'arrow') r.cu = o.cu === true
  if (o.t === 'embed') r.u = typeof o.u === 'string' && /^https?:\/\//i.test(o.u) ? o.u.slice(0, 2000) : ''
  if (o.t === 'img') { if (typeof o.i !== 'string' || !imgs[o.i]) return null; r.i = o.i }
  if (['pen', 'hl', 'line', 'arrow'].includes(o.t)) {
    if (!Array.isArray(o.p) || o.p.length < 1 || o.p.length > 50000 || !o.p.every((q) => Array.isArray(q) && num(q[0]) && num(q[1]))) return null
    r.p = o.p.map((q) => [q[0], q[1]])
  } else if (!['x', 'y', 'w', 'h'].every((k) => num(r[k]))) return null
  return r
}

export const toFile = (snap) => new Blob([JSON.stringify({ app: 'whiteboard', version: 1, ...snap })], { type: 'application/json' })

export function download(name, blob) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}

export async function readFile(file) {
  let d
  try { d = JSON.parse(await file.text()) } catch { throw new Error('That file isn’t a whiteboard file.') }
  if (d?.app !== 'whiteboard' || !Array.isArray(d.objs)) throw new Error('That file isn’t a whiteboard file.')
  const imgs = {}
  for (const [k, v] of Object.entries(d.imgs || {})) if (/^data:image\/(png|jpeg|gif|webp);base64,/.test(v)) imgs[k.slice(0, 40)] = v
  const objs = d.objs.map((o) => clean(o, imgs)).filter(Boolean)
  const used = new Set(objs.filter((o) => o.t === 'img').map((o) => o.i))
  const v = d.view
  return {
    id: uid(), name: String(d.name || 'Imported page').slice(0, 120), objs, updated: Date.now(), thumb: '',
    imgs: Object.fromEntries(Object.entries(imgs).filter(([k]) => used.has(k))),
    ...(v && num(v.x) && num(v.y) && num(v.z) ? { view: { x: v.x, y: v.y, z: v.z } } : {}),
  }
}
