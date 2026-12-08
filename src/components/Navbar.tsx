import { BookOpen, Volume2, VolumeX } from 'lucide-react'
import { Button, Tooltip } from './ui'
import { ThemeToggle } from './ThemeToggle'

export function Brand() {
  return (
    <a href="#top" className="brand" aria-label="GauSmeth home">
      <span className="brand-mark" aria-hidden="true">
        Ax
      </span>
      GauSmeth
    </a>
  )
}
export function Navbar({
  showGuide,
  soundOn,
  toggleSound,
}: {
  showGuide: () => void
  soundOn: boolean
  toggleSound: () => void
}) {
  return (
    <header className="navbar">
      <div className="wrap nav-inner">
        <Brand />
        <nav aria-label="Main navigation">
          <a className="solver-link" href="#workspace">
            <span className="dot" />
            Solver
          </a>
          <button type="button" onClick={showGuide}>
            <BookOpen size={15} />
            Method guide
          </button>
        </nav>
        <span className="nav-rule" />
        <div className="nav-tools">
          <Tooltip
            label={soundOn ? 'Mute solver sounds' : 'Enable solver sounds'}
          >
            <Button
              type="button"
              variant="outline"
              className="theme-button"
              aria-label="Solver sounds"
              aria-pressed={soundOn}
              onClick={toggleSound}
            >
              {soundOn ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </Button>
          </Tooltip>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
