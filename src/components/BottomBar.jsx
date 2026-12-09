const Arrow = ({ d, label, onClick }) => (
  <button className="btn grid size-9 place-items-center !p-0" aria-label={label} title={label} onClick={onClick}>
    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  </button>
)

export default function BottomBar({ zoom, onZoom, onFit, onUndo, onRedo }) {
  return (
    <div className="absolute bottom-3 left-3 z-10 flex gap-2">
      <div className="flex items-center gap-1 rounded-xl border border-line bg-panel p-1 shadow-lg">
        <button className="btn size-9 !p-0" aria-label="Zoom out" onClick={() => onZoom(0.8)}>−</button>
        <button className="btn min-w-16" title="Fit to content" onClick={onFit}>{zoom}%</button>
        <button className="btn size-9 !p-0" aria-label="Zoom in" onClick={() => onZoom(1.25)}>+</button>
      </div>
      <div className="flex items-center gap-1 rounded-xl border border-line bg-panel p-1 shadow-lg">
        <Arrow label="Undo" onClick={onUndo} d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11" />
        <Arrow label="Redo" onClick={onRedo} d="M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 000 11H13" />
      </div>
    </div>
  )
}
