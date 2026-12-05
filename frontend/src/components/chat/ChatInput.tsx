import { Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Spinner } from '../ui/Spinner.tsx'

type ChatInputProps = {
  busy: boolean
  onSubmit: (question: string) => void
}

export function ChatInput({ busy, onSubmit }: ChatInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const element = textareaRef.current
    if (!element) return
    element.style.height = '0px'
    element.style.height = `${Math.min(element.scrollHeight, 160)}px`
  }, [value])

  function submit() {
    const question = value.trim()
    if (!question || busy) return
    onSubmit(question)
    setValue('')
  }

  const canSend = value.trim().length > 0 && !busy

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <label htmlFor="chat-input" className="sr-only">
        Message
      </label>
      <div className="flex items-end gap-2 rounded-xl border border-line bg-elevated px-3 py-2 focus-within:border-accent/70">
        <textarea
          id="chat-input"
          ref={textareaRef}
          rows={1}
          value={value}
          placeholder="Ask about your documents"
          aria-label="Message"
          enterKeyHint="send"
          className="max-h-40 min-h-10 w-full resize-none bg-transparent py-1.5 text-[15px] leading-relaxed text-ink placeholder:text-faint"
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              submit()
            }
          }}
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label={busy ? 'Generating an answer' : 'Send message'}
          className="mb-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-strong text-white transition-colors hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-faint"
        >
          {busy ? <Spinner className="size-4" /> : <Send className="size-4" aria-hidden="true" />}
        </button>
      </div>
    </form>
  )
}
