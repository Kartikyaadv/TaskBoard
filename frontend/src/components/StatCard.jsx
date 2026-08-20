import { cn } from '../utils/cn'

const ACCENTS = {
  slate: 'text-slate-900 dark:text-slate-100',
  blue: 'text-blue-600 dark:text-blue-400',
  green: 'text-green-600 dark:text-green-400',
  red: 'text-red-600 dark:text-red-400',
  amber: 'text-amber-600 dark:text-amber-400',
}

export function StatCard({ label, value, accent = 'slate', icon, className }) {
  return (
    <div
      className={cn(
        'rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
        {icon && <span className="text-lg">{icon}</span>}
      </div>
      <p className={cn('mt-2 text-2xl font-semibold', ACCENTS[accent])}>{value}</p>
    </div>
  )
}
