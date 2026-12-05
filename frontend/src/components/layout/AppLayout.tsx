import { useCallback, useEffect, useState } from 'react'
import { useChat } from '../../hooks/useChat.ts'
import { useDocuments } from '../../hooks/useDocuments.ts'
import { useMediaQuery } from '../../hooks/useMediaQuery.ts'
import { plural } from '../../utils/format.ts'
import { ChatWindow } from '../chat/ChatWindow.tsx'
import { UploadModal } from '../documents/UploadModal.tsx'
import { Button } from '../ui/Button.tsx'
import { Header } from './Header.tsx'
import { Sidebar } from './Sidebar.tsx'

export function AppLayout() {
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [pendingFileName, setPendingFileName] = useState<string | null>(null)
  const documents = useDocuments()
  const chat = useChat()

  useEffect(() => {
    if (isDesktop) setMobileOpen(false)
  }, [isDesktop])

  const openUpload = useCallback(() => {
    setMobileOpen(false)
    setUploadOpen(true)
  }, [])

  const resetChat = chat.reset
  const newChat = useCallback(() => {
    resetChat()
    setMobileOpen(false)
  }, [resetChat])

  const libraryLabel = documents.offline
    ? 'Server unavailable'
    : documents.loading && documents.documents.length === 0
      ? 'Loading library'
      : documents.error && documents.documents.length === 0
        ? 'Library unavailable'
        : plural(documents.documents.length, 'document')

  return (
    <div className="flex h-dvh overflow-hidden bg-canvas text-ink">
      {!isDesktop && mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/55"
          aria-label="Close menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <Sidebar
        overlay={!isDesktop}
        open={mobileOpen}
        collapsed={collapsed}
        documents={documents.documents}
        documentsLoading={documents.loading}
        documentsError={documents.error}
        pendingFileName={pendingFileName}
        onClose={() => setMobileOpen(false)}
        onToggleCollapsed={() => setCollapsed((value) => !value)}
        onNewChat={newChat}
        onUpload={openUpload}
        onRetryDocuments={() => void documents.retry()}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          libraryLabel={libraryLabel}
          unavailable={documents.offline || (!!documents.error && documents.documents.length === 0)}
          sidebarOpen={mobileOpen}
          onOpenSidebar={() => setMobileOpen(true)}
          onNewChat={newChat}
        />

        {documents.offline && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-b border-danger/30 bg-danger/10 px-4 py-2 text-center text-sm text-danger"
          >
            <span>The KnowledgeMesh server is unavailable.</span>
            <Button size="sm" variant="ghost" onClick={() => void documents.retry()}>
              Retry
            </Button>
          </div>
        )}

        <ChatWindow
          messages={chat.messages}
          busy={chat.asking}
          documentCount={documents.documents.length}
          libraryReady={
            !documents.loading && (documents.documents.length > 0 || !documents.error)
          }
          onAsk={(question) => void chat.ask(question)}
          onUpload={openUpload}
        />
      </div>

      <UploadModal
        open={uploadOpen}
        existingIds={documents.documents.map((document) => document.id)}
        onClose={() => setUploadOpen(false)}
        onUploaded={documents.refresh}
        onPendingChange={setPendingFileName}
      />
    </div>
  )
}
