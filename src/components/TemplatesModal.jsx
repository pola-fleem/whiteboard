import { useEffect, useMemo } from 'react'
import { TEMPLATES, toSvg } from '../lib/templates'

export default function TemplatesModal({ onUse, onClose }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [onClose])
  const previews = useMemo(() => TEMPLATES.map((t) => toSvg(t.objs)), [])
  return (
    <div role="dialog" aria-modal="true" aria-label="Templates" className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-3" onClick={onClose}>
      <div className="flex max-h-full w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-panel shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold">Templates</h2>
          <button className="btn grid size-9 place-items-center !p-0" aria-label="Close" autoFocus onClick={onClose}>✕</button>
        </header>
        <div className="overflow-y-auto p-5">
          <p className="mb-4 text-sm text-dim">Start from a ready-made layout. Everything is editable — double-click to type, drag to move.</p>
          <div className="grid grid-cols-2 gap-3">
            {TEMPLATES.map((t, i) => (
              <article key={t.id} className="flex flex-col rounded-xl border border-line p-3">
                <div className="mb-2 grid h-28 place-items-center overflow-hidden rounded-lg bg-white p-1.5 [&>svg]:max-h-full [&>svg]:w-full"
                  dangerouslySetInnerHTML={{ __html: previews[i] }} />
                <h3 className="font-semibold leading-tight">{t.title}</h3>
                <p className="mb-3 mt-1 line-clamp-2 text-xs text-dim">{t.desc}</p>
                <button className="btn btn-primary mt-auto w-full" onClick={() => { onUse(t.objs); onClose() }}>Use template</button>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
