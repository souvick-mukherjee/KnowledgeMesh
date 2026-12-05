import type { DocumentSummary, UploadDocumentResponse } from '../types/index.ts'
import { api } from './api.ts'

export async function listDocuments(): Promise<DocumentSummary[]> {
  const response = await api.get<DocumentSummary[]>('/api/documents', {
    timeout: 20_000,
  })
  return response.data ?? []
}

export async function uploadDocument(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<UploadDocumentResponse> {
  const body = new FormData()
  body.append('file', file)
  const response = await api.post<UploadDocumentResponse>('/api/documents/upload', body, {
    timeout: 600_000,
    onUploadProgress: (event) => {
      if (!onProgress || !event.total) return
      const percent = Math.min(100, Math.round((event.loaded / event.total) * 100))
      onProgress(percent)
    },
  })
  return response.data
}
