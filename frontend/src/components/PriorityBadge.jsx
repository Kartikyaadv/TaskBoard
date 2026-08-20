import { cn } from '../utils/cn'
import { PRIORITY_LABELS } from '../utils/constants'

const STYLES = {
  low: 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-700/50 dark:text-slate-300 dark:ring-slate-400/20',
  medium: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-400 dark:ring-amber-400/30',
  high: 'bg-orange-50 text-orange-700 ring-orange-600/20 dark:bg-orange-500/10 dark:text-orange-400 dark:ring-orange-400/30',
  urgent: 'bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-400/30',
}

const DOT_STYLES = {
  low: 'bg-slate-400',
  medium: 'bg-amber-500',
  high: 'bg-orange-500',
  urgent: 'bg-red-500',
}

export function PriorityBadge({ priority, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        STYLES[priority] ?? STYLES.low,
        className
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', DOT_STYLES[priority] ?? DOT_STYLES.low)} />
      {PRIORITY_LABELS[priority] ?? priority}
    </span>
  )
}
