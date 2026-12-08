import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Table2 } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import type { Solution } from '../lib/gaussSeidel'
import type { SystemForm } from '../lib/validation'
import { IterationWork } from './IterationWork'
import { formatDecimal, formatEa, formatVariableValue, variable, worksheetPlaces } from '../lib/format'
import { Badge, Button, Card } from './ui'

export function IterationTable({
  result,
  form,
  decimals,
}: {
  result: Solution | null
  form: SystemForm
  decimals: number
}) {
  const [scroll, setScroll] = useState(0)
  const viewport = useRef<HTMLDivElement>(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(false)
  const reduced = useReducedMotion()
  function updateScrollEdges() {
    const el = viewport.current
    if (!el) return
    setCanLeft(el.scrollLeft > 1)
    setCanRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 1)
  }
  useEffect(() => {
    const el = viewport.current
    if (!el) return
    const observer = new ResizeObserver(updateScrollEdges)
    observer.observe(el)
    observer.observe(el.querySelector('table')!)
    return () => observer.disconnect()
  }, [result])

  function scrollColumns(direction: number) {
    const el = viewport.current
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: reduced ? 'instant' : 'smooth' })
  }
  const history = result?.history ?? []
  const width = (result?.solution.length ?? 0) * 2 + 1
  // Keep long runs scrollable without creating thousands of simultaneous animations.
  const virtual = history.length > 200
  const start = virtual
    ? Math.min(Math.max(0, Math.floor(scroll / 40) - 5), history.length - 1)
    : 0
  const end = virtual ? Math.min(history.length, start + 25) : history.length
  return (
    <Card id="iterations" className="paper-card">
      <div className="card-heading">
        <span className="icon-tile">
          <Table2 size={18} />
        </span>
        <h3>Step-by-step iteration table</h3>
        {result && <Badge>{history.length} rows</Badge>}
      </div>
      {result ? (
        <>
          <div
            ref={viewport}
            id="iteration-viewport"
            className="table-scroll"
            role="region"
            aria-label="Iteration history"
            tabIndex={0}
            onScroll={(e) => {
              setScroll(e.currentTarget.scrollTop)
              updateScrollEdges()
            }}
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">k</th>
                  {result.solution.map((_, i) => (
                    <th scope="col" key={i}>
                      {variable(i)}
                    </th>
                  ))}
                  {result.solution.map((_, i) => (
                    <th scope="col" key={'error-' + i}>
                      {variable(i)} Eₐ
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {start > 0 && (
                  <tr aria-hidden="true" style={{ height: start * 40 }}>
                    <td colSpan={width} />
                  </tr>
                )}
                {history.slice(start, end).map((row) => (
                  <motion.tr
                    key={row.k}
                    initial={virtual || reduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(row.k, 12) * 0.025 }}
                    className={
                      (row.k % 2 ? 'stripe ' : '') +
                      (row.k === history.length - 1 ? 'last-row' : '')
                    }
                  >
                    <th scope="row">{row.k}</th>
                    {row.values.map((v, i) => (
                      <td key={i} title={formatDecimal(v)}>{formatVariableValue(v, decimals)}</td>
                    ))}
                    {row.values.map((_, i) => (
                      <td key={'error-' + i} title={formatEa(row.variableErrors?.[i] ?? null)}>
                        {formatEa(row.variableErrors?.[i] ?? null, decimals)}
                      </td>
                    ))}
                  </motion.tr>
                ))}
                {end < history.length && (
                  <tr
                    aria-hidden="true"
                    style={{ height: (history.length - end) * 40 }}
                  >
                    <td colSpan={width} />
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {(canLeft || canRight) && (
            <div className="column-scroll-controls">
              <span>Scroll columns</span>
              <Button variant="outline" aria-label="Scroll columns left" aria-controls="iteration-viewport"
                disabled={!canLeft} onClick={() => scrollColumns(-1)}>
                <ChevronLeft size={16} />
              </Button>
              <Button variant="outline" aria-label="Scroll columns right" aria-controls="iteration-viewport"
                disabled={!canRight} onClick={() => scrollColumns(1)}>
                <ChevronRight size={16} />
              </Button>
            </div>
          )}
        </>
      ) : (
        <p className="section-empty">
          Solve a system to inspect each iteration, starting with the zero
          vector.
        </p>
      )}
      <IterationWork result={result} form={form} decimals={worksheetPlaces} />
    </Card>
  )
}
