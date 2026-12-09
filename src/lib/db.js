// IndexedDB storage. Three stores keep the home page fast and saves small:
//   m = name/preview of every page (all the home page reads)
//   p = the page itself (drawings, no photos)
//   i = photos, one record each, keyed "pageId:imageId"
const meta = (p) => ({ id: p.id, name: p.name, updated: p.updated, thumb: p.thumb })
const range = (id) => IDBKeyRange.bound(id + ':', id + ':\uffff')

const open = new Promise((r) => {
  try {
    const q = indexedDB.open('whiteboard', 2)
    q.onupgradeneeded = (e) => {
      const d = q.result, t = q.transaction, old = e.oldVersion
      if (old < 1) d.createObjectStore('p', { keyPath: 'id' })
      const m = d.createObjectStore('m', { keyPath: 'id' }), im = d.createObjectStore('i')
      // Version 1 kept photos inside each page: move them out.
      if (old === 1) t.objectStore('p').openCursor().onsuccess = (ev) => {
        const c = ev.target.result
        if (!c) return
        const p = c.value
        for (const [k, v] of Object.entries(p.imgs || {})) im.put(v, p.id + ':' + k)
        m.put(meta(p)); delete p.imgs; c.update(p); c.continue()
      }
    }
    q.onsuccess = () => r(q.result)
    q.onerror = q.onblocked = () => r(null)
  } catch { r(null) }
})

async function run(names, mode, fn) {
  const d = await open
  if (!d) return
  return new Promise((res) => {
    const t = d.transaction(names, mode)
    const out = fn(...names.map((n) => t.objectStore(n)))
    t.oncomplete = () => res(out?.result)
    t.onerror = t.onabort = () => res()
  })
}

export const uid = () => Math.random().toString(36).slice(2, 9)
export const newPage = () => ({ id: uid(), name: 'Untitled page', objs: [], imgs: {}, updated: Date.now(), thumb: '' })

export const listPages = async () => ((await run(['m'], 'readonly', (m) => m.getAll())) || []).sort((a, b) => b.updated - a.updated)

export async function getPage(id) {
  const rec = await run(['p'], 'readonly', (p) => p.get(id))
  if (!rec) return null
  const keys = (await run(['i'], 'readonly', (i) => i.getAllKeys(range(id)))) || []
  const vals = (await run(['i'], 'readonly', (i) => i.getAll(range(id)))) || []
  const imgs = {}
  keys.forEach((k, n) => { imgs[k.slice(id.length + 1)] = vals[n] })
  return { ...rec, imgs }
}

// Saves the page without its photos; photos are written once, when they are added.
export const putPage = ({ imgs, ...rec }) =>
  run(['p', 'm'], 'readwrite', (p, m) => { p.put(rec); m.put(meta(rec)) })
export const putImage = (pageId, imgId, data) => run(['i'], 'readwrite', (i) => i.put(data, pageId + ':' + imgId))
export async function importPage(p) {
  await putPage(p)
  for (const [k, v] of Object.entries(p.imgs || {})) await putImage(p.id, k, v)
}
export const deletePage = (id) => run(['p', 'm', 'i'], 'readwrite', (p, m, i) => { p.delete(id); m.delete(id); i.delete(range(id)) })

// Drop photos that no object uses any more (called when you leave a page).
export async function pruneImages(id, keep) {
  const keys = (await run(['i'], 'readonly', (i) => i.getAllKeys(range(id)))) || []
  const drop = keys.filter((k) => !keep.has(k.slice(id.length + 1)))
  if (drop.length) await run(['i'], 'readwrite', (i) => { drop.forEach((k) => i.delete(k)) })
}

// "Untitled page" -> "Untitled page 2" when a page with that name (any capitals) already exists.
export function uniqueName(want, taken) {
  const used = new Set(taken.map((n) => n.trim().toLowerCase()))
  const base = want.trim() || 'Untitled page'
  let n = base, i = 2
  while (used.has(n.toLowerCase())) n = `${base} ${i++}`
  return n
}
