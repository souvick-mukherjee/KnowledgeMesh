import { Spinner } from '../ui/Spinner.tsx'

export function TypingIndicator() {
  return (
    <div className="mt-2 flex items-center gap-2 text-sm text-muted" role="status" aria-live="polite">
      <Spinner className="size-3.5" />
      <span>Generating an answer…</span>
    </div>
  )
}
