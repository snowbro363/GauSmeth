import { useState } from 'react'
import { Sun, Moon } from 'lucide-react'
import { Button, Tooltip } from './ui'

export function ThemeToggle() {
  const [dark, setDark] = useState(
    document.documentElement.classList.contains('dark'),
  )
  const label = 'Switch to ' + (dark ? 'light' : 'dark') + ' mode'
  function toggle() {
    document.documentElement.classList.toggle('dark', !dark)
    try {
      localStorage.setItem('vector-lab-theme', dark ? 'light' : 'dark')
    } catch {
      /* Theme still works without storage. */
    }
    setDark(!dark)
  }
  return (
    <Tooltip label={label}>
      <Button
        type="button"
        variant="outline"
        className="theme-button"
        aria-label={label}
        onClick={toggle}
      >
        {dark ? <Sun size={17} /> : <Moon size={17} />}
      </Button>
    </Tooltip>
  )
}
