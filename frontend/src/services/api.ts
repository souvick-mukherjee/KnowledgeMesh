import axios from 'axios'

const configured = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '')

export const API_BASE_URL =
  configured && configured.length > 0 ? configured : 'http://localhost:8080'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
})

const GENERIC_MESSAGES = new Set([
  'No message available',
  'Internal Server Error',
  'Bad Request',
  'Payload Too Large',
  'Content Too Large',
])

export function isOfflineError(error: unknown): boolean {
  return axios.isAxiosError(error) && !error.response
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Larger documents and answers can take a few minutes.'
    }
    if (!error.response) {
      return 'Cannot reach the KnowledgeMesh server. Check that it is running on port 8080.'
    }
    const serverMessage = readServerMessage(error.response.data)
    if (error.response.status === 413) {
      return serverMessage ?? 'That PDF is larger than the 25 MB upload limit.'
    }
    if (serverMessage && !GENERIC_MESSAGES.has(serverMessage) && serverMessage.length < 240) {
      return serverMessage
    }
    return fallback
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }
  return fallback
}

function readServerMessage(data: unknown): string | null {
  if (!data) return null
  if (typeof data === 'string') {
    const trimmed = data.trim()
    return trimmed.length > 0 ? trimmed : null
  }
  if (typeof data === 'object') {
    const record = data as Record<string, unknown>
    for (const key of ['message', 'detail']) {
      const value = record[key]
      if (typeof value === 'string') {
        const trimmed = value.trim()
        if (trimmed.length > 0) return trimmed
      }
    }
  }
  return null
}
