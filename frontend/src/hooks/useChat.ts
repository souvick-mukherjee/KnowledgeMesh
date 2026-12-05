import { useCallback, useRef, useState } from 'react'
import { askQuestion } from '../services/chatService.ts'
import { getErrorMessage } from '../services/api.ts'
import type { ChatMessage } from '../types/index.ts'
import { presentAnswer } from '../utils/answer.ts'

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [asking, setAsking] = useState(false)
  const askingRef = useRef(false)
  const requestRef = useRef(0)

  const ask = useCallback(async (question: string) => {
    const trimmed = question.trim()
    if (!trimmed || askingRef.current) return

    const request = ++requestRef.current
    askingRef.current = true
    setAsking(true)
    setMessages((current) => [
      ...current,
      { id: createId(), role: 'user', content: trimmed },
    ])

    try {
      const response = await askQuestion(trimmed)
      if (request !== requestRef.current) return
      const answer = presentAnswer(response.answer ?? '')
      setMessages((current) => [
        ...current,
        {
          id: createId(),
          role: 'assistant',
          content: answer.length > 0 ? answer : 'The assistant returned an empty response.',
          sources: response.sources ?? [],
        },
      ])
    } catch (caught) {
      if (request !== requestRef.current) return
      setMessages((current) => [
        ...current,
        {
          id: createId(),
          role: 'error',
          content: getErrorMessage(caught, 'The assistant could not answer that question.'),
        },
      ])
    } finally {
      if (request === requestRef.current) {
        askingRef.current = false
        setAsking(false)
      }
    }
  }, [])

  const reset = useCallback(() => {
    requestRef.current += 1
    askingRef.current = false
    setAsking(false)
    setMessages([])
  }, [])

  return { messages, asking, ask, reset }
}
