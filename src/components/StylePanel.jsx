import { COLORS, WIDTHS, FONTS, SIZES, inkShown } from '../lib/icons'
import { SHAPE_IDS } from '../lib/shapes'

const Row = ({ label, children }) => (
  <div className="mb-3">
    <p className="mb-1.5 text-[13px] text-dim">{label}</p>
    <div className="flex flex-wrap items-center gap-1.5">{children}</div>
  </div>
)
const Sq = ({ on, label, onClick, children }) => (
  <button className="btn grid size-8 place-items-center !p-0" aria-label={label} title={label} aria-pressed={on} onClick={onClick}>{children}</button>
)
const Ico = ({ d, dash }) => (
  <svg viewBox="0 0 24 24" className="size-[18px] fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash}><path d={d} /></svg>
)
const Swatch = ({ color, shown, on, label, onClick, empty }) => (
  <button aria-label={label} title={label} onClick={onClick} style={{ background: empty ? 'transparent' : shown }}
    className={`relative size-6 flex-none cursor-pointer overflow-hidden rounded-md transition-transform duration-150 active:scale-90
      ${on ? 'ring-2 ring-acc ring-offset-1 ring-offset-panel' : 'ring-1 ring-line'}`}>
    {empty && <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-dim" />}
  </button>
)

// Shown while a drawing tool is active or something is selected; hidden otherwise.
export default function StylePanel({ s, dark, onStyle, onLayer, onDup, onDel, onGroup, onUngroup }) {
  if (!s?.show) return null
  const has = (...t) => s.kinds.some((k) => t.includes(k))
  const shape = s.kinds.some((k) => SHAPE_IDS.includes(k)), lineish = has('line', 'arrow')
  return (
    <aside aria-label="Properties" className="absolute left-3 top-16 z-10 max-h-[calc(100%-150px)] w-56 overflow-y-auto max-lg:top-[7.5rem] max-lg:max-h-[calc(100%-210px)] max-sm:inset-x-3 max-sm:bottom-20 max-sm:top-auto max-sm:max-h-[45%] max-sm:w-auto rounded-xl
      border border-line bg-panel p-3 shadow-lg">
      {(shape || has('pen', 'hl', 'line', 'arrow', 'text', 'note')) && (
        <Row label="Stroke">
          {COLORS.map((c) => <Swatch key={c} color={c} shown={inkShown(c, dark)} on={s.c === c} label={`Stroke ${c}`} onClick={() => onStyle({ c })} />)}
        </Row>
      )}
      {shape && (
        <Row label="Background">
          <Swatch empty on={!s.bg} label="No background" onClick={() => onStyle({ bg: '' })} />
          {COLORS.map((c) => <Swatch key={c} color={c} shown={inkShown(c, dark)} on={s.bg === c} label={`Background ${c}`} onClick={() => onStyle({ bg: c })} />)}
        </Row>
      )}
      {(shape || has('pen', 'hl', 'line', 'arrow')) && (
        <Row label="Stroke width">
          {WIDTHS.map((k) => (
            <Sq key={k} on={s.k === k} label={`Width ${k}`} onClick={() => onStyle({ k })}>
              <i className="block w-4 rounded-full bg-current" style={{ height: k / 1.5 + 1 }} />
            </Sq>
          ))}
        </Row>
      )}
      {(shape || lineish) && (
        <Row label="Stroke style">
          <Sq on={s.ls === 'solid'} label="Solid" onClick={() => onStyle({ ls: 'solid' })}><Ico d="M4 12h16" /></Sq>
          <Sq on={s.ls === 'dash'} label="Dashed" onClick={() => onStyle({ ls: 'dash' })}><Ico d="M4 12h16" dash="4 3" /></Sq>
          <Sq on={s.ls === 'dot'} label="Dotted" onClick={() => onStyle({ ls: 'dot' })}><Ico d="M4 12h16" dash="0.1 4" /></Sq>
        </Row>
      )}
      {has('arrow') && (
        <Row label="Arrow style">
          <button className="btn !px-2.5 !py-1" aria-pressed={!s.cu} onClick={() => onStyle({ cu: false })}>Straight</button>
          <button className="btn !px-2.5 !py-1" aria-pressed={!!s.cu} onClick={() => onStyle({ cu: true })}>Curved</button>
        </Row>
      )}
      {has('rect') && (
        <Row label="Edges">
          <Sq on={s.edge !== 'round'} label="Sharp" onClick={() => onStyle({ edge: 'sharp' })}><Ico d="M5 5h14v14H5z" /></Sq>
          <Sq on={s.edge === 'round'} label="Round" onClick={() => onStyle({ edge: 'round' })}><Ico d="M9 5h6a4 4 0 014 4v6a4 4 0 01-4 4H9a4 4 0 01-4-4V9a4 4 0 014-4z" /></Sq>
        </Row>
      )}
      {(has('text', 'note') || shape) && (
        <>
          <Row label="Font">
            {FONTS.map((f) => (
              <Sq key={f.id} on={(s.ff || 'sans') === f.id} label={f.label} onClick={() => onStyle({ ff: f.id })}>
                <span style={{ fontFamily: f.css }} className="text-[15px] leading-none">Aa</span>
              </Sq>
            ))}
          </Row>
          <Row label="Style">
            <Sq on={!!s.b} label="Bold" onClick={() => onStyle({ b: !s.b })}><b className="text-[15px]">B</b></Sq>
            <Sq on={!!s.i} label="Italic" onClick={() => onStyle({ i: !s.i })}><i className="font-serif text-[15px]">I</i></Sq>
          </Row>
          <Row label="Size">
            {SIZES.map(([l, px]) => <Sq key={l} on={s.s === px} label={`Size ${l}`} onClick={() => onStyle({ s: px })}><span className="text-xs">{l}</span></Sq>)}
          </Row>
          <Row label="Direction">
            {[['auto', 'Auto'], ['ltr', 'LTR'], ['rtl', 'RTL']].map(([d, l]) => (
              <button key={d} className="btn !px-2.5 !py-1" aria-pressed={(s.dir || 'auto') === d} onClick={() => onStyle({ dir: d })}>{l}</button>
            ))}
          </Row>
          <Row label="Align">
            <Sq on={(s.al || 'left') === 'left'} label="Align left" onClick={() => onStyle({ al: 'left' })}><Ico d="M4 6h16M4 10h10M4 14h16M4 18h10" /></Sq>
            <Sq on={s.al === 'center'} label="Align center" onClick={() => onStyle({ al: 'center' })}><Ico d="M4 6h16M7 10h10M4 14h16M7 18h10" /></Sq>
            <Sq on={s.al === 'right'} label="Align right" onClick={() => onStyle({ al: 'right' })}><Ico d="M4 6h16M10 10h10M4 14h16M10 18h10" /></Sq>
          </Row>
        </>
      )}
      <div className="mb-3">
        <p className="mb-1.5 text-[13px] text-dim">Opacity</p>
        <input type="range" min="0" max="100" value={s.op} aria-label="Opacity" className="w-full accent-[var(--acc)]"
          onChange={(e) => onStyle({ o: +e.target.value })} />
        <div className="flex justify-between text-xs text-dim"><span>0</span><span>100</span></div>
      </div>
      {s.n > 0 && (
        <>
          <Row label="Layers">
            <Sq label="Send to back" onClick={() => onLayer('back')}><Ico d="M12 4v12M7 11l5 5 5-5M5 20h14" /></Sq>
            <Sq label="Send backward" onClick={() => onLayer('bwd')}><Ico d="M12 5v14M7 14l5 5 5-5" /></Sq>
            <Sq label="Bring forward" onClick={() => onLayer('fwd')}><Ico d="M12 19V5M7 10l5-5 5 5" /></Sq>
            <Sq label="Bring to front" onClick={() => onLayer('front')}><Ico d="M12 20V8M7 13l5-5 5 5M5 4h14" /></Sq>
          </Row>
          <Row label="Actions">
            {s.n > 1 && <button className="btn" onClick={onGroup}>Group</button>}
            {s.grouped && <button className="btn" onClick={onUngroup}>Ungroup</button>}
            <button className="btn" onClick={onDup}>Duplicate</button>
            <button className="btn" onClick={onDel}>Delete</button>
          </Row>
        </>
      )}
    </aside>
  )
}
