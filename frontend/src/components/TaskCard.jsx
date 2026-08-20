import { Avatar } from './Avatar'
import { PriorityBadge } from './PriorityBadge'
import { StatusBadge } from './StatusBadge'
import { formatDate } from '../utils/date'
import { cn } from '../utils/cn'

export function TaskCard({ task, onClick }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-md dark:border-slate-700 dark:bg-slate-800"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="line-clamp-2 text-sm font-medium text-slate-900 dark:text-slate-100">{task.title}</p>
        <PriorityBadge priority={task.priority} />
      </div>
      <div className="flex items-center justify-between">
        <StatusBadge status={task.status} />
        <span
          className={cn(
            'text-xs',
            task.is_overdue ? 'font-medium text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'
          )}
        >
          Due {formatDate(task.due_date)}
          {task.is_overdue && ' (overdue)'}
        </span>
      </div>
      {task.assignee && (
        <div className="flex items-center gap-2 pt-1">
          <Avatar name={task.assignee.name} />
          <span className="text-xs text-slate-500 dark:text-slate-400">{task.assignee.name}</span>
        </div>
      )}
    </button>
  )
}
