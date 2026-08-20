import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useCurrentUser } from '../context/CurrentUserContext'
import { useToast } from '../context/ToastContext'
import { useTheme } from '../context/ThemeContext'
import { cn } from '../utils/cn'
import { canManageUsers } from '../utils/permissions'
import { Button } from './Button'
import { AddUserModal } from './AddUserModal'
import { NotificationBell } from './NotificationBell'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/tasks', label: 'Tasks' },
  { to: '/board', label: 'Board' },
]

export function Layout() {
  const { users, currentUserId, currentUser, setCurrentUserId, loading, addUser } = useCurrentUser()
  const toast = useToast()
  const { theme, toggleTheme } = useTheme()
  const [addUserOpen, setAddUserOpen] = useState(false)
  const [addingUser, setAddingUser] = useState(false)

  async function handleAddUser(payload) {
    setAddingUser(true)
    try {
      const user = await addUser(payload)
      setAddUserOpen(false)
      toast.success(`${user.name} added to the team`)
    } finally {
      setAddingUser(false)
    }
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-8">
            <span className="text-lg font-semibold text-slate-900 dark:text-slate-100">📋 TaskBoard</span>
            <nav className="flex items-center gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {canManageUsers(currentUser) && (
              <Button variant="secondary" size="sm" onClick={() => setAddUserOpen(true)}>
                + Add Member
              </Button>
            )}
            <NotificationBell userId={currentUserId} />
            <button
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <label className="flex items-center gap-2 text-sm">
              <span className="hidden text-slate-500 sm:inline dark:text-slate-400">Logged in as</span>
              <select
                className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                value={currentUserId ?? ''}
                disabled={loading}
                onChange={(e) => setCurrentUserId(Number(e.target.value))}
              >
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <Outlet />
      </main>

      <AddUserModal
        open={addUserOpen}
        onClose={() => setAddUserOpen(false)}
        onSubmit={handleAddUser}
        submitting={addingUser}
      />
    </div>
  )
}
