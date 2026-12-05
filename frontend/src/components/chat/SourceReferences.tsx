import { FileText } from 'lucide-react'
import type { RagSource } from '../../types/index.ts'
import { formatScore } from '../../utils/format.ts'

export function SourceReferences({ sources }: { sources: RagSource[] }) {
  if (sources.length === 0) return null

  return (
    <section className="mt-4 border-t border-line pt-3" aria-label="Sources">
      <h3 className="text-[11px] font-medium tracking-[0.14em] text-faint uppercase">Sources</h3>
      <ul className="mt-2 flex flex-col gap-1.5">
        {sources.map((source, index) => {
          const name = source.documentName?.trim() || 'Untitled document'
          const details = [name]
          if (source.pageNumber != null) details.push(`Page ${source.pageNumber}`)
          if (source.chunkIndex != null) details.push(`Chunk ${source.chunkIndex}`)
          const score = formatScore(source.score)

          return (
            <li
              key={`${source.sourceNumber ?? 'source'}-${source.documentId ?? 'doc'}-${source.chunkIndex ?? index}-${index}`}
              className="flex items-start gap-2 text-sm text-muted"
            >
              {source.sourceNumber != null && (
                <span className="mt-0.5 shrink-0 font-mono text-[11px] text-faint">
                  [{source.sourceNumber}]
                </span>
              )}
              <FileText className="mt-0.5 size-3.5 shrink-0 text-faint" aria-hidden="true" />
              <span className="min-w-0 flex-1 leading-snug">{details.join(' · ')}</span>
              {score && (
                <span className="shrink-0 font-mono text-[11px] text-faint" title="Similarity score">
                  {score}
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
