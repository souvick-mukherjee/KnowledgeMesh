import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cx } from '../../utils/cx.ts'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'link'
  size?: 'sm' | 'md' | 'icon'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    className,
    type = 'button',
    children,
    ...props
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(
        'inline-flex items-center justify-center gap-2 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40',
        variant !== 'link' && 'rounded-lg',
        variant !== 'link' && size === 'sm' && 'h-8 px-2.5 text-xs',
        variant !== 'link' && size === 'md' && 'h-9 px-3 text-sm',
        variant !== 'link' && size === 'icon' && 'size-9',
        variant === 'primary' && 'bg-accent-strong text-white hover:bg-[#4338ca]',
        variant === 'secondary' && 'border border-line bg-elevated text-ink hover:bg-elevated-2',
        variant === 'ghost' && 'text-muted hover:bg-white/5 hover:text-ink',
        variant === 'link' && 'h-auto rounded-md text-xs text-accent hover:text-ink',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
})
