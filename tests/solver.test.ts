import assert from 'node:assert/strict'
import test from 'node:test'
import { gaussSeidel } from '../src/lib/gaussSeidel'
import { formatEa, formatVariableValue } from '../src/lib/format'
import { variableWork, toleranceComparison } from '../src/lib/iterationFormulas'
import {
  blankForm,
  dominance,
  dominantRowOrder,
  nodalForm,
  numberValue,
  sampleForm,
  validate,
} from '../src/lib/validation'

test('rearranging the example preserves its equations and solution', () => {
  const matrix = [
    [4, -1, -1],
    [-1, 1, 7],
    [-2, 6, 1],
  ]
  const constants = [3, -6, 9]
  const order = dominantRowOrder(matrix)
  assert.deepEqual(order, [0, 2, 1])
  const arranged = order!.map((i) => matrix[i])
  assert.equal(dominance(arranged), 'strict')
  const result = gaussSeidel(
    arranged,
    order!.map((i) => constants[i]),
    0.0001,
    100,
  )
  assert.ok(result.converged)
  assert.deepEqual(result.solution, [1, 2.000001, -1])
  assert.deepEqual(dominantRowOrder(arranged), [0, 1, 2])
})

test('row matching handles tied candidates, zero diagonals and impossible arrangements', () => {
  assert.deepEqual(
    dominantRowOrder([
      [1, 1, 0],
      [4, 0, 0],
      [0, 0, -3],
    ]),
    [1, 0, 2],
  )
  assert.deepEqual(
    dominantRowOrder([
      [0, -2],
      [3, 0],
    ]),
    [1, 0],
  )
  assert.deepEqual(
    dominantRowOrder([
      [1, 1],
      [1, -1],
    ]),
    [0, 1],
  )
  assert.equal(
    dominantRowOrder([
      [3, 1],
      [4, 1],
    ]),
    null,
  )
  assert.equal(
    dominantRowOrder([
      [1, 0],
      [0, 0],
    ]),
    null,
  )
  assert.equal(
    dominantRowOrder([
      [NaN, 1],
      [1, 2],
    ]),
    null,
  )
  const reversed = Array.from({ length: 10 }, (_, i) =>
    Array.from({ length: 10 }, (_, j) => (j === 9 - i ? -10 : 1)),
  )
  assert.deepEqual(
    dominantRowOrder(reversed),
    Array.from({ length: 10 }, (_, i) => 9 - i),
  )
})

test('each sample sweep and individual magnitude change match the expanded equations', () => {
  const form = sampleForm()
  const result = gaussSeidel(
    form.matrix.map((row) => row.map(Number)),
    form.vector.map(Number),
    0.0001,
    100,
  )
  // Independently substitute into x=(12-y-z)/10, y=(13-2x-z)/10, z=(14-2x-2y)/10.
  const expected = [
    [0, 0, 0],
    [1.2, 1.06, 0.948],
    [0.9992, 1.00536, 0.999088],
    [0.999555, 1.00018, 1.000053],
    [0.999977, 0.999999, 1.000005],
    [1, 1, 1],
  ]
  assert.equal(result.reason, 'converged')
  assert.equal(result.iterations, 5)
  assert.equal(result.history.length, expected.length)
  for (const [k, row] of result.history.entries()) {
    assert.equal(row.k, k)
    row.values.forEach((value, i) =>
      assert.ok(Math.abs(value - expected[k][i]) < 1e-14),
    )
    if (k === 0) {
      assert.equal(row.variableErrors, null)
    } else {
      expected[k].forEach((value, i) => {
        const ea = Math.abs(value - expected[k - 1][i])
        assert.ok(Math.abs(row.variableErrors![i] - ea) < 1e-12)
      })
    }
  }
  assert.deepEqual(
    result.solution.map((v) => formatVariableValue(v, 6)),
    ['1.000000', '1.000000', '1.000000'],
  )
})

test('zero vector and nonzero-to-zero changes use magnitude differences', () => {
  assert.deepEqual(
    gaussSeidel(
      [
        [1, 0],
        [0, 1],
      ],
      [0, 0],
      0.1,
      1,
    ).history[1].variableErrors,
    [0, 0],
  )
  const result = gaussSeidel(
    [
      [1, 1],
      [0, 1],
    ],
    [1, 1],
    0.1,
    3,
  )
  assert.deepEqual(result.history[2].variableErrors, [1, 0])
  assert.equal(result.iterations, 3)
  assert.equal(result.converged, true)
})

test('iteration limit and numerical divergence preserve completed rows', () => {
  assert.equal(
    gaussSeidel(
      [
        [1, 0],
        [0, 1],
      ],
      [1, 1],
      0.1,
      1,
    ).reason,
    'limit',
  )
  for (const matrix of [
    [
      [1, 2],
      [2, 1],
    ],
    [
      [1e-320, 0],
      [0, 1],
    ],
  ]) {
    const r = gaussSeidel(matrix, [1, 1], 0.0001, 100)
    assert.equal(r.reason, 'diverged')
    assert.equal(r.history.length, r.iterations + 1)
    assert.ok(
      r.history.every((row) =>
        row.values.every((v) => Number.isFinite(v) && Math.abs(v) <= 1e12),
      ),
    )
  }
})

test('validation identifies offending fields and classifies dominance', () => {
  const f = blankForm()
  assert.equal(Object.keys(validate(f)).length, 12)
  f.size = '11'
  f.matrix[0][0] = '0'
  f.vector[0] = 'oops'
  f.tolerance = '0'
  f.limit = '1.5'
  const errors = validate(f)
  assert.ok(errors.size && errors.tolerance && errors.limit && errors['b-0'])
  assert.match(errors['a-0-0'], /Division by zero/)
  assert.deepEqual(validate(sampleForm()), {})
  assert.equal(numberValue(' -1.5e-2 '), -0.015)
  assert.ok(Number.isNaN(numberValue('0x10')))
  assert.equal(
    dominance([
      [2, 1],
      [1, 2],
    ]),
    'strict',
  )
  assert.equal(
    dominance([
      [1, 1],
      [1, 2],
    ]),
    'weak',
  )
  assert.equal(
    dominance([
      [1, 2],
      [1, 2],
    ]),
    'none',
  )
  assert.equal(
    dominance([
      [NaN, 1],
      [1, 2],
    ]),
    'incomplete',
  )
})
test('worked equations substitute this sweep on the left and the previous sweep on the right', () => {
  const r = gaussSeidel(
    [
      [10, -2, 1],
      [2, 10, 1],
      [2, 2, 10],
    ],
    [12, 13, 14],
    0.0001,
    2,
    2,
  )
  const [initial, first, second] = r.history
  const work = variableWork([2, 10, 1], 13, 1, second, first, 2)
  assert.equal(
    work.update,
    'x_{2}^{(2)}=\\frac{13-2\\cdot x_{1}^{(2)}-1\\cdot x_{3}^{(1)}}{10}',
  )
  assert.equal(
    work.substitution,
    '=\\frac{13-2\\cdot ' +
      second.values[0] +
      '-1\\cdot ' +
      first.values[2] +
      '}{10}\\xrightarrow{\\operatorname{ROUND}(\\cdot,2)}' +
      formatVariableValue(second.values[1], 2),
  )
  assert.ok(work.error.includes(String(first.values[1])))
  assert.ok(
    variableWork([10, -2, 1], 12, 0, first, initial, 6).substitution.includes(
      '\\left(-2\\right)',
    ),
  )
  assert.equal(toleranceComparison(0.01, 0.01), '0.01\\le 0.01')
  assert.equal(toleranceComparison(0.011, 0.01), '0.011>0.01')
})

test('tiny errors stay visible in ordinary decimal notation', () => {
  assert.equal(formatEa(2.352e-7), '0.0000002352')
  assert.equal(formatEa(1e-10), '0.0000000001')
  assert.equal(formatEa(Number.MIN_VALUE), '0.' + '0'.repeat(323) + '5')
  assert.equal(formatEa(0.00002578), '0.00002578')
  assert.equal(formatEa(0), '0')
  assert.equal(formatEa(null), '—')
})

test('worksheet rounding chooses the nearest decimal, with ties away from zero', () => {
  assert.equal(formatVariableValue(1.231, 2), '1.23')
  assert.equal(formatVariableValue(-1.231, 2), '-1.23')
  assert.equal(formatVariableValue(1.235, 2), '1.24')
  assert.equal(formatVariableValue(-1.235, 2), '-1.24')
  assert.equal(formatVariableValue(1.1, 2), '1.10')
  assert.equal(formatVariableValue(1.13, 2), '1.13')
  assert.equal(formatVariableValue(-1.001, 0), '-1')
  assert.equal(formatVariableValue(-0, 2), '0.00')
  assert.equal(formatVariableValue(-1e-20, 15), '0.000000000000000')
  assert.equal(formatVariableValue(999.999, 2), '1000.00')
})

test('a sign flip compares magnitudes, and equality satisfies the tolerance', () => {
  const result = gaussSeidel(
    [
      [1, -1],
      [0, 1],
    ],
    [-1, 2],
    0.0001,
    5,
  )
  assert.deepEqual(result.history[1].values, [-1, 2])
  assert.deepEqual(result.history[2].values, [1, 2])
  assert.deepEqual(result.history[2].variableErrors, [0, 0])
  assert.ok(
    variableWork(
      [1, -1],
      -1,
      0,
      result.history[2],
      result.history[1],
      6,
    ).error.includes('|1|-|-1|'),
  )
  assert.equal(
    gaussSeidel(
      [
        [1, 0],
        [0, 1],
      ],
      [0.125, -0.125],
      0.125,
      1,
    ).reason,
    'converged',
  )
})

test('the nodal worksheet meets all three tolerances on the sixth sweep', () => {
  const form = nodalForm()
  const result = gaussSeidel(
    form.matrix.map((row) => row.map(Number)),
    form.vector.map(Number),
    0.0001,
    100,
  )
  assert.equal(result.iterations, 6)
  const second = result.history[2]
  assert.deepEqual(second.values.map(v => formatVariableValue(v, 2)), ['0.94', '1.98', '-1.01'])
  assert.deepEqual(second.variableErrors!.map(ea => formatEa(ea, 2)), ['0.19', '0.23', '0.01'])
  assert.equal(formatEa(result.history[5].variableErrors![0], 2), '0.00')
  assert.ok(result.history[5].variableErrors![0] > result.tolerance)
  assert.deepEqual(result.history.map(row => [...row.values, ...(row.variableErrors ?? [])]), [
    [0, 0, 0],
    [0.75, 1.75, -1, 0.75, 1.75, 1],
    [0.9375, 1.979167, -1.005952, 0.1875, 0.229167, 0.005952],
    [0.993304, 1.99876, -1.000779, 0.055804, 0.019593, 0.005173],
    [0.999495, 1.999962, -1.000067, 0.006191, 0.001202, 0.000712],
    [0.999974, 2.000003, -1.000004, 0.000479, 0.000041, 0.000063],
    [1, 2.000001, -1, 0.000026, 0.000002, 0.000004],
  ])
  assert.deepEqual(
    result.history[5].variableErrors!.map((v) => v <= 0.0001),
    [false, true, true],
  )
  assert.deepEqual(
    result.history[6].variableErrors!.map((v) => v.toFixed(6)),
    ['0.000026', '0.000002', '0.000004'],
  )
})
