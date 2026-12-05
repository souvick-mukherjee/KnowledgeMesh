export type DocumentStatus = 'UPLOADING' | 'PROCESSING' | 'READY' | 'FAILED'

export interface DocumentSummary {
  id: number
  fileName: string | null
  fileSize: number | null
  contentType: string | null
  status: DocumentStatus | string | null
  uploadedAt: string | null
}

export interface UploadDocumentResponse {
  documentId: number
  chunkCount: number
}

export interface RagSource {
  sourceNumber: number | null
  documentId: number | null
  documentName: string | null
  pageNumber: number | null
  chunkIndex: number | null
  score: number | null
}

export interface RagResponse {
  answer: string | null
  sources: RagSource[] | null
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'error'
  content: string
  sources?: RagSource[]
}
