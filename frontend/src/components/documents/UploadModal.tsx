import { Check, FileText } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { getErrorMessage } from '../../services/api.ts'
import { uploadDocument } from '../../services/documentService.ts'
import { cx } from '../../utils/cx.ts'
import { formatBytes, plural } from '../../utils/format.ts'
import { validatePdf } from '../../utils/files.ts'
import { Button } from '../ui/Button.tsx'
import { Modal } from '../ui/Modal.tsx'
import { Spinner } from '../ui/Spinner.tsx'

type UploadPhase = 'idle' | 'uploading' | 'processing' | 'success' | 'error'

type UploadModalProps = {
  open: boolean
  existingIds: number[]
  onClose: () => void
  onUploaded: () => Promise<void> | void
  onPendingChange: (fileName: string | null) => void
}

export function UploadModal({
  open,
  existingIds,
  onClose,
  onUploaded,
  onPendingChange,
}: UploadModalProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [phase, setPhase] = useState<UploadPhase>('idle')
  const [progress, setProgress] = useState(0)
  const [message, setMessage] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const dragDepth = useRef(0)

  useEffect(() => {
    if (open) return
    setFile(null)
    setPhase('idle')
    setProgress(0)
    setMessage(null)
    setDragging(false)
  }, [open])

  const busy = phase === 'uploading' || phase === 'processing'

  function chooseFile(next: File | null) {
    if (!next) return
    const problem = validatePdf(next)
    setFile(problem ? null : next)
    setPhase(problem ? 'error' : 'idle')
    setMessage(problem)
    setProgress(0)
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null
    event.target.value = ''
    if (!selected) return
    chooseFile(selected)
  }

  async function startUpload() {
    if (!file || busy) return
    const problem = validatePdf(file)
    if (problem) {
      setPhase('error')
      setMessage(problem)
      return
    }

    const knownIds = new Set(existingIds)
    setPhase('uploading')
    setProgress(0)
    setMessage(null)
    onPendingChange(file.name)

    try {
      const result = await uploadDocument(file, (percent) => {
        setProgress(percent)
        if (percent >= 100) setPhase('processing')
      })
      try {
        await onUploaded()
      } catch {
        // The PDF is already stored. A failed refresh is shown in the library.
      }
      const duplicate = knownIds.has(result.documentId)
      setPhase('success')
      setMessage(
        duplicate
          ? 'This PDF is already in your library.'
          : `Ready. Indexed ${plural(result.chunkCount, 'chunk')}.`,
      )
    } catch (caught) {
      setPhase('error')
      setMessage(getErrorMessage(caught, 'The PDF could not be uploaded.'))
    } finally {
      onPendingChange(null)
    }
  }

  return (
    <Modal open={open} title="Upload a document" onClose={onClose} closeDisabled={busy}>
      <p className="text-sm text-muted">
        Add a PDF to your library. KnowledgeMesh extracts the text, indexes it, and uses it to
        answer questions.
      </p>

      <div
        className={cx(
          'mt-4 rounded-lg border border-dashed px-4 py-6 text-center transition-colors',
          dragging ? 'border-accent bg-accent/5' : 'border-line bg-canvas/40',
        )}
        onDragEnter={(event) => {
          event.preventDefault()
          dragDepth.current += 1
          setDragging(true)
        }}
        onDragOver={(event) => {
          event.preventDefault()
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          dragDepth.current = Math.max(0, dragDepth.current - 1)
          if (dragDepth.current === 0) setDragging(false)
        }}
        onDrop={(event) => {
          event.preventDefault()
          dragDepth.current = 0
          setDragging(false)
          if (busy) return
          const dropped = event.dataTransfer.files
          if (dropped.length > 1) {
            setFile(null)
            setPhase('error')
            setMessage('Upload one PDF at a time.')
            return
          }
          chooseFile(dropped[0] ?? null)
        }}
      >
        <label className="block cursor-pointer">
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            aria-label="Choose a PDF"
            disabled={busy}
            onChange={onInputChange}
          />
          <span className="text-sm text-ink">Drop a PDF here, or browse</span>
          <span className="mt-1 block text-xs text-faint">PDF only, up to 25 MB</span>
        </label>
      </div>

      {file && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-line bg-canvas/50 px-3 py-2">
          <FileText className="size-4 shrink-0 text-muted" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-ink">{file.name}</p>
            <p className="text-xs text-faint">{formatBytes(file.size)}</p>
          </div>
        </div>
      )}

      {busy && (
        <div className="mt-3">
          <div
            className="h-1 overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={phase === 'uploading' ? progress : undefined}
            aria-label={phase === 'processing' ? 'Processing document' : 'Uploading document'}
          >
            <div
              className={cx('h-full bg-accent', phase === 'processing' && 'w-full animate-pulse')}
              style={phase === 'uploading' ? { width: `${progress}%` } : undefined}
            />
          </div>
          <p className="mt-2 text-xs text-muted">
            {phase === 'processing'
              ? 'Reading the PDF and creating embeddings. Larger files can take a minute.'
              : `Uploading ${progress}%`}
          </p>
        </div>
      )}

      {message && phase === 'error' && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {message}
        </p>
      )}

      {message && phase === 'success' && (
        <p role="status" className="mt-3 flex items-start gap-2 text-sm text-ok">
          <Check className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </p>
      )}

      <div className="mt-5 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose} disabled={busy}>
          {phase === 'success' ? 'Close' : 'Cancel'}
        </Button>
        {phase === 'success' ? (
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        ) : (
          <Button variant="primary" onClick={() => void startUpload()} disabled={!file || busy}>
            {busy && <Spinner className="size-3.5" />}
            {busy ? 'Working' : 'Upload'}
          </Button>
        )}
      </div>
    </Modal>
  )
}
