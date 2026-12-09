export const ICONS = {
  select: '<path d="M5 3l14 7-6 2-2 6z"/>',
  hand: '<path d="M7 11V6a1.5 1.5 0 013 0v4M10 10V4.5a1.5 1.5 0 013 0V10M13 10V5.5a1.5 1.5 0 013 0V12M16 9.5a1.5 1.5 0 013 0V15a6 6 0 01-6 6h-1a6 6 0 01-4.5-2L5 15a1.5 1.5 0 012.2-2L9 14"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  hl: '<path d="M4 20h6M9 15l7-7 3 3-7 7zM15 9l-2-2"/>',
  eraser: '<path d="M5 16l8-9 6 5-6 7H8zM9 20h11"/>',
  rect: '<rect x="4" y="6" width="16" height="12"/>',
  ell: '<ellipse cx="12" cy="12" rx="8" ry="6"/>',
  tri: '<path d="M12 5l8 14H4z"/>',
  line: '<path d="M5 19L19 5"/>',
  arrow: '<path d="M5 19L19 5M10 5h9v9"/>',
  text: '<path d="M6 6h12M12 6v13M9 19h6"/>',
  note: '<path d="M5 5h14v10l-5 4H5zM14 19v-4h5"/>',
  image: '<rect x="4" y="5" width="16" height="14"/><path d="M4 16l5-5 4 4 3-3 4 4"/>',
  embed: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M6.5 7h.01M9.5 7h.01"/>',
  laser: '<path d="M4 20l7-7"/><path d="M15 3l1.5 4.5L21 9l-4.5 1.5L15 15l-1.5-4.5L9 9l4.5-1.5z"/>',
  templates: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
}
export const LABELS = {
  select: 'Select / move', hand: 'Pan (or hold Space)', pen: 'Pen', hl: 'Highlighter', eraser: 'Eraser',
  rect: 'Rectangle', ell: 'Circle / ellipse', tri: 'Triangle', line: 'Line', arrow: 'Arrow',
  text: 'Text', note: 'Sticky note', image: 'Add pictures', embed: 'Web embed (website, video, map)', laser: 'Laser pointer', templates: 'Templates',
}
export const INK = '#111827' // the default ink; shows as light on the dark canvas
export const COLORS = ['#111827', '#ffffff', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899']
export const WIDTHS = [2, 4, 8]
export const inkShown = (c, dark) => (c === INK && dark ? '#ededed' : c)

export const FONTS = [
  { id: 'sans', label: 'Sans', css: 'system-ui, sans-serif' },
  { id: 'serif', label: 'Serif', css: 'Georgia, serif' },
  { id: 'mono', label: 'Mono', css: 'ui-monospace, Menlo, monospace' },
  { id: 'hand', label: 'Handwriting', css: '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive' },
]
export const SIZES = [['S', 18], ['M', 24], ['L', 36], ['XL', 52]]
