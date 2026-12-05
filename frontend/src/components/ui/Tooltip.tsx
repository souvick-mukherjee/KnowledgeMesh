import { useState, type ReactNode, type FocusEvent, type MouseEvent } from 'react'
import { cx } from '../../utils/cx.ts'

type TooltipProps = {
  label: string
  className?: string
  children: ReactNode
}

export function Tooltip({ label, className, children }: TooltipProps) {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null)

  function show(target: HTMLElement) {
    const rect = target.getBoundingClientRect()
    setPosition({ x: rect.right + 8, y: rect.top + rect.height / 2 })
  }

  function hide() {
    setPosition(null)
  }

  return (
    <span
      className={cx('inline-flex', className)}
      onMouseEnter={(event: MouseEvent<HTMLSpanElement>) => show(event.currentTarget)}
      onMouseLeave={hide}
      onFocus={(event: FocusEvent<HTMLSpanElement>) => show(event.currentTarget)}
      onBlur={hide}
    >
      {children}
      {position && (
        <span
          role="tooltip"
          aria-hidden="true"
          style={{ top: position.y, left: position.x }}
          className="pointer-events-none fixed z-50 -translate-y-1/2 whitespace-nowrap rounded-md border border-line bg-elevated-2 px-2 py-1 text-xs text-ink shadow-lg"
        >
          {label}
        </span>
      )}
    </span>
  )
}
