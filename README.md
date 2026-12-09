# Whiteboard

React + Vite + Tailwind v4 + GSAP. Pages are stored in the browser (IndexedDB).

    npm install
    npm run dev

## Layout
- `src/lib/engine.js`  canvas engine: drawing, selection, groups, connectors, undo/redo, images, export
- `src/lib/shapes.js`  the shapes library (one SVG path per shape: toolbar icon and canvas drawing)
- `src/lib/templates.js` ready-made layouts and their preview pictures
- `src/lib/db.js`      IndexedDB storage (m = page list, p = pages, i = photos); swap for your .NET API later
- `src/lib/file.js`    save/open `.whiteboard` files (everything read from a file is re-checked)
- `src/pages/`         Home (pages list) and Board (the editor)
- `src/components/`    Toolbar, StylePanel, MenuButton, BottomBar, EmbedLayer, ThemeButton

## Shortcuts
Ctrl+Z / Ctrl+Y undo, redo · Ctrl+C / X / V copy, cut, paste (also between pages) · Ctrl+D duplicate ·
Ctrl+G group, Ctrl+Shift+G ungroup · R rotate 45° · Delete remove · Space + drag pan · Ctrl + wheel zoom

## Connectors
Draw an arrow or line near a shape and its end snaps to the closest side-middle point. Select a shape and click one of its + buttons to add a connected copy. Select a line or arrow to drag its ends onto other shapes. Panel > Arrow style switches Straight / Curved.
