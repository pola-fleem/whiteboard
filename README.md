# Whiteboard

An interactive whiteboard built with React, Vite, and Tailwind CSS. Create separate canvases for sketching, planning, and diagrams. Add shapes, text, sticky notes, images, and web embeds, then save your work locally or export it.

## Features

- Create, open, rename, and delete canvases from a page gallery.
- Pan and zoom around an open canvas with the hand tool and keyboard shortcuts.
- Select, move, resize, rotate, and marquee-select objects, including multiple objects.
- Draw with a pen, highlight content, erase objects, or use a temporary laser pointer.
- Use a shape library with rectangles, circles, diamonds, triangles, stars, polygons, arrows, callouts, clouds, and more.
- Draw straight or curved lines and arrows that can connect to shapes and follow them as they move.
- Add connected copies of shapes using the quick-add controls around an object.
- Create and edit text and sticky notes. Adjust colors, fonts, sizes, alignment, text direction, bold, and italic styles.
- Add multiple images from your device, paste images, or drag and drop them onto the canvas.
- Embed websites and supported video links in movable, resizable objects.
- Customize stroke and fill colors, line width, opacity, line style, and object layering.
- Group and ungroup objects, duplicate them, and copy or paste between canvases.
- Undo and redo up to 100 editing steps.
- Start with 14 templates, including planners, SWOT analysis, mind maps, priority matrices, task boards, and a Venn diagram.
- Automatically save canvases and images in browser storage using IndexedDB.
- Import and export projects as `.whiteboard` files.
- Export a canvas as PNG or PDF.
- Switch between dark and light themes. The interface adapts to smaller screens.

## Keyboard shortcuts

- `Ctrl/Cmd + Z`: Undo
- `Ctrl/Cmd + Y` or `Ctrl/Cmd + Shift + Z`: Redo
- `Ctrl/Cmd + C`: Copy
- `Ctrl/Cmd + X`: Cut
- `Ctrl/Cmd + V`: Paste
- `Ctrl/Cmd + D`: Duplicate
- `Ctrl/Cmd + G`: Group
- `Ctrl/Cmd + Shift + G`: Ungroup
- `Ctrl/Cmd + A`: Select all
- `R`: Rotate the selection by 45 degrees
- `Shift + R`: Rotate the selection by -45 degrees
- `Delete` or `Backspace`: Delete the selection
- `Space + drag`: Pan the canvas
- `Ctrl/Cmd + mouse wheel`: Zoom

## Layout
- `src/lib/engine.js`  canvas engine: drawing, selection, groups, connectors, undo/redo, images, export
- `src/lib/shapes.js`  the shapes library (one SVG path per shape: toolbar icon and canvas drawing)
- `src/lib/templates.js` ready-made layouts and their preview pictures
- `src/lib/db.js`      IndexedDB storage (m = page list, p = pages, i = photos); swap for your .NET API later
- `src/lib/file.js`    save/open `.whiteboard` files (everything read from a file is re-checked)
- `src/pages/`         Home (pages list) and Board (the editor)
- `src/components/`    Toolbar, StylePanel, MenuButton, BottomBar, EmbedLayer, ThemeButton


## Connectors
Draw an arrow or line near a shape and its end snaps to the closest side-middle point. Select a shape and click one of its + buttons to add a connected copy. Select a line or arrow to drag its ends onto other shapes. Panel > Arrow style switches Straight / Curved.
