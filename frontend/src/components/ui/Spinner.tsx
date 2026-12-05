import { LoaderCircle } from 'lucide-react'
import { cx } from '../../utils/cx.ts'

export function Spinner({ className }: { className?: string }) {
  return <LoaderCircle className={cx('size-4 animate-spin', className)} aria-hidden="true" />
}
