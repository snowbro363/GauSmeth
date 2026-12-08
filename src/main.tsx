import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import 'katex/dist/katex.min.css'
import './styles.css'
import App from './App'

try {
  document.documentElement.classList.toggle(
    'dark',
    localStorage.getItem('vector-lab-theme') !== 'light',
  )
} catch {
  /* Default to dark when storage is unavailable. */
}
createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
