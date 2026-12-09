import { Fragment } from 'react'
import { ICONS, LABELS } from '../lib/icons'
import ShapesMenu from './ShapesMenu'

const GROUPS = [['select', 'hand'], ['pen', 'hl', 'eraser'], ['SHAPES', 'line', 'arrow'], ['text', 'note', 'image', 'embed'], ['laser', 'templates']]

export default function Toolbar({ tool, shape, onTool, onImage, onTemplates }) {
  const act = (id) => (id === 'image' ? onImage() : id === 'templates' ? onTemplates() : onTool(id))
  return (
    <nav aria-label="Tools" className="absolute left-1/2 top-3 z-10 flex max-w-[calc(100%-232px)] -translate-x-1/2 items-center gap-1
      overflow-x-auto rounded-xl border border-line bg-panel p-1 shadow-lg max-lg:inset-x-3 max-lg:top-16 max-lg:max-w-none max-lg:translate-x-0">
      {GROUPS.map((g, n) => (
        <Fragment key={n}>
          {n > 0 && <span className="mx-0.5 w-px flex-none self-stretch bg-line" />}
          {g.map((id) => id === 'SHAPES' ? <ShapesMenu key={id} tool={tool} shape={shape} onPick={onTool} /> : (
            <button key={id} className="btn grid size-9 flex-none place-items-center !p-0" title={LABELS[id]} aria-label={LABELS[id]}
              aria-pressed={tool === id} onClick={() => act(id)}>
              <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]"
                strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: ICONS[id] }} />
            </button>
          ))}
        </Fragment>
      ))}
    </nav>
  )
}
