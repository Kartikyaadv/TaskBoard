import { useCallback, useEffect, useState } from 'react'
import { tasksService } from '../services/tasksService'

const EMPTY_PAGE = { items: [], total: 0, page: 1, limit: 20, pages: 0 }

// Pass null/undefined params to skip fetching (resolves to the empty page).
export function useTasks(params) {
  const [data, setData] = useState(EMPTY_PAGE)
  const [loading, setLoading] = useState(Boolean(params))
  const [error, setError] = useState(null)
  const [reloadToken, setReloadToken] = useState(0)

  const refetch = useCallback(() => setReloadToken((t) => t + 1), [])

  useEffect(() => {
    if (!params) {
      setData(EMPTY_PAGE)
      setLoading(false)
      setError(null)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    tasksService
      .list(params)
      .then((page) => {
        if (!cancelled) setData(page)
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(params), reloadToken])

  return { ...data, loading, error, refetch }
}
