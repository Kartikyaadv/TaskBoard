import { cn } from '../utils/cn'

const COLORS = [
  'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
  'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
  'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400',
  'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400',
  'bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-400',
]

function colorFor(name) {
  let hash = 0
  for (const char of name) hash = (hash + char.charCodeAt(0)) % COLORS.length
  return COLORS[hash]
}

export function Avatar({ name, className }) {
  if (!name) {
    return (
      <span
        className={cn(
          'inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-400 dark:bg-slate-700 dark:text-slate-500',
          className
        )}
      >
        ?
      </span>
    )
  }
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <span
      className={cn(
        'inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold',
        colorFor(name),
        className
      )}
      title={name}
    >
      {initials}
    </span>
  )
}
