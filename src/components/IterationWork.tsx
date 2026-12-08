import { memo, useEffect, useRef, useState } from 'react'
import { InlineMath } from 'react-katex'
import { ChevronDown, ListOrdered } from 'lucide-react'
import type { Solution } from '../lib/gaussSeidel'
import { numberValue, type SystemForm } from '../lib/validation'
import { toleranceComparison, variableWork } from '../lib/iterationFormulas'
import { formatDecimal, variable } from '../lib/format'
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui'

type WorkProps = { result: Solution; form: SystemForm; decimals: number }

function Equation({ math }: { math: string }) {
  return (
    <div className="work-equation">
      <InlineMath math={'\\displaystyle ' + math} />
    </div>
  )
}

const WorkedSweep = memo(function WorkedSweep({
  k, result, form, decimals,
}: WorkProps & { k: number }) {
  const row = result.history[k]
  const previous = result.history[k - 1]
  const errors = row.variableErrors
  const met = errors?.filter(ea => ea <= result.tolerance).length ?? 0
  return (
    <section className="worked-row">
      <h4>Iteration {k}{k === 0 && ' · Initial guess'}</h4>
      {previous && errors ? row.values.map((_, i) => {
        const work = variableWork(form.matrix[i].map(numberValue), numberValue(form.vector[i]), i, row, previous, decimals)
        const ea = errors[i]
        return (
          <div key={i} className="work-variable">
            <h5>Solve for {variable(i)}</h5>
            <Equation math={work.update} />
            <Equation math={work.substitution} />
            <h6>Change in magnitude (Eₐ)</h6>
            <Equation math={work.error} />
            <h6>{ea <= result.tolerance ? 'Meets tolerance' : 'Above tolerance'}</h6>
            <Equation math={toleranceComparison(ea, result.tolerance)} />
          </div>
        )
      }) : <p className="work-note">Each variable starts at zero. Eₐ begins on iteration 1, when two values are available to compare.</p>}
      <Equation math={'x^{(' + k + ')}=\\left(' + row.values.map(formatDecimal).join(',\\;') + '\\right)'} />
      {errors && (
        <p className="work-note">
          {met} of {errors.length} variables meet the tolerance.{' '}
          {k < result.iterations ? 'Continue to the next sweep.'
            : result.converged ? 'Stop here.'
            : result.reason === 'limit' ? 'The iteration limit was reached.'
            : 'The next sweep diverged.'}
        </p>
      )}
    </section>
  )
})

function WorkedHistory(props: WorkProps) {
  const { result, decimals } = props
  const [count, setCount] = useState(12)
  const more = useRef<HTMLButtonElement>(null)
  const remaining = result.history.length - count
  // Typeset long histories progressively as the reader reaches the next sweeps.
  useEffect(() => {
    if (!more.current || remaining <= 0) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect()
        setCount(n => n + 12)
      }
    }, { root: more.current.parentElement })
    observer.observe(more.current)
    return () => observer.disconnect()
  }, [remaining])

  return (
    <div className="work-history" role="region" aria-label="Worked solutions for all iterations" tabIndex={0}>
      <p className="work-note">
        Read each sweep from top to bottom. Each equation immediately uses the newest
        available values, rounded to {decimals} decimal places. For each variable,
        subtract its previous magnitude from its new magnitude, take the absolute
        value, and round. Compare each Eₐ with the shared tolerance of {formatDecimal(result.tolerance)}.
      </p>
      <Equation math={String.raw`E_{a,i}^{(k)}=\operatorname{ROUND}\!\left(\Bigl|\,\bigl|x_i^{(k)}\bigr|-\bigl|x_i^{(k-1)}\bigr|\,\Bigr|,${decimals}\right)`} />
      {result.history.slice(0, count).map(row => <WorkedSweep key={row.k} k={row.k} {...props} />)}
      {remaining > 0 && (
        <Button ref={more} type="button" variant="outline" onClick={() => setCount(n => n + 12)}>
          Show the next {Math.min(remaining, 12)} iterations
        </Button>
      )}
    </div>
  )
}

export function IterationWork({ result, form, decimals }: Omit<WorkProps, 'result'> & { result: Solution | null }) {
  return (
    <Collapsible className="iteration-work">
      <CollapsibleTrigger asChild>
        <Button variant="outline" disabled={!result} type="button" className="work-trigger">
          <ListOrdered size={16} />
          For the meticulous people
          <ChevronDown size={15} />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        {result && <WorkedHistory result={result} form={form} decimals={decimals} />}
      </CollapsibleContent>
    </Collapsible>
  )
}
