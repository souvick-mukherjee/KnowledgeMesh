import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage, isOfflineError } from '../services/api.ts'
import { listDocuments } from '../services/documentService.ts'
import type { DocumentSummary } from '../types/index.ts'

export function useDocuments() {
  const [documents, setDocuments] = useState<DocumentSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [offline, setOffline] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const next = await listDocuments()
      setDocuments(next)
      setError(null)
      setOffline(false)
    } catch (caught) {
      setOffline(isOfflineError(caught))
      setError(getErrorMessage(caught, 'Could not load your documents.'))
    } finally {
      setLoading(false)
    }
  }, [])

  const retry = useCallback(() => {
    setLoading(true)
    return refresh()
  }, [refresh])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return { documents, loading, error, offline, refresh, retry }
}
