import { Menu, Plus } from 'lucide-react'
import { Button } from '../ui/Button.tsx'

type HeaderProps = {
  libraryLabel: string
  unavailable: boolean
  sidebarOpen: boolean
  onOpenSidebar: () => void
  onNewChat: () => void
}

export function Header({
  libraryLabel,
  unavailable,
  sidebarOpen,
  onOpenSidebar,
  onNewChat,
}: HeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-3 sm:px-4">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        aria-label="Open menu"
        aria-expanded={sidebarOpen}
        aria-controls="app-sidebar"
        onClick={onOpenSidebar}
      >
        <Menu className="size-4" aria-hidden="true" />
      </Button>
      <div className="flex min-w-0 items-baseline gap-2">
        <p className="shrink-0 text-sm font-medium text-ink lg:hidden">KnowledgeMesh</p>
        <p className={unavailable ? 'truncate text-sm text-danger' : 'truncate text-sm text-muted'}>
          {libraryLabel}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="ml-auto lg:hidden"
        aria-label="New chat"
        onClick={onNewChat}
      >
        <Plus className="size-4" aria-hidden="true" />
      </Button>
    </header>
  )
}
