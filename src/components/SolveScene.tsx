import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { SkipForward } from 'lucide-react'
import { InlineMath } from 'react-katex'
import { useReducedMotion } from 'framer-motion'
import { type SystemForm } from '../lib/validation'
import './solve-scene.css'

// These are the actual equations from this run, with long rows abbreviated for legibility.
function equation(form: SystemForm, row: number) {
  const terms = form.matrix[row].flatMap((cell, col) => {
    const a = Number(cell)
    if (a === 0) return []
    const magnitude = Math.abs(a)
    return [
      (a < 0 ? '-' : '+') +
        (magnitude === 1 ? '' : magnitude) +
        'x_{' +
        (col + 1) +
        '}',
    ]
  })
  const lhs = terms.slice(0, 3).join('').replace(/^\+/, '')
  return (
    lhs + (terms.length > 3 ? '+\\cdots' : '') + '=' + Number(form.vector[row])
  )
}

export function SolveScene({
  working,
  form,
}: {
  working: boolean
  form: SystemForm
}) {
  const reduced = useReducedMotion()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [minimumElapsed, setMinimumElapsed] = useState(false)
  const [finished, setFinished] = useState(false)
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || finished || reduced) return
    // The dialog owns presentation only. Dismissing it leaves the worker and its result intact.
    dialog.showModal()
    const timer = window.setTimeout(() => setMinimumElapsed(true), 2000)
    const motionPreference = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )
    const dismissIfReduced = () => {
      if (motionPreference.matches) setFinished(true)
    }
    motionPreference.addEventListener('change', dismissIfReduced)
    dismissIfReduced()
    return () => {
      motionPreference.removeEventListener('change', dismissIfReduced)
      window.clearTimeout(timer)
      dialog.close()
    }
  }, [finished, reduced])
  if (reduced || finished) return null

  const formulas = [
    equation(form, 0),
    'Ax=b',
    'r=b-Ax',
    'x^{(0)}=\\mathbf{0}',
    'E_{a,i}\\le\\mathrm{tol}\\quad\\forall i',
    equation(form, 1),
    'A=D+L+U',
    '(D+L)x^{(k+1)}=b-Ux^{(k)}',
    'a_{ii}\\ne 0',
    '\\sum_{j<i}a_{ij}x_j^{(k+1)}',
    '\\Delta x=x^{(k+1)}-x^{(k)}',
    '\\sum_{j>i}a_{ij}x_j^{(k)}',
  ]
  return (
    <dialog
      ref={dialogRef}
      className={
        'solve-scene' + (!working && minimumElapsed ? ' scene-ending' : '')
      }
      aria-label="Equation animation"
      onCancel={(event) => {
        event.preventDefault()
        setFinished(true)
      }}
      onAnimationEnd={(event) => {
        if (
          event.target === event.currentTarget &&
          event.animationName === 'scene-release'
        )
          setFinished(true)
      }}
    >
      <div className="scene-etching" aria-hidden="true" />
      <div className="formula-space" aria-hidden="true">
        {formulas.map((formula, i) => {
          // Three depths and staggered phases keep the flight continuous during longer solves.
          const angle = ((i * 137.5 + 12) * Math.PI) / 180
          const style = {
            '--dx': Math.cos(angle) * (18 + (i % 3) * 8) + 'vw',
            '--dy': Math.sin(angle) * (18 + (i % 3) * 7) + 'vh',
            '--tilt': ((i % 5) - 2) * 4 + 'deg',
            '--phase': -((i * 0.31) % 1.65) + 's',
          } as CSSProperties
          return (
            <div className="flying-formula" key={i} style={style}>
              <InlineMath math={formula} />
            </div>
          )
        })}
      </div>
      <button
        type="button"
        className="scene-skip"
        onClick={() => setFinished(true)}
      >
        <SkipForward size={16} aria-hidden="true" />
        Skip animation
        <kbd aria-hidden="true">Esc</kbd>
      </button>
    </dialog>
  )
}
