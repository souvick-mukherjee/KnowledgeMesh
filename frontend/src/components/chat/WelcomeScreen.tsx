import { Button } from '../ui/Button.tsx'
import { MeshMark } from '../layout/MeshMark.tsx'
import { plural } from '../../utils/format.ts'

const PROMPTS = [
  'Summarise my uploaded documents.',
  'What are the key concepts discussed?',
  'Find information about a specific topic.',
  'Compare the important findings across documents.',
]

type WelcomeScreenProps = {
  documentCount: number
  libraryReady: boolean
  busy: boolean
  onPrompt: (prompt: string) => void
  onUpload: () => void
}

export function WelcomeScreen({
  documentCount,
  libraryReady,
  busy,
  onPrompt,
  onUpload,
}: WelcomeScreenProps) {
  return (
    <div className="mx-auto w-full max-w-xl">
      <MeshMark className="size-10" />
      <h1 className="mt-5 text-4xl font-semibold tracking-tight text-ink">KnowledgeMesh</h1>
      <p className="mt-2 text-base text-muted">Your documents. One conversation away.</p>

      {libraryReady && documentCount === 0 && (
        <div className="mt-6 rounded-lg border border-dashed border-line px-4 py-3">
          <p className="text-sm text-muted">
            Upload a PDF before asking questions. Answers are drawn from your document library.
          </p>
          <Button variant="primary" className="mt-3" onClick={onUpload}>
            Upload a document
          </Button>
        </div>
      )}

      {libraryReady && documentCount > 0 && (
        <p className="mt-4 text-sm text-faint">
          Asking across {plural(documentCount, 'document')} in your library.
        </p>
      )}

      <div className="mt-8 grid gap-2 sm:grid-cols-2">
        {PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={busy}
            onClick={() => onPrompt(prompt)}
            className="rounded-lg border border-line bg-elevated/70 px-3 py-2.5 text-left text-sm text-muted transition-colors hover:border-accent/40 hover:text-ink disabled:opacity-40"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  )
}
