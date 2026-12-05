import { STAGES } from '../db/index.js'

export function daysBetween(isoFrom, isoTo = new Date().toISOString()) {
  if (!isoFrom) return null
  const from = new Date(isoFrom)
  const to = new Date(isoTo)
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null
  const ms = to.setHours(0, 0, 0, 0) - from.setHours(0, 0, 0, 0)
  return Math.max(0, Math.round(ms / 86_400_000))
}

export function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function todayInput() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function toDateInput(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function fromDateInput(value) {
  if (!value) return ''
  const d = new Date(`${value}T00:00:00`)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString()
}

export function isValidUrl(value) {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function needsAppliedDate(status, current) {
  if (STAGES.indexOf(status) >= STAGES.indexOf('Applied') && status !== 'Closed') return true
  return Boolean(current)
}
