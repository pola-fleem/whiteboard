// Every shape is one SVG path in a 100x100 box: the toolbar icon and the canvas drawing use the same data.
export const SHAPES = [
  { id: 'rect', label: 'Rectangle', d: 'M0 0H100V100H0Z' },
  { id: 'ell', label: 'Circle', d: 'M100 50A50 50 0 1 1 0 50A50 50 0 1 1 100 50Z' },
  { id: 'dia', label: 'Diamond', d: 'M50 0L100 50L50 100L0 50Z' },
  { id: 'tri', label: 'Triangle', d: 'M50 0L100 100H0Z' },
  { id: 'star', label: 'Star', d: 'M50 0L61 35H98L68 57L79 92L50 71L21 92L32 57L2 35H39Z' },
  { id: 'hex', label: 'Hexagon', d: 'M25 5H75L100 50L75 95H25L0 50Z' },
  { id: 'pent', label: 'Pentagon', d: 'M50 0L100 38L81 100H19L0 38Z' },
  { id: 'trap', label: 'Trapezoid', d: 'M25 10H75L100 90H0Z' },
  { id: 'oct', label: 'Octagon', d: 'M30 0H70L100 30V70L70 100H30L0 70V30Z' },
  { id: 'cube', label: '3D Cube', d: 'M0 25L25 0H100V75L75 100H0ZM0 25H75V100M75 25L100 0' },
  { id: 'para', label: 'Parallel', d: 'M25 0H100L75 100H0Z' },
  { id: 'cyl', label: 'Cylinder', d: 'M0 15C0 0 100 0 100 15V85C100 100 0 100 0 85ZM0 15C0 30 100 30 100 15' },
  { id: 'call', label: 'Callout', d: 'M10 0H90Q100 0 100 10V60Q100 70 90 70H45L20 100V70H10Q0 70 0 60V10Q0 0 10 0Z' },
  { id: 'cloud', label: 'Cloud', d: 'M25 80C5 80 -2 58 16 50C8 30 32 14 48 28C58 8 92 16 86 44C104 52 98 80 76 80Z' },
  { id: 'heart', label: 'Heart', d: 'M50 95C10 60 0 40 0 25C0 10 12 0 27 0C38 0 46 6 50 14C54 6 62 0 73 0C88 0 100 10 100 25C100 40 90 60 50 95Z' },
  { id: 'plus', label: 'Plus', d: 'M35 0H65V35H100V65H65V100H35V65H0V35H35Z' },
  { id: 'rarrow', label: 'Right Arrow', d: 'M0 30H60V0L100 50L60 100V70H0Z' },
  { id: 'larrow', label: 'Left Arrow', d: 'M100 30H40V0L0 50L40 100V70H100Z' },
  { id: 'uarrow', label: 'Up Arrow', d: 'M30 100V40H0L50 0L100 40H70V100Z' },
  { id: 'darrow', label: 'Down Arrow', d: 'M30 0V60H0L50 100L100 60H70V0Z' },
  { id: 'chev', label: 'Chevron', d: 'M0 0H65L100 50L65 100H0L35 50Z' },
  { id: 'doc', label: 'Document', d: 'M0 0H100V85C80 75 70 100 50 90C30 80 20 100 0 85Z' },
  { id: 'rtri', label: 'Right Triangle', d: 'M0 0V100H100Z' },
  { id: 'pill', label: 'Pill', d: 'M30 0H70C100 0 100 100 70 100H30C0 100 0 0 30 0Z' },
]
export const SHAPE_IDS = SHAPES.map((s) => s.id)
export const SHAPE_D = Object.fromEntries(SHAPES.map((s) => [s.id, s.d]))
