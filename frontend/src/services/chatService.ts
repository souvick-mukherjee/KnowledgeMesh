import type { RagResponse } from '../types/index.ts'
import { api } from './api.ts'

export async function askQuestion(question: string): Promise<RagResponse> {
  const response = await api.get<RagResponse>('/api/chat', {
    params: { question },
    timeout: 330_000,
  })
  return response.data
}
