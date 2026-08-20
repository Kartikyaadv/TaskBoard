import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../components/Button'
import { Avatar } from '../components/Avatar'
import { Textarea } from '../components/Input'
import { Select } from '../components/Select'
import { LoadingBlock } from '../components/Spinner'
import { ErrorState } from '../components/ErrorState'
import { EmptyState } from '../components/EmptyState'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { TaskFormModal } from '../components/TaskFormModal'
import { useTaskDetail } from '../hooks/useTaskDetail'
import { useCurrentUser } from '../context/CurrentUserContext'
import { useToast } from '../context/ToastContext'
import { tasksService } from '../services/tasksService'
import { formatDate, formatDateTime, formatRelative } from '../utils/date'
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants'
import { canDeleteTasks } from '../utils/permissions'

export function TaskDetailPage() {
  const { taskId } = useParams()
  const navigate = useNavigate()
  const { users, currentUserId, currentUser } = useCurrentUser()
  const toast = useToast()
  const { task, loading, error, refetch } = useTaskDetail(taskId)

  const [editOpen, setEditOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [commentText, setCommentText] = useState('')
  const [postingComment, setPostingComment] = useState(false)
  const [quickUpdateError, setQuickUpdateError] = useState(null)

  if (loading) return <LoadingBlock label="Loading task…" />
  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!task) return null

  async function handleSave(payload) {
    setSaving(true)
    try {
      await tasksService.update(task.id, { ...payload, actor_user_id: currentUserId })
      setEditOpen(false)
      toast.success('Task updated')
      refetch()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function handleQuickUpdate(field, value) {
    setQuickUpdateError(null)
    try {
      await tasksService.update(task.id, { [field]: value, actor_user_id: currentUserId })
      refetch()
    } catch (err) {
      setQuickUpdateError(err.message)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await tasksService.remove(task.id, currentUserId)
      toast.success('Task deleted')
      navigate('/tasks')
    } catch (err) {
      toast.error(err.message)
      setDeleting(false)
    }
  }

  async function handleAddComment(e) {
    e.preventDefault()
    if (!commentText.trim() || !currentUserId) return
    setPostingComment(true)
    try {
      await tasksService.addComment(task.id, { user_id: currentUserId, comment: commentText.trim() })
      setCommentText('')
      refetch()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setPostingComment(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <button
        onClick={() => navigate('/tasks')}
        className="w-fit text-sm text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
      >
        ← Back to tasks
      </button>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex flex-1 flex-col gap-6">
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{task.title}</h1>
              <div className="flex shrink-0 gap-2">
                <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                  Edit
                </Button>
                {canDeleteTasks(currentUser) && (
                  <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                    Delete
                  </Button>
                )}
              </div>
            </div>

            <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">
              {task.description || <span className="text-slate-400 dark:text-slate-500">No description provided.</span>}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Field label="Status">
                <Select
                  options={TASK_STATUSES}
                  value={task.status}
                  onChange={(e) => handleQuickUpdate('status', e.target.value)}
                  className="py-1.5 text-xs"
                />
              </Field>
              <Field label="Priority">
                <Select
                  options={TASK_PRIORITIES}
                  value={task.priority}
                  onChange={(e) => handleQuickUpdate('priority', e.target.value)}
                  className="py-1.5 text-xs"
                />
              </Field>
              <Field label="Assignee">
                {task.assignee ? (
                  <div className="flex items-center gap-2">
                    <Avatar name={task.assignee.name} />
                    <span className="text-sm">{task.assignee.name}</span>
                  </div>
                ) : (
                  <span className="text-sm text-slate-400 dark:text-slate-500">Unassigned</span>
                )}
              </Field>
              <Field label="Due Date">
                <span
                  className={
                    task.is_overdue
                      ? 'text-sm font-medium text-red-600 dark:text-red-400'
                      : 'text-sm text-slate-700 dark:text-slate-300'
                  }
                >
                  {formatDate(task.due_date)}
                  {task.is_overdue && ' (overdue)'}
                </span>
              </Field>
            </div>
            {quickUpdateError && <p className="mt-3 text-xs text-red-600 dark:text-red-400">{quickUpdateError}</p>}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Comments</h2>
            {task.comments.length === 0 ? (
              <EmptyState icon="💬" title="No comments yet" description="Be the first to add a note." />
            ) : (
              <ul className="flex flex-col gap-4">
                {task.comments.map((c) => (
                  <li key={c.id} className="flex gap-3">
                    <Avatar name={c.author.name} />
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{c.author.name}</span>
                        <span className="text-xs text-slate-400 dark:text-slate-500">{formatRelative(c.created_at)}</span>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{c.comment}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAddComment} className="mt-4 flex flex-col gap-2">
              <Textarea
                placeholder="Add a comment…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                rows={2}
                maxLength={2000}
              />
              <Button type="submit" size="sm" className="w-fit" loading={postingComment} disabled={!commentText.trim()}>
                Post Comment
              </Button>
            </form>
          </div>
        </div>

        <aside className="w-full shrink-0 lg:w-72">
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
            <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Activity</h2>
            <dl className="mb-4 flex flex-col gap-3 text-xs">
              <div>
                <dt className="text-slate-400 dark:text-slate-500">Created</dt>
                <dd className="text-slate-700 dark:text-slate-300">{formatDateTime(task.created_at)}</dd>
              </div>
              <div>
                <dt className="text-slate-400 dark:text-slate-500">Last updated</dt>
                <dd className="text-slate-700 dark:text-slate-300">{formatDateTime(task.updated_at)}</dd>
              </div>
            </dl>

            {task.activity.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500">No history recorded yet.</p>
            ) : (
              <ul className="flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-700">
                {task.activity.map((entry) => (
                  <li key={entry.id} className="text-xs">
                    <p className="text-slate-700 dark:text-slate-300">{entry.description}</p>
                    <p className="mt-0.5 text-slate-400 dark:text-slate-500">
                      {entry.actor?.name ?? 'Unknown'} · {formatRelative(entry.created_at)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>

      <TaskFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleSave}
        task={task}
        users={users}
        submitting={saving}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete task?"
        message={`This permanently deletes "${task.title}". This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-slate-400 dark:text-slate-500">{label}</p>
      {children}
    </div>
  )
}
