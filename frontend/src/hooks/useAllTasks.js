import { useCallback, useEffect, useState } from 'react'
import { tasksService } from '../services/tasksService'

// Fetches every task unpaginated, for the Kanban board's client-side grouping.
export function useAllTasks() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadToken, setReloadToken] = useState(0)

  const refetch = useCallback(() => setReloadToken((t) => t + 1), [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    tasksService
      .list({ limit: 100 })
      .then((page) => {
        if (!cancelled) setItems(page.items)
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
  }, [reloadToken])

  return { items, loading, error, refetch }
}
