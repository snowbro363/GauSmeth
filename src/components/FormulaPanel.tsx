import { BookOpen, ChevronDown, FlaskConical } from 'lucide-react'
import { BlockMath } from 'react-katex'
import {
  Button,
  Card,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from './ui'
import type { Solution } from '../lib/gaussSeidel'
import { formatVariableValue } from '../lib/format'

export function FormulaPanel({
  open,
  setOpen,
  result,
  decimals,
  loadNodal,
}: {
  open: boolean
  setOpen: (v: boolean) => void
  result: Solution | null
  decimals: number
  loadNodal: () => void
}) {
  return (
    <Card id="method">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger className="guide-trigger">
          <span className="icon-tile">
            <BookOpen size={18} />
          </span>
          <h3>How it works</h3>
          <ChevronDown className={open ? 'rotated' : ''} size={18} />
        </CollapsibleTrigger>
        <CollapsibleContent className="guide-body">
          <ol className="guide-steps">
            <li>
              <h4>Isolate one variable in each equation</h4>
              <p>
                For the worksheet’s nodal system, use the rows with diagonal
                coefficients 4, 6, and 7. Move the other terms across the equals
                sign, then divide by the diagonal coefficient. In the solver,
                x₁, x₂, and x₃ represent V₁, V₂, and V₃.
              </p>
              <div className="formula">
                <BlockMath
                  math={String.raw`\begin{aligned}4V_1-V_2-V_3&=3 & V_1&=(3+V_2+V_3)/4\\-2V_1+6V_2+V_3&=9 & V_2&=(9+2V_1-V_3)/6\\-V_1+V_2+7V_3&=-6 & V_3&=(-6+V_1-V_2)/7\end{aligned}`}
                />
              </div>
              <Button type="button" variant="outline" onClick={loadNodal}>
                <FlaskConical size={15} />
                Load nodal example
              </Button>
            </li>
            <li>
              <h4>Start at zero and sweep from top to bottom</h4>
              <p>
                Begin with (0, 0, 0). Use 0.75 immediately in the second
                equation, then use both new values in the third.
              </p>
              <div className="formula">
                <BlockMath
                  math={String.raw`\begin{aligned}V_1^{(1)}&=(3+0+0)/4=0.75\\V_2^{(1)}&=(9+2(0.75)-0)/6=1.75\\V_3^{(1)}&=(-6+0.75-1.75)/7=-1\end{aligned}`}
                />
              </div>
            </li>
            <li>
              <h4>Calculate Eₐ for each variable</h4>
              <p>
                Take the magnitude of the new value and the old value, subtract
                them, then take the magnitude of that difference. In sweep 1,
                the three Eₐ values are 0.75, 1.75, and 1. A change from −1 to
                +1 gives zero under this rule because both magnitudes are 1.
              </p>
              <div className="formula">
                <BlockMath
                  math={String.raw`E_{a,i}^{(k)}=\Bigl|\,\bigl|x_i^{(k)}\bigr|-\bigl|x_i^{(k-1)}\bigr|\,\Bigr|`}
                />
              </div>
            </li>
            <li>
              <h4>Repeat until every Eₐ meets the tolerance</h4>
              <p>
                Compare every Eₐ with the same tolerance after each complete
                sweep. With a tolerance of 0.0001, V₁ still exceeds the limit at
                sweep 5. At sweep 6 the errors are approximately 0.000026,
                0.000002, and 0.000004. All three satisfy Eₐ ≤ 0.0001, so the
                example stops.
              </p>
              <p>
                Each equation uses the latest six-decimal worksheet values.
                Decimal places controls the display. An Eₐ shown as 0.00 can
                still exceed the tolerance. The worked calculations show the
                values used for the check.
              </p>
            </li>
          </ol>
          {result?.history[1] && (
            <p className="worked">
              <strong>First sweep of your solved system</strong>
              <br />
              <span className="font-mono">
                x⁽¹⁾ ≈ [
                {result.history[1].values
                  .map((v) => formatVariableValue(v, decimals))
                  .join(', ')}
                ]
              </span>
            </p>
          )}
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}
