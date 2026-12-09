import { useEffect, useRef, useState } from 'react'

const Item = ({ onClick, children }) => (
  <button role="menuitem" onClick={onClick}
    className="w-full cursor-pointer px-3 py-2 text-left transition-colors duration-100 hover:bg-bg">{children}</button>
)

export default function MenuButton({ name, nameError, onName, onNameBlur, onHome, onSave, onExport, onFile, onOpenFile, onTemplates }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  useEffect(() => {
    if (!open) return
    const away = (e) => !box.current?.contains(e.target) && setOpen(false)
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc) }
  }, [open])
  const run = (f) => () => { setOpen(false); f() }

  return (
    <div className="absolute left-3 top-3 z-20 flex items-start gap-2">
      <div ref={box} className="relative">
        <button className="btn grid size-10 place-items-center !p-0 shadow-lg" aria-label="Menu" aria-haspopup="menu" aria-expanded={open}
          onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        {open && (
          <div role="menu" className="absolute left-0 top-full mt-1.5 w-64 overflow-hidden rounded-xl border border-line bg-panel py-1 shadow-lg">
            <div className="px-3 pb-2 pt-1.5">
              <input aria-label="Page name" aria-invalid={!!nameError} placeholder="Page name" value={name} onChange={(e) => onName(e.target.value)} onBlur={onNameBlur}
                className={`w-full select-text rounded-lg border bg-bg px-2.5 py-1.5 ${nameError ? 'border-red-500' : 'border-line'}`} />
              {nameError && <p role="alert" className="mt-1 text-xs text-red-500">{nameError}</p>}
            </div>
            <Item onClick={run(onTemplates)}>Templates</Item>
            <Item onClick={run(onSave)}>Save</Item>
            <Item onClick={run(onFile)}>Save to file (.whiteboard)</Item>
            <Item onClick={run(onOpenFile)}>Open from file</Item>
            <hr className="my-1 border-line" />
            <Item onClick={run(() => onExport('png'))}>Export as image (PNG)</Item>
            <Item onClick={run(() => onExport('pdf'))}>Export as PDF</Item>
          </div>
        )}
      </div>
      <button className="btn grid size-10 place-items-center !p-0 shadow-lg" aria-label="All pages" title="All pages" onClick={onHome}>
        <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 11l8-7 8 7M6 10v9h12v-9M10 19v-5h4v5" />
        </svg>
      </button>
    </div>
  )
}
