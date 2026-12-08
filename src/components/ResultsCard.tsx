import { motion } from 'framer-motion'
import { Activity, CircleCheck, TriangleAlert } from 'lucide-react'
import { Badge, Card } from './ui'
import { formatDecimal, formatVariableValue, formatEa, variable } from '../lib/format'
import type { Solution } from '../lib/gaussSeidel'

function MatrixFigure() {
  return (
    <div aria-hidden="true" className="matrix-figure">
      <div className="iso-shadow" />
      {[0, 1, 2].map((i) => (
        <div key={i} className={'iso-plane plane-' + i}>
          {Array.from({ length: 9 }, (_, j) => (
            <i key={j} />
          ))}
        </div>
      ))}
    </div>
  )
}
export function ResultsCard({
  result,
  busy,
  decimals,
}: {
  result: Solution | null
  busy: boolean
  decimals: number
}) {
  const errors = result?.history.at(-1)?.variableErrors
  return (
    <Card
      className="result-card paper-card"
      aria-live="polite"
      aria-busy={busy}
    >
      <div className="card-heading">
        <span className="icon-tile mint">
          <Activity size={19} />
        </span>
        <h3>Results</h3>
        <Badge className={result ? (result.converged ? 'good' : 'warn') : ''}>
          <span className="dot" />
          {busy
            ? 'Solving'
            : result
              ? result.converged
                ? 'Converged'
                : 'Did not converge'
              : 'Idle'}
        </Badge>
      </div>
      {!result ? (
        <div className="result-empty">
          <MatrixFigure />
          <h4>{busy ? 'Solving your system…' : 'Awaiting solution'}</h4>
          <p>
            {busy ? (
              'Computing successive approximations.'
            ) : (
              <>
                Enter your system and press <strong>Solve</strong> to see
                <br />
                the solution and convergence details.
              </>
            )}
          </p>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="result-body"
        >
          <p
            className={
              'result-status ' + (result.converged ? 'good-text' : 'warn-text')
            }
          >
            {result.converged ? (
              <CircleCheck size={17} />
            ) : (
              <TriangleAlert size={17} />
            )}
            {result.reason === 'converged'
              ? 'Every variable meets the tolerance.'
              : result.reason === 'limit'
                ? 'Did not converge within the maximum iterations'
                : 'The method is diverging for this system.'}
          </p>
          <div className="metric-row">
            {[
              ['Iterations', result.iterations],
              ['Tolerance', formatDecimal(result.tolerance)],
            ].map(([label, value]) => (
              <div key={label}>
                <span>{label}</span>
                <b>{value}</b>
              </div>
            ))}
          </div>
          <h4>
            {result.converged
              ? 'Solution vector'
              : 'Last complete approximation'}
          </h4>
          <div className="solution-list">
            {result.solution.map((v, i) => (
              <div key={i}>
                <span>{variable(i)}</span>
                <span>=</span>
                <b>{formatVariableValue(v, decimals)}</b>
              </div>
            ))}
          </div>
          <h4 className="tolerance-heading">Tolerance by variable</h4>
          <p className="tolerance-note">
            Each change in magnitude (Eₐ) must be at or below the shared
            tolerance in the same iteration.
          </p>
          <div
            className="tolerance-scroll"
            role="region"
            aria-label="Tolerance checks for the last complete iteration"
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">Variable</th>
                  <th scope="col">Eₐ</th>
                  <th scope="col">Tolerance</th>
                  <th scope="col">Check</th>
                </tr>
              </thead>
              <tbody>
                {result.solution.map((_, i) => {
                  const error = errors?.[i] ?? null
                  const met = error !== null && error <= result.tolerance
                  return (
                    <tr key={i}>
                      <th scope="row">{variable(i)}</th>
                      <td title={error === null ? undefined : formatDecimal(error)}>
                        {formatEa(error, decimals)}
                      </td>
                      <td>{formatDecimal(result.tolerance)}</td>
                      <td className={met ? 'good-text' : 'warn-text'}>
                        {error === null ? 'Pending' : met ? 'Met' : 'Not met'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </Card>
  )
}
