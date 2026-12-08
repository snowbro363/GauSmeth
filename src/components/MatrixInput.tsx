import {
  Grid2X2,
  Minus,
  Plus,
  Play,
  FlaskConical,
  RotateCcw,
  Info,
  ShieldCheck,
  TriangleAlert,
  LoaderCircle,
  ArrowDownUp,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { Alert, Button, Card, Input, Tooltip } from './ui'
import { dominance, numberValue, type SystemForm } from '../lib/validation'
import { decimalPlaces, variable } from '../lib/format'

type Props = {
  rearrange: () => void
  arrangementNote: string
  decimals: number
  setDecimals: (value: number) => void
  form: SystemForm
  errors: Record<string, string>
  busy: boolean
  warning: boolean
  change: (form: SystemForm) => void
  solve: () => void
  clear: () => void
  sample: () => void
}
export function MatrixInput({
  rearrange,
  arrangementNote,
  decimals,
  setDecimals,
  form,
  errors,
  busy,
  warning,
  change,
  solve,
  clear,
  sample,
}: Props) {
  const count = form.matrix.length
  const level = dominance(form.matrix.map((row) => row.map(numberValue)))
  function resize(size: string) {
    const n = numberValue(size)
    if (!Number.isInteger(n) || n < 2 || n > 10) {
      change({ ...form, size })
      return
    }
    change({
      ...form,
      size,
      matrix: Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) => form.matrix[i]?.[j] ?? ''),
      ),
      vector: Array.from({ length: n }, (_, i) => form.vector[i] ?? ''),
    })
  }
  function field(key: string) {
    return {
      id: key,
      'aria-invalid': !!errors[key],
      'aria-describedby': errors[key] ? 'form-errors' : undefined,
    }
  }
  const messages = [...new Set(Object.values(errors))]
  return (
    <Card className="input-card">
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          solve()
        }}
      >
        <div className="card-heading">
          <span className="icon-tile">
            <Grid2X2 size={18} />
          </span>
          <h3>System input</h3>
        </div>
        <div className="form-body">
          <div className="size-row">
            <div>
              <label htmlFor="size">Matrix size</label>
              <p className="hint">2 to 10 variables</p>
            </div>
            <div className="stepper">
              <button
                type="button"
                aria-label="Decrease matrix size"
                disabled={count <= 2}
                onClick={() => resize(String(count - 1))}
              >
                <Minus size={14} />
              </button>
              <div className="size-value">
                <Input
                  {...field('size')}
                  aria-label="Matrix size"
                  inputMode="numeric"
                  value={form.size}
                  onChange={(e) => resize(e.target.value)}
                />
                <span aria-hidden="true">× {count}</span>
              </div>
              <button
                type="button"
                aria-label="Increase matrix size"
                disabled={count >= 10}
                onClick={() => resize(String(count + 1))}
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
          <div
            className="matrix-scroll"
            role="region"
            aria-label="Coefficient matrix and constants"
            tabIndex={0}
          >
            <div
              className="matrix-grid"
              style={{
                gridTemplateColumns:
                  'repeat(' +
                  count +
                  ', minmax(42px, 1fr)) 17px minmax(42px, 1fr)',
              }}
            >
              {form.vector.map((_, j) => (
                <span key={'header' + j} className="column-label">
                  {variable(j)}
                </span>
              ))}
              <span />
              <span className="column-label constant">b</span>
              {form.matrix.map((row, i) => (
                <div className="contents" key={i}>
                  {row.map((value, j) => (
                    <Input
                      key={j}
                      {...field('a-' + i + '-' + j)}
                      className={i === j ? 'diagonal' : ''}
                      aria-label={
                        'Coefficient row ' + (i + 1) + ' column ' + (j + 1)
                      }
                      inputMode="decimal"
                      placeholder="0"
                      value={value}
                      onChange={(e) =>
                        change({
                          ...form,
                          matrix: form.matrix.map((r, ri) =>
                            ri === i
                              ? r.map((v, cj) =>
                                  cj === j ? e.target.value : v,
                                )
                              : r,
                          ),
                        })
                      }
                    />
                  ))}
                  <span className="equal">=</span>
                  <Input
                    {...field('b-' + i)}
                    className="constant-cell"
                    aria-label={'Constant row ' + (i + 1)}
                    inputMode="decimal"
                    placeholder="0"
                    value={form.vector[i]}
                    onChange={(e) =>
                      change({
                        ...form,
                        vector: form.vector.map((v, j) =>
                          j === i ? e.target.value : v,
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="dominance-controls">
            <p className={'dominance ' + level}>
              {level === 'none' || level === 'weak' ? (
                <TriangleAlert size={14} />
              ) : (
                <ShieldCheck size={14} />
              )}
              {level === 'strict'
                ? 'Strictly diagonally dominant'
                : level === 'weak'
                  ? 'Weakly diagonally dominant · convergence is not guaranteed.'
                  : level === 'none'
                    ? 'Not diagonally dominant · convergence is not guaranteed.'
                    : 'Enter coefficients to check diagonal dominance.'}
            </p>
            <Tooltip label="For strict dominance, each diagonal magnitude must exceed the sum of the other magnitudes in its row.">
              <Button
                type="button"
                variant="outline"
                className="rearrange-button"
                disabled={
                  busy ||
                  level === 'incomplete' ||
                  numberValue(form.size) !== count
                }
                onClick={rearrange}
              >
                <ArrowDownUp size={14} />
                Auto-rearrange equations
              </Button>
            </Tooltip>
          </div>
          <p className="arrangement-note" role="status">
            {arrangementNote}
          </p>
          <div className="parameters">
            {(['tolerance', 'limit'] as const).map((key) => (
              <label key={key}>
                {key === 'limit' ? 'Maximum iterations' : 'Tolerance (Eₐ)'}
                <Tooltip
                  label={
                    key === 'tolerance'
                      ? 'Every variable must change in magnitude by this amount or less in the same sweep.'
                      : 'Stops the calculation after this many complete sweeps.'
                  }
                >
                  <Input
                    {...field(key)}
                    inputMode={key === 'limit' ? 'numeric' : 'decimal'}
                    value={form[key]}
                    onChange={(e) => change({ ...form, [key]: e.target.value })}
                  />
                </Tooltip>
              </label>
            ))}
            <label>
              Decimal places
              <select
                className="input"
                value={decimals}
                title="Choose how many decimal places to show for variable values and Eₐ. Calculations use six decimal places."
                onChange={(event) => setDecimals(Number(event.target.value))}
              >
                {decimalPlaces.map((places) => (
                  <option key={places} value={places}>
                    {places}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="initial-note">
            <Info size={14} />
            Initial guess is set to 0 for all variables.
          </p>
          {messages.length > 0 && (
            <Alert id="form-errors">
              {messages.map((message) => (
                <p key={message}>{message}</p>
              ))}
            </Alert>
          )}
          {warning && (
            <Alert className="warning">
              Convergence is not guaranteed. Choose Solve Anyway to continue.
            </Alert>
          )}
          <div className="form-actions">
            <motion.div whileTap={{ scale: 0.97 }}>
              <Button type="submit" disabled={busy}>
                {busy ? (
                  <LoaderCircle className="spin" size={15} />
                ) : (
                  <Play size={14} />
                )}{' '}
                {busy ? 'Solving…' : warning ? 'Solve Anyway' : 'Solve'}
              </Button>
            </motion.div>
            <Button type="button" variant="outline" onClick={sample}>
              <FlaskConical size={15} />
              Load Sample Example
            </Button>
            <Tooltip label="Clear the system">
              <Button type="button" variant="ghost" onClick={clear}>
                <RotateCcw size={14} />
                Clear
              </Button>
            </Tooltip>
          </div>
        </div>
      </form>
    </Card>
  )
}
