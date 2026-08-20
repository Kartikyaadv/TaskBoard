import { cn } from '../utils/cn'

// columns: [{ key, header, render?(row), sortable?, className? }]
export function Table({ columns, rows, rowKey, onRowClick, sortBy, sortDir, onSortChange }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={cn('px-4 py-3 font-medium', col.className)}>
                {col.sortable ? (
                  <button
                    className="inline-flex items-center gap-1 hover:text-slate-700 dark:hover:text-slate-200"
                    onClick={() => onSortChange?.(col.key)}
                  >
                    {col.header}
                    {sortBy === col.key && <span aria-hidden="true">{sortDir === 'asc' ? '▲' : '▼'}</span>}
                  </button>
                ) : (
                  col.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              onClick={() => onRowClick?.(row)}
              className={cn(
                'text-slate-700 transition-colors dark:text-slate-300',
                onRowClick && 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/60'
              )}
            >
              {columns.map((col) => (
                <td key={col.key} className={cn('px-4 py-3 align-middle', col.className)}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
