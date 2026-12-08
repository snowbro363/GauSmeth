import { useMemo } from 'react'
import { ChartNoAxesCombined } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from 'recharts'
import { Card } from './ui'
import type { Solution } from '../lib/gaussSeidel'
import { formatDecimal, formatVariableValue, variable } from '../lib/format'

const colors = [
  '#087e68',
  '#28659b',
  '#db9472',
  '#6b9fea',
  '#db83bb',
  '#99b55e',
  '#bed06d',
  '#7991bd',
  '#d9b159',
  '#79c6e2',
]
export function ConvergenceCharts({ result, decimals }: { result: Solution | null; decimals: number }) {
  const data = useMemo(
    () =>
      result?.history.map((row) => ({
        k: row.k,
        ...Object.fromEntries(row.values.map((v, i) => [variable(i), v])),
      })) ?? [],
    [result],
  )
  return (
    <Card className="paper-card charts-card">
      <div className="card-heading">
        <span className="icon-tile mint">
          <ChartNoAxesCombined size={18} />
        </span>
        <h3>Variable convergence</h3>
      </div>
      {result ? (
        <div className="chart-box">
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data} margin={{ top: 12, right: 18, bottom: 10, left: 4 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 5" />
              <XAxis
                dataKey="k"
                type="number"
                domain={['dataMin', 'dataMax']}
                allowDecimals={false}
                stroke="var(--muted)"
                tickLine={false}
                tickMargin={8}
              />
              <YAxis domain={['auto', 'auto']} stroke="var(--muted)" tickFormatter={formatDecimal} width={70} />
              <Tooltip
                contentStyle={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  color: 'var(--text)',
                }}
                labelFormatter={(k) => 'Iteration ' + k}
                formatter={(value) => formatVariableValue(Number(value), decimals)}
              />
              <Legend wrapperStyle={{ paddingTop: '10px' }} />
              {result.solution.map((_, i) => (
                <Line
                  key={i}
                  dataKey={variable(i)}
                  stroke={colors[i]}
                  strokeWidth={2}
                  dot={data.length < 60 ? { r: 2 } : false}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <p className="chart-note">Iteration k · Each line tracks one variable.</p>
        </div>
      ) : (
        <p className="section-empty">Solve a system to see how each variable changes across iterations.</p>
      )}
    </Card>
  )
}
