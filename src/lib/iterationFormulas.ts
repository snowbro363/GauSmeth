import type { Iteration } from './gaussSeidel'
import { formatDecimal, formatEa, formatVariableValue } from './format'

// Substitutions use the same rounded operands that entered the next equation.
function mathNumber(value: number) {
  if (value === Infinity) return '\\infty'
  return formatDecimal(value)
}

function operand(value: number) {
  return value < 0
    ? '\\left(' + mathNumber(value) + '\\right)'
    : mathNumber(value)
}

function x(i: number, k: number) {
  return 'x_{' + (i + 1) + '}^{(' + k + ')}'
}

export function variableWork(
  coefficients: number[],
  constant: number,
  i: number,
  row: Iteration,
  previous: Iteration,
  decimals: number,
) {
  let symbolic = mathNumber(constant)
  let numeric = symbolic
  for (let j = 0; j < coefficients.length; j++) {
    if (j === i) continue
    const source = j < i ? row : previous
    const factor = '-' + operand(coefficients[j]) + '\\cdot '
    symbolic += factor + x(j, source.k)
    numeric += factor + operand(source.values[j])
  }
  const denominator = '}{' + mathNumber(coefficients[i]) + '}'
  const current = row.values[i]
  const old = previous.values[i]
  const shown = formatVariableValue(current, decimals)
  const update = x(i, row.k) + '=\\frac{' + symbolic + denominator
  const substitution =
    '=\\frac{' +
    numeric +
    denominator +
    '\\xrightarrow{\\operatorname{ROUND}(\\cdot,' + decimals + ')}' +
    shown
  const error =
    'E_{a,' +
    (i + 1) +
    '}^{(' +
    row.k +
    ')}=' +
    '\\bigl|\\,|' +
    mathNumber(current) +
    '|-|' +
    mathNumber(old) +
    '|\\,\\bigr|' +
    '=\\left|' + mathNumber(Math.abs(current)) + '-' + mathNumber(Math.abs(old)) + '\\right|' +
    '\\xrightarrow{\\operatorname{ROUND}(\\cdot,' + decimals + ')}' + formatEa(row.variableErrors![i])
  return { update, substitution, error }
}

export function toleranceComparison(ea: number, tolerance: number) {
  return mathNumber(ea) + (ea <= tolerance ? '\\le ' : '>') + mathNumber(tolerance)
}
