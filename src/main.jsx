import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

// Set the theme before the first paint so there is no light flash.
document.documentElement.dataset.theme =
  localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

createRoot(document.getElementById('root')).render(<App />)
