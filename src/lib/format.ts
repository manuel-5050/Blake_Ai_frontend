// Small helpers for showing values from the API.

// The API sends money as text such as "0.0420".
export function formatCost(value: string | number): string {
  const n = Number(value)
  return Number.isFinite(n) ? '$' + n.toFixed(4) : '$0.0000'
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

// Whole-dollar-and-cents amount, for budgets and limits.
export function formatUsd(value: string | number | null | undefined): string {
  const n = Number(value)
  return Number.isFinite(n) ? '$' + n.toFixed(2) : '-'
}
