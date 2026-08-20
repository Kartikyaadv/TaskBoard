import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { StatCard } from '../components/StatCard'
import { TaskCard } from '../components/TaskCard'
import { LoadingBlock } from '../components/Spinner'
import { ErrorState } from '../components/ErrorState'
import { EmptyState } from '../components/EmptyState'
import { useDashboard } from '../hooks/useDashboard'
import { useTasks } from '../hooks/useTasks'
import { useCurrentUser } from '../context/CurrentUserContext'
import { externalService } from '../services/externalService'
import { formatDate } from '../utils/date'

const HOLIDAY_COUNTRIES = [
  { value: 'GB', label: 'United Kingdom' },
  { value: 'US', label: 'United States' },
  { value: 'IN', label: 'India' },
  { value: 'DE', label: 'Germany' },
]

export function DashboardPage() {
  const navigate = useNavigate()
  const { currentUserId, currentUser } = useCurrentUser()
  const { summary, loading, error, refetch } = useDashboard(currentUserId)

  const myTasksParams = currentUserId
    ? { assignee: currentUserId, limit: 5, sort_by: 'due_date', sort_dir: 'asc' }
    : null
  const { items: myTasks, loading: myTasksLoading } = useTasks(myTasksParams)

  if (loading) return <LoadingBlock label="Loading dashboard…" />
  if (error) return <ErrorState message={error} onRetry={refetch} />

  const cards = [
    { label: 'Total Tasks', value: summary.total_tasks, accent: 'slate', icon: '📋' },
    { label: 'Pending', value: summary.pending_tasks, accent: 'slate', icon: '⏳' },
    { label: 'In Progress', value: summary.in_progress_tasks, accent: 'blue', icon: '🔄' },
    { label: 'Completed', value: summary.completed_tasks, accent: 'green', icon: '✅' },
    { label: 'Overdue', value: summary.overdue_tasks, accent: 'red', icon: '⚠️' },
    { label: `Assigned to ${currentUser?.name?.split(' ')[0] ?? 'Me'}`, value: summary.my_tasks, accent: 'amber', icon: '👤' },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Overview of the team's work.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">My Tasks</h2>
          {myTasksLoading ? (
            <LoadingBlock label="Loading your tasks…" />
          ) : myTasks.length === 0 ? (
            <EmptyState icon="🎉" title="Nothing assigned to you" description="Enjoy the clear plate." />
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {myTasks.map((task) => (
                <TaskCard key={task.id} task={task} onClick={() => navigate(`/tasks/${task.id}`)} />
              ))}
            </div>
          )}
        </section>

        <section>
          <HolidaysWidget />
        </section>
      </div>
    </div>
  )
}

function HolidaysWidget() {
  const [country, setCountry] = useState('GB')
  const [holidays, setHolidays] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    externalService
      .getUpcomingHolidays(country)
      .then((data) => {
        if (!cancelled) setHolidays(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [country])

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Upcoming Public Holidays</h2>
        <select
          className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        >
          {HOLIDAY_COUNTRIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>
      <p className="mb-3 text-xs text-slate-400 dark:text-slate-500">
        Live from date.nager.at — useful context when setting due dates.
      </p>

      {loading ? (
        <LoadingBlock label="Fetching holidays…" />
      ) : error ? (
        <ErrorState message={error} />
      ) : holidays.length === 0 ? (
        <EmptyState icon="📅" title="No holiday data" description={`Nager.Date has no records for this country.`} />
      ) : (
        <ul className="flex flex-col gap-2">
          {holidays.slice(0, 6).map((h) => (
            <li key={`${h.date}-${h.name}`} className="flex items-center justify-between text-sm">
              <span className="text-slate-700 dark:text-slate-300">{h.localName}</span>
              <span className="text-slate-400 dark:text-slate-500">{formatDate(h.date)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
