export type SystemForm = {
  size: string
  matrix: string[][]
  vector: string[]
  tolerance: string
  limit: string
}

export function blankForm(n = 3): SystemForm {
  return {
    size: String(n),
    matrix: Array.from({ length: n }, () => Array<string>(n).fill('')),
    vector: Array<string>(n).fill(''),
    tolerance: '0.0001',
    limit: '100',
  }
}

export function sampleForm(): SystemForm {
  return {
    ...blankForm(),
    matrix: [
      ['10', '1', '1'],
      ['2', '10', '1'],
      ['2', '2', '10'],
    ],
    vector: ['12', '13', '14'],
  }
}

export function nodalForm(): SystemForm {
  return {
    ...blankForm(),
    matrix: [
      ['4', '-1', '-1'],
      ['-2', '6', '1'],
      ['-1', '1', '7'],
    ],
    vector: ['3', '9', '-6'],
  }
}

export function numberValue(text: string) {
  const value = text.trim()
  return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/.test(value)
    ? Number(value)
    : NaN
}

function otherMagnitudes(row: number[], diagonalColumn: number) {
  let sum = 0
  for (let j = 0; j < row.length; j++) {
    if (j !== diagonalColumn) sum += Math.abs(row[j])
  }
  return sum
}

// Dominance is a row-by-row condition. Equality gives weak dominance.
export function dominance(
  matrix: number[][],
): 'strict' | 'weak' | 'none' | 'incomplete' {
  if (matrix.some((row) => row.some((value) => !Number.isFinite(value))))
    return 'incomplete'
  let strict = true
  for (let i = 0; i < matrix.length; i++) {
    const sum = otherMagnitudes(matrix[i], i)
    if (Math.abs(matrix[i][i]) < sum) return 'none'
    if (Math.abs(matrix[i][i]) === sum) strict = false
  }
  return strict ? 'strict' : 'weak'
}

// Return the original equation index for each new row. Backtrack on ties so an
// eligible equation is not taken away from a column that has no alternative.
export function dominantRowOrder(matrix: number[][]): number[] | null {
  const n = matrix.length
  if (
    !n ||
    matrix.some((row) => row.length !== n || !row.every(Number.isFinite))
  )
    return null
  const candidates = matrix.map((row) =>
    row.map((value, j) => {
      const magnitude = Math.abs(value)
      return magnitude > 0 && magnitude >= otherMagnitudes(row, j)
    }),
  )
  const order = Array.from({ length: n }, (_, i) => i)
  if (order.every((i) => candidates[i][i])) return order
  const used = Array<boolean>(n).fill(false)
  function assign(column: number): boolean {
    if (column === n) return true
    for (let row = 0; row < n; row++) {
      if (used[row] || !candidates[row][column]) continue
      used[row] = true
      order[column] = row
      if (assign(column + 1)) return true
      used[row] = false
    }
    return false
  }
  return assign(0) ? order : null
}

export function validate(form: SystemForm) {
  const errors: Record<string, string> = {}
  const n = numberValue(form.size)
  if (!Number.isInteger(n) || n < 2 || n > 10 || n !== form.matrix.length)
    errors.size = 'Choose a whole-number matrix size from 2 to 10.'
  function checkCell(text: string, key: string, diagonal = false) {
    const value = numberValue(text)
    if (!Number.isFinite(value))
      errors[key] = 'Enter a finite number in each highlighted field.'
    else if (diagonal && value === 0)
      errors[key] = 'Division by zero: a_ii cannot be 0 for Gauss-Seidel.'
  }
  form.matrix.forEach((row, i) =>
    row.forEach((cell, j) => checkCell(cell, 'a-' + i + '-' + j, i === j)),
  )
  form.vector.forEach((cell, i) => checkCell(cell, 'b-' + i))
  const tolerance = numberValue(form.tolerance)
  if (!Number.isFinite(tolerance) || tolerance <= 0)
    errors.tolerance = 'Tolerance must be a finite number greater than zero.'
  const limit = numberValue(form.limit)
  if (!Number.isSafeInteger(limit) || limit <= 0)
    errors.limit =
      'Maximum iterations must be a positive, safely representable integer.'
  return errors
}
