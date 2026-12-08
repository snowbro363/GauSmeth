import { worksheetPlaces, worksheetRound } from './format'

export interface Iteration {
  k: number
  values: number[]
  variableErrors: number[] | null
}

export interface Solution {
  solution: number[]
  iterations: number
  converged: boolean
  reason: 'converged' | 'limit' | 'diverged'
  tolerance: number
  history: Iteration[]
}

export function gaussSeidel(
  matrix: number[][],
  b: number[],
  tolerance: number,
  limit: number,
  places = worksheetPlaces,
): Solution {
  const n = b.length
  const x = Array<number>(n).fill(0)
  const history: Iteration[] = [
    { k: 0, values: x.slice(), variableErrors: null },
  ]
  function finish(reason: Solution['reason']): Solution {
    const last = history[history.length - 1]
    return {
      solution: last.values.slice(),
      iterations: last.k,
      converged: reason === 'converged',
      reason,
      tolerance,
      history,
    }
  }
  for (let k = 1; k <= limit; k++) {
    let allWithinTolerance = true
    const variableErrors: number[] = []
    for (let i = 0; i < n; i++) {
      const old = x[i]
      let remainder = b[i]
      // Earlier entries already contain this sweep's updates, later entries still hold the previous sweep.
      for (let j = 0; j < n; j++) if (j !== i) remainder -= matrix[i][j] * x[j]
      const update = remainder / matrix[i][i]
      if (!Number.isFinite(update) || Math.abs(update) > 1e12)
        return finish('diverged')
      x[i] = worksheetRound(update, places)
      // The worksheet compares the magnitudes of successive values, including across a sign change.
      const ea = worksheetRound(Math.abs(Math.abs(x[i]) - Math.abs(old)), places)
      variableErrors.push(ea)
      if (ea > tolerance) allWithinTolerance = false
    }
    history.push({ k, values: x.slice(), variableErrors })
    if (allWithinTolerance) return finish('converged')
  }
  return finish('limit')
}
