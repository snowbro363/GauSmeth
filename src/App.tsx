import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowUpRight,
  Binary,
  BookOpen,
  Crosshair,
  FlaskConical,
  Grid3X3,
  SlidersHorizontal,
} from 'lucide-react'
import { motion, MotionConfig } from 'framer-motion'
import { Navbar, Brand } from './components/Navbar'
import { MatrixInput } from './components/MatrixInput'
import { ResultsCard } from './components/ResultsCard'
import { SolveScene } from './components/SolveScene'
import { FormulaPanel } from './components/FormulaPanel'
import { ChalkWriter } from './components/ChalkWriter'
import { IterationTable } from './components/IterationTable'
import { ConvergenceCharts } from './components/ConvergenceCharts'
import { Alert, Button, TooltipProvider } from './components/ui'
import {
  blankForm,
  dominance,
  dominantRowOrder,
  numberValue,
  sampleForm,
  nodalForm,
  validate,
  type SystemForm,
} from './lib/validation'
import type { Solution } from './lib/gaussSeidel'
import { useSolverSound } from './lib/useSolverSound'

export default function App() {
  const sound = useSolverSound()
  const [form, setForm] = useState<SystemForm>(() => blankForm())
  const [decimals, setDecimals] = useState(6)
  const [attempted, setAttempted] = useState(false)
  const [warning, setWarning] = useState(false)
  const [arrangementNote, setArrangementNote] = useState('')
  const [guide, setGuide] = useState(false)
  const [busy, setBusy] = useState(false)
  const [runId, setRunId] = useState(0)
  const [result, setResult] = useState<Solution | null>(null)
  const [issue, setIssue] = useState('')
  const active = useRef<Worker | null>(null)
  useEffect(() => () => active.current?.terminate(), [])
  function change(next: SystemForm) {
    active.current?.terminate()
    active.current = null
    setBusy(false)
    setIssue('')
    setWarning(false)
    setArrangementNote('')
    setResult(null)
    setForm(next)
  }
  function sample() {
    void sound.play('load')
    change(sampleForm())
    setAttempted(false)
  }
  function rearrange() {
    const order = dominantRowOrder(
      form.matrix.map((row) => row.map(numberValue)),
    )
    if (!order) {
      void sound.play('attention')
      setArrangementNote(
        'No equation order puts a nonzero, dominant coefficient on the diagonal in every row.',
      )
      return
    }
    if (order.every((oldRow, newRow) => oldRow === newRow)) {
      setArrangementNote(
        'The equations already satisfy diagonal dominance in this order.',
      )
      return
    }
    void sound.play('rearrange')
    change({
      ...form,
      matrix: order.map((i) => form.matrix[i]),
      vector: order.map((i) => form.vector[i]),
    })
    setArrangementNote(
      'Equation order ' +
        order.map((i) => i + 1).join(' → ') +
        '. Each constant moved with its equation. The diagonal is now ' +
        order.map((row, i) => form.matrix[row][i]).join(', ') +
        '.',
    )
  }
  function clear() {
    void sound.play('clear')
    change(blankForm(form.matrix.length))
    setAttempted(false)
  }
  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ block: 'start' })
  }
  function showGuide() {
    void sound.play('guide')
    setGuide(true)
    requestAnimationFrame(() => scrollTo('method'))
  }
  function solve() {
    if (busy) return
    setAttempted(true)
    const firstError = Object.keys(validate(form))[0]
    if (firstError) {
      void sound.play('attention')
      document.getElementById(firstError)?.focus()
      return
    }
    const matrix = form.matrix.map((row) => row.map(numberValue))
    if (dominance(matrix) !== 'strict' && !warning && !result) {
      void sound.play('attention')
      setWarning(true)
      return
    }
    void sound.play('start')
    setRunId((id) => id + 1)
    setBusy(true)
    setResult(null)
    setWarning(false)
    setIssue('')
    // A dedicated worker keeps inputs, navigation and Clear responsive during long runs.
    try {
      const worker = new Worker(
        new URL('./lib/solver.worker.ts', import.meta.url),
        { type: 'module' },
      )
      active.current = worker
      worker.onmessage = (event: MessageEvent<Solution>) => {
        if (active.current !== worker) return
        setResult(event.data)
        void sound.play(event.data.converged ? 'complete' : 'attention')
        setBusy(false)
        worker.terminate()
        active.current = null
      }
      worker.onerror = () => {
        if (active.current !== worker) return
        setIssue(
          'The calculation could not finish. Try a smaller iteration limit.',
        )
        setBusy(false)
        worker.terminate()
        active.current = null
      }
      worker.postMessage([
        matrix,
        form.vector.map(numberValue),
        numberValue(form.tolerance),
        numberValue(form.limit),
      ])
    } catch {
      setIssue('Unable to start the solver. Please reload and try again.')
      setBusy(false)
    }
  }
  const errors = attempted ? validate(form) : {}
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={250}>
        <div id="top">
          <a className="skip-link" href="#workspace">
            Skip to solver
          </a>
          <Navbar
            showGuide={showGuide}
            soundOn={sound.enabled}
            toggleSound={sound.toggle}
          />
          {(busy || result) && (
            <SolveScene key={runId} working={busy} form={form} />
          )}
          <main>
            <section className="hero">
              <div className="hero-grid" />
              <div className="artboard" aria-hidden="true" />
              <div className="wrap hero-inner">
                <motion.div
                  className="hero-copy"
                  initial={{ opacity: 0, y: 9 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <div className="eyebrow">
                    <span className="eyebrow-line" />
                    Numerical methods <span className="eyebrow-slash">
                      /
                    </span>{' '}
                    Linear algebra
                  </div>
                  <h1>
                    Gau<span>Smeth</span>
                  </h1>
                  <h2 className="hero-subtitle">Gauss-Seidel Method Solver</h2>
                  <p>
                    Solve linear systems iteratively. Trace every update
                    <br className="desktop-break" /> from the first guess to
                    convergence.
                  </p>
                  <div className="hero-actions">
                    <motion.div whileTap={{ scale: 0.97 }}>
                      <Button
                        onClick={() => {
                          sample()
                          scrollTo('workspace')
                        }}
                      >
                        <FlaskConical size={16} />
                        Load Sample Example
                      </Button>
                    </motion.div>
                    <Button variant="outline" onClick={showGuide}>
                      <BookOpen size={16} />
                      How it works
                      <ArrowUpRight size={14} />
                    </Button>
                  </div>
                </motion.div>
              </div>
            </section>
            <div className="spec-strip">
              <div className="wrap spec-inner">
                {[
                  [Grid3X3, 'System size', '2–10 variables'],
                  [Binary, 'Initial guess', 'Zero vector'],
                  [Crosshair, 'Error metric', 'Change in magnitude'],
                ].map(([Icon, label, value]) => {
                  const SymbolIcon = Icon as typeof Grid3X3
                  return (
                    <div className="spec" key={String(label)}>
                      <SymbolIcon size={17} />
                      <span>{String(label)}</span>
                      <b>{String(value)}</b>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="workspace-backdrop">
              <ChalkWriter placement="left" />
              <ChalkWriter placement="right" />
              <div className="wrap workspace" id="workspace">
                <div className="workspace-heading">
                  <div className="workspace-title">
                    <SlidersHorizontal size={21} />
                    <h2>Solver workspace</h2>
                  </div>
                  <a href="#iterations">
                    Iteration history
                    <ArrowDown size={13} />
                  </a>
                </div>
                {issue && <Alert>{issue}</Alert>}
                <div className="work-grid">
                  <MatrixInput
                    rearrange={rearrange}
                    arrangementNote={arrangementNote}
                    decimals={decimals}
                    setDecimals={setDecimals}
                    form={form}
                    errors={errors}
                    busy={busy}
                    warning={warning}
                    change={change}
                    solve={solve}
                    clear={clear}
                    sample={sample}
                  />
                  <ResultsCard
                    result={result}
                    busy={busy}
                    decimals={decimals}
                  />
                </div>
                <IterationTable
                  key={result ? 'result' : 'empty'}
                  form={form}
                  decimals={decimals}
                  result={result}
                />
                <ConvergenceCharts result={result} decimals={decimals} />
                <FormulaPanel
                  loadNodal={() => {
                    void sound.play('load')
                    change(nodalForm())
                    setAttempted(false)
                    scrollTo('workspace')
                  }}
                  open={guide}
                  setOpen={(open) => {
                    void sound.play('guide')
                    setGuide(open)
                  }}
                  result={result}
                  decimals={decimals}
                />
              </div>
            </div>
          </main>
          <footer>
            <div className="wrap footer-inner">
              <Brand />
              <span>Gauss-Seidel Method Solver</span>
              <ChalkWriter placement="footer" />
              <a href="#top">Back to top ↑</a>
            </div>
          </footer>
        </div>
      </TooltipProvider>
    </MotionConfig>
  )
}
