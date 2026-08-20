import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Table } from '../components/Table'
import { Pagination } from '../components/Pagination'
import { Input } from '../components/Input'
import { Select } from '../components/Select'
import { Button } from '../components/Button'
import { StatusBadge } from '../components/StatusBadge'
import { PriorityBadge } from '../components/PriorityBadge'
import { Avatar } from '../components/Avatar'
import { LoadingBlock } from '../components/Spinner'
import { ErrorState } from '../components/ErrorState'
import { EmptyState } from '../components/EmptyState'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { TaskFormModal } from '../components/TaskFormModal'
import { useTasks } from '../hooks/useTasks'
import { useDebounce } from '../hooks/useDebounce'
import { useCurrentUser } from '../context/CurrentUserContext'
import { useToast } from '../context/ToastContext'
import { tasksService } from '../services/tasksService'
import { formatDate } from '../utils/date'
import { TASK_PRIORITIES, TASK_STATUSES } from '../utils/constants'
import { canDeleteTasks } from '../utils/permissions'

const DEFAULT_FILTERS = { status: '', priority: '', assignee: '', search: '' }

export function TaskListPage() {
  const navigate = useNavigate()
  const { users, currentUserId, currentUser } = useCurrentUser()
  const toast = useToast()

  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState({ by: 'created_at', dir: 'desc' })
  const [createOpen, setCreateOpen] = useState(false)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [creating, setCreating] = useState(false)

  const debouncedSearch = useDebounce(filters.search, 400)

  const params = useMemo(
    () => ({
      status: filters.status,
      priority: filters.priority,
      assignee: filters.assignee,
      search: debouncedSearch,
      sort_by: sort.by,
      sort_dir: sort.dir,
      page,
      limit: 10,
    }),
    [filters.status, filters.priority, filters.assignee, debouncedSearch, sort, page]
  )

  const { items, total, pages, limit, loading, error, refetch } = useTasks(params)

  function updateFilter(key, value) {
    setPage(1)
    setFilters((f) => ({ ...f, [key]: value }))
  }

  function toggleSort(key) {
    setSort((s) => (s.by === key ? { by: key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { by: key, dir: 'asc' }))
  }

  async function handleCreate(payload) {
    setCreating(true)
    try {
      await tasksService.create({ ...payload, actor_user_id: currentUserId })
      setCreateOpen(false)
      toast.success('Task created')
      refetch()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setCreating(false)
    }
  }

  async function handleDelete() {
    if (!pendingDelete) return
    setDeleting(true)
    try {
      await tasksService.remove(pendingDelete.id, currentUserId)
      setPendingDelete(null)
      toast.success('Task deleted')
      refetch()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    { key: 'title', header: 'Task', sortable: true, render: (t) => <span className="font-medium text-slate-900 dark:text-slate-100">{t.title}</span> },
    {
      key: 'assignee',
      header: 'Assignee',
      render: (t) =>
        t.assignee ? (
          <div className="flex items-center gap-2">
            <Avatar name={t.assignee.name} />
            <span>{t.assignee.name}</span>
          </div>
        ) : (
          <span className="text-slate-400 dark:text-slate-500">Unassigned</span>
        ),
    },
    { key: 'priority', header: 'Priority', sortable: true, render: (t) => <PriorityBadge priority={t.priority} /> },
    { key: 'status', header: 'Status', sortable: true, render: (t) => <StatusBadge status={t.status} /> },
    {
      key: 'due_date',
      header: 'Due Date',
      sortable: true,
      render: (t) => (
        <span className={t.is_overdue ? 'font-medium text-red-600 dark:text-red-400' : ''}>
          {formatDate(t.due_date)}
        </span>
      ),
    },
    { key: 'created_at', header: 'Created', sortable: true, render: (t) => formatDate(t.created_at) },
    { key: 'updated_at', header: 'Updated', sortable: true, render: (t) => formatDate(t.updated_at) },
    {
      key: 'actions',
      header: '',
      render: (t) =>
        canDeleteTasks(currentUser) ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              setPendingDelete(t)
            }}
          >
            Delete
          </Button>
        ) : null,
    },
  ]

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Tasks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{total} total</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>+ New Task</Button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-700 dark:bg-slate-800">
        <Input
          placeholder="Search title or description…"
          value={filters.search}
          onChange={(e) => updateFilter('search', e.target.value)}
        />
        <Select
          placeholder="All statuses"
          options={TASK_STATUSES}
          value={filters.status}
          onChange={(e) => updateFilter('status', e.target.value)}
        />
        <Select
          placeholder="All priorities"
          options={TASK_PRIORITIES}
          value={filters.priority}
          onChange={(e) => updateFilter('priority', e.target.value)}
        />
        <Select
          placeholder="All assignees"
          options={users.map((u) => ({ value: u.id, label: u.name }))}
          value={filters.assignee}
          onChange={(e) => updateFilter('assignee', e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingBlock label="Loading tasks…" />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No tasks match your filters"
          description="Try clearing a filter or create a new task."
          action={
            <Button variant="secondary" size="sm" onClick={() => setFilters(DEFAULT_FILTERS)}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="rounded-lg border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <Table
            columns={columns}
            rows={items}
            rowKey={(t) => t.id}
            onRowClick={(t) => navigate(`/tasks/${t.id}`)}
            sortBy={sort.by}
            sortDir={sort.dir}
            onSortChange={toggleSort}
          />
          <Pagination page={page} pages={pages} total={total} limit={limit} onChange={setPage} />
        </div>
      )}

      <TaskFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
        users={users}
        submitting={creating}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete task?"
        message={`This permanently deletes "${pendingDelete?.title}". This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  )
}
