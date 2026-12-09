import { useEffect, useState } from 'react'
import Home from './pages/Home'
import Board from './pages/Board'

export default function App() {
  const [page, setPage] = useState(null) // null = the home screen
  const [theme, setTheme] = useState(document.documentElement.dataset.theme)
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])
  const toggle = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
  return page
    ? <Board key={page.id} page={page} onBack={() => setPage(null)} onOpen={setPage} theme={theme} onTheme={toggle} />
    : <Home onOpen={setPage} theme={theme} onTheme={toggle} />
}
