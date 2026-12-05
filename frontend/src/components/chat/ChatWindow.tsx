import { useEffect, useRef } from 'react'
import type { ChatMessage as ChatMessageModel } from '../../types/index.ts'
import { ChatInput } from './ChatInput.tsx'
import { ChatMessage } from './ChatMessage.tsx'
import { TypingIndicator } from './TypingIndicator.tsx'
import { WelcomeScreen } from './WelcomeScreen.tsx'
import { cx } from '../../utils/cx.ts'

type ChatWindowProps = {
  messages: ChatMessageModel[]
  busy: boolean
  documentCount: number
  libraryReady: boolean
  onAsk: (question: string) => void
  onUpload: () => void
}

export function ChatWindow({
  messages,
  busy,
  documentCount,
  libraryReady,
  onAsk,
  onUpload,
}: ChatWindowProps) {
  const endRef = useRef<HTMLDivElement>(null)
  const hasMessages = messages.length > 0

  useEffect(() => {
    if (!hasMessages && !busy) return
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, busy, hasMessages])

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div
          className={cx(
            'mx-auto flex w-full max-w-3xl flex-col px-4 py-6 sm:px-6',
            !hasMessages && 'min-h-full justify-center',
          )}
        >
          {hasMessages ? (
            <div className="flex flex-col gap-6">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
            </div>
          ) : (
            <WelcomeScreen
              documentCount={documentCount}
              libraryReady={libraryReady}
              busy={busy}
              onPrompt={onAsk}
              onUpload={onUpload}
            />
          )}
          {busy && <TypingIndicator />}
          <div ref={endRef} />
        </div>
      </div>
      <div className="shrink-0 border-t border-line px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto w-full max-w-3xl">
          <ChatInput busy={busy} onSubmit={onAsk} />
          <p className="mt-2 text-center text-[11px] text-faint">
            Answers are grounded in your uploaded documents.
          </p>
        </div>
      </div>
    </div>
  )
}
