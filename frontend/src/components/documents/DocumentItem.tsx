import { FileText } from 'lucide-react'
import type { DocumentSummary } from '../../types/index.ts'
import { cx } from '../../utils/cx.ts'
import {
  documentStatusLabel,
  documentStatusTone,
  formatBytes,
  formatUploadedAt,
} from '../../utils/format.ts'

const TONE_CLASS = {
  neutral: 'text-faint',
  progress: 'text-accent',
  ready: 'text-ok',
  failed: 'text-danger',
} as const

export function DocumentItem({ document }: { document: DocumentSummary }) {
  const name = document.fileName?.trim() || 'Untitled document'
  const meta = [formatBytes(document.fileSize), formatUploadedAt(document.uploadedAt)]
    .filter(Boolean)
    .join(' · ')
  const label = documentStatusLabel(document.status)
  const tone = documentStatusTone(document.status)

  return (
    <li className="flex items-start gap-2.5 px-3 py-2">
      <FileText className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-ink" title={name}>
          {name}
        </p>
        {meta && <p className="truncate text-xs text-faint">{meta}</p>}
      </div>
      {label && (
        <span className={cx('mt-0.5 shrink-0 text-[11px]', TONE_CLASS[tone])}>{label}</span>
      )}
    </li>
  )
}
