import { Upload } from 'lucide-react'
import { Button } from '../ui/Button.tsx'
import { Tooltip } from '../ui/Tooltip.tsx'

type UploadButtonProps = {
  collapsed: boolean
  onClick: () => void
}

export function UploadButton({ collapsed, onClick }: UploadButtonProps) {
  const button = (
    <Button
      variant="primary"
      className="w-full"
      onClick={onClick}
      aria-label="Upload document"
    >
      <Upload className="size-4" aria-hidden="true" />
      {!collapsed && 'Upload document'}
    </Button>
  )

  if (!collapsed) return button
  return (
    <Tooltip label="Upload document" className="w-full">
      {button}
    </Tooltip>
  )
}
