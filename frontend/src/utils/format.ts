import type { DocumentStatus } from '../types/index.ts'

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes == null || !Number.isFinite(bytes) || bytes < 0) return ''
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit += 1
  }
  const digits = value >= 10 || unit === 0 ? 0 : 1
  return `${value.toFixed(digits)} ${units[unit]}`
}

export function formatUploadedAt(value: string | null | undefined): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const now = new Date()
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  })
}

export function formatScore(score: number | null | undefined): string | null {
  if (score == null || !Number.isFinite(score)) return null
  return score.toFixed(2)
}

const STATUS_LABELS: Record<DocumentStatus, string> = {
  UPLOADING: 'Uploading',
  PROCESSING: 'Processing',
  READY: 'Ready',
  FAILED: 'Failed',
}

export function documentStatusLabel(status: string | null | undefined): string | null {
  if (!status) return null
  if (status in STATUS_LABELS) return STATUS_LABELS[status as DocumentStatus]
  return status
}

export function documentStatusTone(
  status: string | null | undefined,
): 'neutral' | 'progress' | 'ready' | 'failed' {
  switch (status) {
    case 'UPLOADING':
    case 'PROCESSING':
      return 'progress'
    case 'READY':
      return 'ready'
    case 'FAILED':
      return 'failed'
    default:
      return 'neutral'
  }
}

export function plural(count: number, noun: string): string {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}
