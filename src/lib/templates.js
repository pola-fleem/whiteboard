// Ready-made layouts. Coordinates are plain world units; the engine fills in colours/sizes you don't set.
const P = { red: '#f87171', orange: '#fb923c', yellow: '#facc15', green: '#4ade80', blue: '#38bdf8', purple: '#a78bfa', pink: '#f472b6', gray: '#94a3b8' }
const box = (x, y, w, h, v = '', bg = '', m = {}) => ({ t: 'rect', x, y, w, h, v, bg, c: '#94a3b8', tc: '#111827', k: 1.5, ...m })
const note = (x, y, c, v = '') => ({ t: 'note', x, y, w: 160, h: 160, c, s: 18, v })
const text = (x, y, v, s = 30, w = 520) => ({ t: 'text', x, y, w, h: s * 1.3 + 8, v, s, b: true })
const arrow = (b0, a0, b1, a1) => ({ t: 'arrow', p: [[0, 0], [0, 0]], b0, a0, b1, a1, k: 2 })
// A grid with a coloured header row and a label column.
function table(x, y, heads, rows, { cw = 130, ch = 56, lw = 120, cols = [] } = {}) {
  const o = []
  heads.forEach((h, i) => o.push(box(x + lw + i * cw, y, cw, 44, h, cols[i % cols.length] || P.blue, { b: true, s: 15 })))
  rows.forEach((r, j) => {
    o.push(box(x, y + 44 + j * ch, lw, ch, r, P.gray, { b: true, s: 15 }))
    heads.forEach((_, i) => o.push(box(x + lw + i * cw, y + 44 + j * ch, cw, ch, '', '', { s: 14 })))
  })
  return o
}
// A 2x2 board: each cell has a coloured header over an empty body.
function quad(x, y, titles, cols, cw = 320, ch = 240) {
  return titles.flatMap((t, i) => {
    const cx = x + (i % 2) * (cw + 16), cy = y + (i >> 1) * (ch + 16)
    return [box(cx, cy, cw, 44, t, cols[i], { b: true, s: 18 }), box(cx, cy + 44, cw, ch - 44, '', '', { c: cols[i], k: 2 })]
  })
}
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const dayCols = [P.red, P.orange, P.yellow, P.green, P.blue, P.purple, P.pink]
function mindMap() {
  const o = [{ id: 'c', t: 'ell', x: 360, y: 250, w: 200, h: 100, v: 'Main idea', bg: P.purple, s: 20, b: true }]
  const arms = [['r', 640, 120, P.blue], ['r', 640, 380, P.green], ['l', 80, 120, P.orange], ['l', 80, 380, P.pink]]
  arms.forEach(([side, x, y, col], i) => {
    o.push(box(x, y, 200, 60, 'Branch ' + (i + 1), col, { id: 'b' + i, b: true, s: 16 }))
    o.push(arrow('c', side, 'b' + i, side == 'r' ? 'l' : 'r'))
    ;[0, 1].forEach((k) => {
      const cx = side == 'r' ? x + 280 : x - 240, cy = y - 40 + k * 100
      o.push(box(cx, cy, 160, 44, 'Idea', '', { id: `k${i}${k}`, c: col, k: 2, s: 14 }))
      o.push(arrow('b' + i, side, `k${i}${k}`, side == 'r' ? 'l' : 'r'))
    })
  })
  return o
}
export const TEMPLATES = [
  { id: 'sticky', title: 'Sticky Notes Grid', desc: 'A colourful 3 × 4 grid of blank sticky notes.',
    objs: Array.from({ length: 12 }, (_, i) => note((i % 3) * 176, Math.floor(i / 3) * 176, [P.yellow, P.orange, P.blue, P.pink, P.green][i % 5])) },
  { id: 'daily', title: 'Daily Planner', desc: 'Top priorities, time blocks, to-dos and a reflection.',
    objs: [text(0, -50, 'Daily Planner'), ...['Priorities', 'Schedule', 'To-do', 'Reflect'].flatMap((t, i) => [box(i * 236, 0, 220, 44, t, [P.red, P.blue, P.green, P.purple][i], { b: true, s: 16 }), box(i * 236, 44, 220, 300, '', '', { c: '#94a3b8' })]),
      box(0, 360, 936, 80, 'Capture anything you don’t want to forget…', P.yellow, { s: 15 })] },
  { id: 'swot', title: 'SWOT Analysis', desc: 'Strengths, weaknesses, opportunities and threats.',
    objs: [text(0, -50, 'SWOT Analysis'), ...quad(0, 0, ['Strengths', 'Weaknesses', 'Opportunities', 'Threats'], [P.green, P.orange, P.blue, P.red])] },
  { id: 'mind', title: 'Mind Map Classic', desc: 'Four branches with two ideas each; arrows follow when you move boxes.', objs: mindMap() },
  { id: 'week', title: 'Weekly Schedule', desc: 'Mon–Sun planner with Morning / Afternoon / Evening.',
    objs: [text(0, -50, 'Weekly Schedule'), ...table(0, 0, days, ['Morning', 'Afternoon', 'Evening'], { cols: dayCols })] },
  { id: 'lshape', title: 'L-Shape Matrix Chart', desc: 'Two axes (for example value vs. effort) with a cross-hair.',
    objs: [text(0, -50, 'Matrix Chart'), { t: 'arrow', p: [[0, 440], [0, 0]], k: 3 }, { t: 'arrow', p: [[0, 440], [560, 440]], k: 3 },
      { t: 'line', p: [[280, 20], [280, 440]], ls: 'dash', k: 2 }, { t: 'line', p: [[0, 230], [560, 230]], ls: 'dash', k: 2 },
      text(200, 452, 'Effort →', 18, 160), text(-14, -22, 'Value ↑', 18, 120), note(60, 60, P.yellow), note(340, 260, P.blue)] },
  { id: 'habit', title: 'Habit Tracker', desc: 'Tick off six habits across the week.',
    objs: [text(0, -50, 'Habit Tracker'), ...table(0, 0, days, ['Habit 1', 'Habit 2', 'Habit 3', 'Habit 4', 'Habit 5', 'Habit 6'], { cols: dayCols, cw: 90, ch: 44 })] },
  { id: 'priority', title: 'Priority Matrix', desc: 'Urgent / important in four colour-coded boxes.',
    objs: [text(0, -50, 'Priority Matrix'), ...quad(0, 0, ['Urgent + Important', 'Important, not urgent', 'Urgent, not important', 'Neither'], [P.red, P.blue, P.yellow, P.gray], 300, 200)] },
  { id: 'eisen', title: 'Eisenhower Matrix', desc: 'Do first, schedule, delegate, eliminate.',
    objs: [text(0, -50, 'Eisenhower Matrix'), ...quad(0, 0, ['Do first', 'Schedule', 'Delegate', 'Eliminate'], [P.red, P.blue, P.yellow, P.green], 340, 260)] },
  { id: 'board', title: 'My Task Board', desc: 'To Do, In Progress, Review and Done columns.',
    objs: [text(0, -50, 'Task Board'), ...['To Do', 'In Progress', 'Review', 'Done'].flatMap((t, i) => [box(i * 236, 0, 220, 44, t, [P.gray, P.blue, P.yellow, P.green][i], { b: true, s: 16 }),
      ...[0, 1, 2, 3].map((j) => box(i * 236, 52 + j * 76, 220, 68, '', '', { s: 14 }))])] },
  { id: 'venn', title: '2-Circle Venn Diagram', desc: 'Two overlapping, colour-coded circles.',
    objs: [text(0, -50, 'Venn Diagram'), { t: 'ell', x: 0, y: 0, w: 300, h: 300, bg: P.green, v: 'A', s: 24, b: true }, { t: 'ell', x: 200, y: 0, w: 300, h: 300, bg: P.pink, v: 'B', s: 24, b: true }, text(215, 130, 'Both', 20, 70)] },
  { id: 'smart', title: 'SMART Goal Planner', desc: 'Turn a goal into a plan: Specific, Measurable, Achievable, Relevant, Time-bound.',
    objs: [text(0, -50, 'SMART Goal'), ...['Specific', 'Measurable', 'Achievable', 'Relevant', 'Time-bound'].flatMap((t, i) => [box(i * 186, 0, 170, 44, t, [P.red, P.yellow, P.green, P.blue, P.purple][i], { b: true, s: 15 }), box(i * 186, 44, 170, 200, '', '')])] },
  { id: 'reflect', title: 'Weekly Reflection', desc: 'Review wins, challenges and lessons from the week.',
    objs: [text(0, -50, 'Weekly Reflection'), ...table(0, 0, ['Wins', 'Challenges', 'Lessons', 'Next week'], ['Work', 'Health', 'Learning'], { cols: [P.yellow, P.red, P.blue, P.green], cw: 170, ch: 80 })] },
  { id: 'meal', title: 'Weekly Meal Planner', desc: 'Plan breakfast, lunch, dinner and snacks for each day.',
    objs: [text(0, -50, 'Weekly Meal Planner'), ...table(0, 0, days, ['Breakfast', 'Lunch', 'Dinner', 'Snacks'], { cols: dayCols, cw: 110, ch: 56 })] },
]

// A small SVG picture of a template (shapes, notes, text and arrows only).
const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]))
export function toSvg(objs) {
  const by = Object.fromEntries(objs.filter((o) => o.id).map((o) => [o.id, o]))
  const mid = (o) => [o.x + o.w / 2, o.y + o.h / 2]
  const pts = (o) => (o.p && !o.b0 ? o.p : o.p ? [mid(by[o.b0]), mid(by[o.b1])] : null)
  const X = [], Y = []
  objs.forEach((o) => { const q = o.p ? pts(o) : [[o.x, o.y], [o.x + o.w, o.y + o.h]]; q.forEach(([x, y]) => { X.push(x); Y.push(y) }) })
  const x0 = Math.min(...X) - 12, y0 = Math.min(...Y) - 12, w = Math.max(...X) - x0 + 12, h = Math.max(...Y) - y0 + 12
  const lines = objs.filter((o) => o.p).map((o) => { const [[a, b], [c, d]] = pts(o); return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#475569" stroke-width="${(o.k || 2) * 1.4}" ${o.ls == 'dash' ? 'stroke-dasharray="10 8"' : ''}/>` }).join('')
  const shapes = objs.filter((o) => !o.p && o.t != 'text').map((o) => {
    const fill = o.t == 'note' ? o.c : o.bg, a = o.t == 'note' ? .75 : .5, s = o.t == 'note' ? 'none' : (o.c || '#475569')
    const body = o.t == 'ell' ? `<ellipse cx="${o.x + o.w / 2}" cy="${o.y + o.h / 2}" rx="${o.w / 2}" ry="${o.h / 2}"` : `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}"`
    const lab = o.v ? `<text x="${o.x + o.w / 2}" y="${o.y + o.h / 2}" font-size="${(o.s || 14) * .9}" text-anchor="middle" dominant-baseline="middle" fill="#1e293b" ${o.b ? 'font-weight="700"' : ''}>${esc(o.v).slice(0, 24)}</text>` : ''
    return `${body} fill="${fill || 'none'}" fill-opacity="${a}" stroke="${s}" stroke-width="${(o.k || 1.5)}"/>${lab}`
  }).join('')
  const texts = objs.filter((o) => o.t == 'text').map((o) => `<text x="${o.x}" y="${o.y + o.s}" font-size="${o.s}" font-weight="700" fill="#1e293b">${esc(o.v)}</text>`).join('')
  return `<svg viewBox="${x0} ${y0} ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="system-ui,sans-serif">${lines}${shapes}${texts}</svg>`
}
