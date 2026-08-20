import { cn } from '../utils/cn'

export function Select({ label, error, options, placeholder, className, id, ...rest }) {
  const selectId = id || rest.name
  return (
    <label className="block">
      {label && <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>}
      <select
        id={selectId}
        className={cn(
          'w-full rounded-md border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500',
          'dark:bg-slate-800 dark:text-slate-100',
          error ? 'border-red-400' : 'border-slate-300 dark:border-slate-600',
          className
        )}
        {...rest}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className="mt-1 block text-xs text-red-600 dark:text-red-400">{error}</span>}
    </label>
  )
}
