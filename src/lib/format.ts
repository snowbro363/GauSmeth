export const decimalPlaces = Array.from({ length: 16 }, (_, places) => places)
export const worksheetPlaces = 6

const worksheetFormats = decimalPlaces.map(
  (places) =>
    new Intl.NumberFormat('en-US', {
      useGrouping: false,
      minimumFractionDigits: places,
      maximumFractionDigits: places,
      roundingMode: 'halfExpand',
      signDisplay: 'negative',
    }),
)

export function formatVariableValue(value: number, places: number) {
  // Normalize arithmetic noise near decimal ties to spreadsheet precision.
  return worksheetFormats[places].format(Number(value.toPrecision(15)))
}

export function worksheetRound(value: number, places: number) {
  return Number(formatVariableValue(value, places))
}

export function variable(i: number) {
  return (
    'x' + String(i + 1).replace(/\d/g, (digit) => '₀₁₂₃₄₅₆₇₈₉'[Number(digit)])
  )
}

const plainDecimal = new Intl.NumberFormat('en-US', {
  useGrouping: false,
  maximumSignificantDigits: 21,
})

export function formatDecimal(value: number) {
  return plainDecimal.format(value)
}

export function formatEa(value: number | null, places?: number) {
  if (value === null) return '—'
  if (!Number.isFinite(value)) return '∞'
  return places === undefined ? formatDecimal(value) : formatVariableValue(value, places)
}
