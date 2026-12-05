import { formatBytes } from './format.ts'

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024

export function validatePdf(file: File): string | null {
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    return 'Only PDF files can be uploaded.'
  }
  if (file.size === 0) {
    return 'That file is empty.'
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `That PDF is larger than the ${formatBytes(MAX_UPLOAD_BYTES)} upload limit.`
  }
  return null
}
