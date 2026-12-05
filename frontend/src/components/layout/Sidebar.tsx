import { FileText, PanelLeftClose, PanelLeftOpen, Plus, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { DocumentSummary } from '../../types/index.ts'
import { cx } from '../../utils/cx.ts'
import { plural } from '../../utils/format.ts'
import { DocumentList } from '../documents/DocumentList.tsx'
import { UploadButton } from '../documents/UploadButton.tsx'
import { Button } from '../ui/Button.tsx'
import { Tooltip } from '../ui/Tooltip.tsx'
import { MeshMark } from './MeshMark.tsx'

type SidebarProps = {
  overlay: boolean
  open: boolean
  collapsed: boolean
  documents: DocumentSummary[]
  documentsLoading: boolean
  documentsError: string | null
  pendingFileName: string | null
  onClose: () => void
  onToggleCollapsed: () => void
  onNewChat: () => void
  onUpload: () => void
  onRetryDocuments: () => void
}

export function Sidebar({
  overlay,
  open,
  collapsed,
  documents,
  documentsLoading,
  documentsError,
  pendingFileName,
  onClose,
  onToggleCollapsed,
  onNewChat,
  onUpload,
  onRetryDocuments,
}: SidebarProps) {
  const iconOnly = collapsed && !overlay
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (overlay && open) closeRef.current?.focus()
  }, [overlay, open])

  const libraryLabel = documentsError
    ? 'Library unavailable'
    : documentsLoading && documents.length === 0
      ? 'Loading library'
      : documents.length === 0
        ? 'No documents'
        : plural(documents.length, 'document')

  const newChat = (
    <Button
      variant="secondary"
      className="w-full"
      aria-label="New chat"
      onClick={onNewChat}
    >
      <Plus className="size-4" aria-hidden="true" />
      {!iconOnly && 'New chat'}
    </Button>
  )

  return (
    <aside
      className={cx(
        'flex h-full shrink-0 flex-col border-r border-line bg-sidebar',
        overlay
          ? cx(
              'fixed inset-y-0 left-0 z-40 w-[272px] transition-transform duration-200',
              open ? 'translate-x-0' : '-translate-x-full',
            )
          : cx('relative transition-[width] duration-200', collapsed ? 'w-[72px]' : 'w-[272px]'),
      )}
      id="app-sidebar"
      aria-label="Sidebar"
      aria-hidden={overlay && !open ? true : undefined}
      {...(overlay && !open ? { inert: true } : {})}
    >
      <div className={cx('flex items-center gap-2 py-3', iconOnly ? 'justify-center px-2' : 'px-3')}>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-line bg-elevated">
          <MeshMark className="size-5" />
        </span>
        {!iconOnly && (
          <span className="truncate text-sm font-semibold tracking-tight">KnowledgeMesh</span>
        )}
        {overlay && (
          <Button
            ref={closeRef}
            variant="ghost"
            size="icon"
            className="ml-auto"
            aria-label="Close menu"
            onClick={onClose}
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        )}
      </div>

      <div className={cx('flex flex-col gap-2', iconOnly ? 'px-2' : 'px-3')}>
        {iconOnly ? (
          <Tooltip label="New chat" className="w-full">
            {newChat}
          </Tooltip>
        ) : (
          newChat
        )}
        <UploadButton collapsed={iconOnly} onClick={onUpload} />
      </div>

      <div className="mt-6 flex min-h-0 flex-1 flex-col">
        {iconOnly ? (
          <div className="flex justify-center">
            <Tooltip label={libraryLabel}>
              <div className="flex size-10 items-center justify-center text-faint" aria-label={libraryLabel}>
                <FileText className="size-4" aria-hidden="true" />
              </div>
            </Tooltip>
          </div>
        ) : (
          <>
            <h2 className="px-3 pb-2 text-[11px] font-medium tracking-[0.14em] text-faint uppercase">
              Document library
            </h2>
            <DocumentList
              documents={documents}
              loading={documentsLoading}
              error={documentsError}
              pendingFileName={pendingFileName}
              onRetry={onRetryDocuments}
              onUpload={onUpload}
            />
          </>
        )}
      </div>

      {!overlay && (
        <div className="mt-auto border-t border-line p-2">
          {iconOnly ? (
            <Tooltip label="Expand sidebar" className="w-full">
              <Button
                variant="ghost"
                className="w-full"
                aria-label="Expand sidebar"
                onClick={onToggleCollapsed}
              >
                <PanelLeftOpen className="size-4" aria-hidden="true" />
              </Button>
            </Tooltip>
          ) : (
            <Button
              variant="ghost"
              className="w-full justify-start"
              aria-label="Collapse sidebar"
              onClick={onToggleCollapsed}
            >
              <PanelLeftClose className="size-4" aria-hidden="true" />
              Collapse
            </Button>
          )}
        </div>
      )}
    </aside>
  )
}
