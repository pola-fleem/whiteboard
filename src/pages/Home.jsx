import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { listPages, getPage, putPage, deletePage, importPage, newPage, uniqueName } from '../lib/db'
import { readFile } from '../lib/file'
import ThemeButton from '../components/ThemeButton'

gsap.registerPlugin(useGSAP)

export default function Home({ onOpen, theme, onTheme }) {
  const [pages, setPages] = useState(null)
  const [armed, setArmed] = useState(null) // page id waiting for a second "Delete" click
  const root = useRef(null)

  const [err, setErr] = useState('')
  const load = async () => setPages(await listPages())
  useEffect(() => { load() }, [])

  // One entrance, on first load only.
  useGSAP(() => {
    if (!pages?.length) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.card', { y: 12, opacity: 0, duration: 0.4, stagger: 0.05, ease: 'power3.out' })
    })
    return () => mm.revert()
  }, { scope: root, dependencies: [pages === null] })

  const taken = () => (pages || []).map((p) => p.name)
  const create = async () => { const p = { ...newPage(), name: uniqueName('Untitled page', taken()) }; await putPage(p); onOpen(p) }
  const openPage = async (id) => { const p = await getPage(id); if (p) onOpen(p) }
  const openFile = async (e) => {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    try { const p = await readFile(f); p.name = uniqueName(p.name, taken()); await importPage(p); onOpen(p) } catch (x) { setErr(x.message) }
  }
  const remove = async (e, p) => {
    e.stopPropagation()
    if (armed !== p.id) { setArmed(p.id); setTimeout(() => setArmed((a) => (a === p.id ? null : a)), 3000); return }
    await deletePage(p.id); setArmed(null); load()
  }

  return (
    <div ref={root} className="mx-auto max-w-[1100px] px-5 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Your pages</h1>
        <div className="flex gap-2">
          <ThemeButton theme={theme} onTheme={onTheme} className="!size-9" />
          <label className="btn cursor-pointer">Open file<input type="file" accept=".whiteboard,.json,application/json" hidden onChange={openFile} /></label>
          <button className="btn btn-primary" onClick={create}>New page</button>
        </div>
      </header>

      {err && <p role="alert" className="mb-4 rounded-lg border border-line bg-panel p-3">{err}</p>}
      {pages && pages.length === 0 && <p className="text-dim">No pages yet. Create your first one.</p>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
        {pages?.map((p) => (
          <div key={p.id} role="button" tabIndex={0} onClick={() => openPage(p.id)}
            onKeyDown={(e) => e.key === 'Enter' && openPage(p.id)}
            className="card cursor-pointer overflow-hidden rounded-xl border border-line bg-panel
              transition-transform duration-150 ease-out-strong active:scale-[0.98]">
            <div className="grid h-[150px] place-items-center border-b border-line bg-bg text-dim">
              {p.thumb ? <img src={p.thumb} alt="" className="h-full w-full object-contain" /> : 'Empty'}
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-2.5">
              <div className="min-w-0">
                <b className="block max-w-[140px] truncate">{p.name || 'Untitled page'}</b>
                <small className="text-dim">{new Date(p.updated).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</small>
              </div>
              <button className="btn" onClick={(e) => remove(e, p)}>{armed === p.id ? 'Sure?' : 'Delete'}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
