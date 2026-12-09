import { useEffect, useRef, useState } from 'react'
import { createBoard } from '../lib/engine'
import { putPage, putImage, pruneImages, importPage, listPages, uniqueName } from '../lib/db'
import { toFile, download, readFile } from '../lib/file'
import Toolbar from '../components/Toolbar'
import StylePanel from '../components/StylePanel'
import MenuButton from '../components/MenuButton'
import BottomBar from '../components/BottomBar'
import EmbedLayer from '../components/EmbedLayer'
import ThemeButton from '../components/ThemeButton'
import TemplatesModal from '../components/TemplatesModal'
import { SHAPE_IDS } from '../lib/shapes'

export default function Board({ page, onBack, onOpen, theme, onTheme }) {
  const cv = useRef(null), ta = useRef(null), file = useRef(null), docFile = useRef(null), eng = useRef(null), toastTimer = useRef()
  const [tool, setTool] = useState('select')
  const [zoom, setZoom] = useState(100)
  const [style, setStyle] = useState(null)
  const [scene, setScene] = useState(null)
  const [name, setName] = useState(page.name)
  const [nameError, setNameError] = useState('')
  const [others, setOthers] = useState([]) // other pages' names, to refuse duplicates
  const [shape, setShape] = useState('rect')
  const [tpl, setTpl] = useState(false)
  const goodName = useRef(page.name)
  const [msg, setMsg] = useState('')
  const dark = theme === 'dark'

  const toast = (m) => { setMsg(m); clearTimeout(toastTimer.current); toastTimer.current = setTimeout(() => setMsg(''), 2600) }

  useEffect(() => {
    const e = createBoard(cv.current, ta.current, { zoom: setZoom, tool: setTool, save: putPage, img: putImage, style: setStyle, scene: setScene, toast })
    eng.current = e
    e.setDark(dark)
    e.load(page)
    return () => e.destroy()
  }, [page])
  useEffect(() => { eng.current?.setDark(dark) }, [dark])
  useEffect(() => { if (SHAPE_IDS.includes(tool)) setShape(tool) }, [tool])
  useEffect(() => { listPages().then((l) => setOthers(l.filter((p) => p.id !== page.id).map((p) => p.name))) }, [page.id])

  const E = () => eng.current
  const leave = async () => { await E().save(); await pruneImages(page.id, E().imageIds()) }
  const back = async () => { await leave(); onBack() }
  const toFileNow = () => download(`${(name || 'page').replace(/[\\/:*?"<>|]+/g, '').trim() || 'page'}.whiteboard`, toFile(E().snapshot()))
  const changeName = (v) => {
    setName(v)
    const t = v.trim()
    if (!t) return setNameError('A page needs a name.')
    if (others.some((n) => n.trim().toLowerCase() === t.toLowerCase())) return setNameError('A page with this name already exists.')
    setNameError(''); goodName.current = t; E().rename(t)
  }
  const nameBlur = () => { if (nameError) { setName(goodName.current); setNameError('') } }
  const fromFile = async (e) => {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    try { const p = await readFile(f); p.name = uniqueName(p.name, [...others, goodName.current]); await leave(); await importPage(p); onOpen(p) } catch (x) { toast(x.message) }
  }

  return (
    <div className="relative h-full overflow-hidden" style={{ background: dark ? '#121212' : '#fff' }}>
      <canvas ref={cv} className="absolute inset-0 h-full w-full touch-none" />
      <textarea ref={ta} hidden aria-label="Edit text"
        className="absolute m-0 resize-none select-text overflow-hidden rounded-sm border-0 bg-transparent outline outline-2 outline-acc"
        spellCheck={false} data-gramm="false" data-gramm_editor="false" data-enable-grammarly="false" />
      <EmbedLayer scene={scene} onUrl={(id, u) => E().setUrl(id, u)} />

      <MenuButton name={name} nameError={nameError} onName={changeName} onNameBlur={nameBlur} onHome={back} onTemplates={() => setTpl(true)}
        onSave={async () => { await E().save(); toast('Saved') }} onExport={(k) => E().exp(k)}
        onFile={toFileNow} onOpenFile={() => docFile.current.click()} />
      <ThemeButton theme={theme} onTheme={onTheme} className="absolute right-3 top-3 z-20" />
      <Toolbar tool={tool} shape={shape} onTool={(t) => { setTool(t); E().setTool(t) }} onImage={() => file.current.click()} onTemplates={() => setTpl(true)} />
      <StylePanel s={style} dark={dark} onStyle={(p) => E().setStyle(p)} onLayer={(d) => E().layer(d)}
        onDup={() => E().dup()} onDel={() => E().del()} onGroup={() => E().group()} onUngroup={() => E().ungroup()} />
      <BottomBar zoom={zoom} onZoom={(f) => E().zoomBy(f)} onFit={() => E().fit()} onUndo={() => E().undo()} onRedo={() => E().redo()} />

      <input ref={file} type="file" accept="image/*" multiple hidden
        onChange={(e) => { E().addFiles([...e.target.files]); e.target.value = '' }} />
      {tpl && <TemplatesModal onClose={() => setTpl(false)} onUse={(objs) => E().insertObjs(objs)} />}
      <input ref={docFile} type="file" accept=".whiteboard,.json,application/json" hidden onChange={fromFile} />
      {msg && <div role="status" className="fixed bottom-16 left-1/2 z-30 -translate-x-1/2 rounded-lg bg-ink px-3.5 py-2 text-bg">{msg}</div>}
    </div>
  )
}
