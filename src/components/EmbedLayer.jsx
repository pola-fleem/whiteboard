// Websites can't be drawn on a canvas, so each embed is a real iframe laid over it and moved with pan/zoom.
// It ignores the mouse until you double-click it (then you can scroll or click inside); clicking the canvas goes back to editing.
export default function EmbedLayer({ scene, onUrl }) {
  if (!scene) return null
  const { vx, vy, z, embeds, active, selId } = scene
  const sel = embeds.find((e) => e.id === selId)
  const commit = (e) => onUrl(sel.id, e.target.value)
  const width = Math.min(420, Math.max(260, (sel?.w ?? 0) * z), window.innerWidth - 16)
  return (
    <>
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {embeds.filter((e) => e.u).map((e) => (
          <iframe key={e.id} src={e.u} title="Web embed" loading="lazy" referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-presentation"
            allow="fullscreen; encrypted-media; picture-in-picture"
            className="absolute left-0 top-0 rounded-xl border-0 bg-white"
            style={{
              width: e.w, height: e.h, transformOrigin: '0 0', pointerEvents: active === e.id ? 'auto' : 'none',
              transform: `translate(${vx}px,${vy}px) scale(${z}) translate(${e.x + e.w / 2}px,${e.y + e.h / 2}px) rotate(${e.r}rad) translate(${-e.w / 2}px,${-e.h / 2}px)`,
            }} />
        ))}
      </div>
      {sel && (
        <input key={sel.id + sel.u} defaultValue={sel.u} autoFocus={!sel.u} aria-label="Web address"
          placeholder="Type or paste your link here" onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
          style={{ left: Math.min(Math.max(8, vx + sel.x * z), window.innerWidth - width - 8), top: Math.max(8, vy + sel.y * z - 46), width }}
          className="absolute z-10 select-text rounded-xl border border-line bg-panel px-3.5 py-2.5 shadow-lg" />
      )}
    </>
  )
}
