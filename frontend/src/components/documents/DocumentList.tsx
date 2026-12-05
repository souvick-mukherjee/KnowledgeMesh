import type { DocumentSummary } from '../../types/index.ts'
import { Button } from '../ui/Button.tsx'
import { Spinner } from '../ui/Spinner.tsx'
import { DocumentItem } from './DocumentItem.tsx'

type DocumentListProps = {
  documents: DocumentSummary[]
  loading: boolean
  error: string | null
  pendingFileName: string | null
  onRetry: () => void
  onUpload: () => void
}

export function DocumentList({
  documents,
  loading,
  error,
  pendingFileName,
  onRetry,
  onUpload,
}: DocumentListProps) {
  const pendingVisible =
    pendingFileName != null &&
    !documents.some((document) => document.fileName === pendingFileName)

  if (loading && documents.length === 0) {
    return (
      <div className="space-y-2 px-3" aria-busy="true" aria-label="Loading documents">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="h-10 animate-pulse rounded-md bg-white/5" />
        ))}
      </div>
    )
  }

  if (!loading && error && documents.length === 0) {
    return (
      <div className="px-3 py-2">
        <p className="text-xs leading-relaxed text-danger">{error}</p>
        <Button variant="link" className="mt-2" onClick={onRetry}>
          Retry
        </Button>
      </div>
    )
  }

  if (!loading && documents.length === 0 && !pendingVisible) {
    return (
      <div className="px-3 py-2">
        <p className="text-xs leading-relaxed text-faint">
          No documents yet. Upload a PDF to build your library.
        </p>
        <Button variant="link" className="mt-2" onClick={onUpload}>
          Upload a PDF
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      {error && documents.length > 0 && (
        <div className="mb-2 px-3">
          <p className="text-xs text-danger">{error}</p>
          <Button variant="link" className="mt-1" onClick={onRetry}>
            Retry
          </Button>
        </div>
      )}
      <ul aria-label="Uploaded documents">
        {pendingVisible && pendingFileName && (
          <li className="flex items-center gap-2.5 px-3 py-2">
            <Spinner className="size-4 text-accent" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-ink">{pendingFileName}</p>
              <p className="text-xs text-faint">Uploading</p>
            </div>
          </li>
        )}
        {documents.map((document) => (
          <DocumentItem key={document.id} document={document} />
        ))}
      </ul>
    </div>
  )
}
