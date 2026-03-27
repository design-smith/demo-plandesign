import type { RunStatus } from '@/types/domain'
import { cn } from '@/lib/utils'

const styles: Record<
  RunStatus,
  { pill: string; dot: string }
> = {
  Passed: {
    pill: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-600/15',
    dot: 'bg-emerald-500',
  },
  Failed: {
    pill: 'bg-red-50 text-red-800 ring-1 ring-red-600/15',
    dot: 'bg-red-500',
  },
  Warning: {
    pill: 'bg-indigo-50 text-indigo-800 ring-1 ring-indigo-600/15',
    dot: 'bg-indigo-500',
  },
}

export function StatusBadge({ status }: { status: RunStatus }) {
  const s = styles[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium',
        s.pill,
      )}
    >
      <span className={cn('size-1.5 rounded-full', s.dot)} aria-hidden />
      {status}
    </span>
  )
}
