import type { Components } from 'react-markdown'
import Markdown from 'react-markdown'
import type { ChatMessage as ChatMessageModel } from '../../types/index.ts'
import { MeshMark } from '../layout/MeshMark.tsx'
import { SourceReferences } from './SourceReferences.tsx'

const markdownComponents: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer noopener">
      {children}
    </a>
  ),
  img: ({ alt }) => (alt ? <span className="text-muted">[{alt}]</span> : null),
}

export function ChatMessage({ message }: { message: ChatMessageModel }) {
  if (message.role === 'user') {
    return (
      <div className="message-enter flex justify-end">
        <div className="max-w-[85%] rounded-lg bg-accent-strong/15 px-3.5 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap text-ink">
          {message.content}
        </div>
      </div>
    )
  }

  if (message.role === 'error') {
    return (
      <div className="message-enter" role="alert">
        <p className="rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
          {message.content}
        </p>
      </div>
    )
  }

  return (
    <article className="message-enter" aria-live="polite">
      <div className="mb-2 flex items-center gap-2 text-xs text-faint">
        <MeshMark className="size-4" />
        <span>KnowledgeMesh</span>
      </div>
      <div className="prose-chat text-[15px] leading-relaxed text-ink">
        <Markdown components={markdownComponents}>{message.content}</Markdown>
      </div>
      {message.sources && message.sources.length > 0 && (
        <SourceReferences sources={message.sources} />
      )}
    </article>
  )
}
