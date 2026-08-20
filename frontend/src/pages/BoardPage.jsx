import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TaskCard } from '../components/TaskCard'
import { LoadingBlock } from '../components/Spinner'
import { ErrorState } from '../components/ErrorState'
import { EmptyState } from '../components/EmptyState'
import { useAllTasks } from '../hooks/useAllTasks'
import { useCurrentUser } from '../context/CurrentUserContext'
import { useToast } from '../context/ToastContext'
import { tasksService } from '../services/tasksService'
import { TASK_STATUSES } from '../utils/constants'
import { cn } from '../utils/cn'

export function BoardPage() {
  const navigate = useNavigate()
  const { currentUserId } = useCurrentUser()
  const toast = useToast()
  const { items, loading, error, refetch } = useAllTasks()
  const [dragOverColumn, setDragOverColumn] = useState(null)
  const [movingTaskId, setMovingTaskId] = useState(null)

  async function handleDrop(status) {
    setDragOverColumn(null)
    const taskId = movingTaskId
    setMovingTaskId(null)
    if (!taskId) return

    const task = items.find((t) => t.id === taskId)
    if (!task || task.status === status) return

    try {
      await tasksService.update(taskId, { status, actor_user_id: currentUserId })
      toast.success('Task moved')
      refetch()
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) return <LoadingBlock label="Loading board…" />
  if (error) return <ErrorState message={error} onRetry={refetch} />

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Board</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Drag a card to change its status.</p>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No tasks yet" description="Create a task from the Tasks page to see it here." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TASK_STATUSES.map((column) => {
            const columnTasks = items.filter((t) => t.status === column.value)
            return (
              <div
                key={column.value}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOverColumn(column.value)
                }}
                onDragLeave={() => setDragOverColumn((c) => (c === column.value ? null : c))}
                onDrop={(e) => {
                  e.preventDefault()
                  handleDrop(column.value)
                }}
                className={cn(
                  'flex flex-col gap-3 rounded-lg border-2 border-dashed p-3 transition-colors',
                  dragOverColumn === column.value
                    ? 'border-brand-400 bg-brand-50 dark:bg-brand-500/10'
                    : 'border-transparent bg-slate-100/60 dark:bg-slate-800/60'
                )}
              >
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{column.label}</h2>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500 shadow-sm dark:bg-slate-900 dark:text-slate-400">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  {columnTasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => {
                        setMovingTaskId(task.id)
                        e.dataTransfer.effectAllowed = 'move'
                      }}
                      className="cursor-grab active:cursor-grabbing"
                    >
                      <TaskCard task={task} onClick={() => navigate(`/tasks/${task.id}`)} />
                    </div>
                  ))}
                  {columnTasks.length === 0 && (
                    <p className="rounded-md border border-dashed border-slate-200 py-6 text-center text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
                      Drop a task here
                    </p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
