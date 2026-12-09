import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { SHAPES, SHAPE_IDS } from '../lib/shapes'

export const ShapeIcon = ({ d, className = 'size-6' }) => (
  <svg viewBox="-6 -6 112 112" className={`${className} fill-none stroke-current`} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round"><path d={d} /></svg>
)

// The toolbar's shapes button: shows the shape you last used; its arrow opens the library.
export default function ShapesMenu({ tool, shape, onPick }) {
  const [pos, setPos] = useState(null)
  const btn = useRef(null), box = useRef(null)
  useEffect(() => {
    if (!pos) return
    const away = (e) => !box.current?.contains(e.target) && !btn.current?.contains(e.target) && setPos(null)
    const esc = (e) => e.key === 'Escape' && setPos(null)
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc) }
  }, [pos])
  const toggle = () => {
    onPick(shape)
    if (pos) return setPos(null)
    const r = btn.current.getBoundingClientRect(), width = Math.min(336, innerWidth - 16)
    setPos({ left: Math.max(8, Math.min(r.left, innerWidth - width - 8)), top: r.bottom + 8, width })
  }
  const cur = SHAPES.find((s) => s.id === shape) || SHAPES[0]
  return (
    <>
      <button ref={btn} className="btn flex h-9 flex-none items-center gap-0.5 !px-1.5" title="Shapes" aria-label="Shapes"
        aria-pressed={SHAPE_IDS.includes(tool)} aria-haspopup="true" aria-expanded={!!pos} onClick={toggle}>
        <ShapeIcon d={cur.d} className="size-5" />
        <svg viewBox="0 0 24 24" className="size-3.5 fill-none stroke-current stroke-[2.5]" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {pos && createPortal(
        <div ref={box} role="menu" aria-label="Shapes library" style={{ left: pos.left, top: pos.top, width: pos.width }}
          className="fixed z-40 max-h-[60vh] overflow-y-auto rounded-xl border border-line bg-panel p-3 shadow-lg">
          <p className="mb-2 text-xs font-semibold tracking-wider text-dim">SHAPES LIBRARY</p>
          <div className="grid grid-cols-4 gap-2">
            {SHAPES.map((s) => (
              <button key={s.id} role="menuitem" className="btn flex flex-col items-center gap-1 !px-0.5 !py-2 text-[11px] leading-tight"
                aria-pressed={tool === s.id} onClick={() => { onPick(s.id); setPos(null) }}>
                <ShapeIcon d={s.d} />{s.label}
              </button>
            ))}
          </div>
        </div>, document.body)}
    </>
  )
}
