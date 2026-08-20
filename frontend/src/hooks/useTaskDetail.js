import { useCallback, useEffect, useState } from 'react'
import { tasksService } from '../services/tasksService'

export function useTaskDetail(taskId) {
  const [task, setTask] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reloadToken, setReloadToken] = useState(0)

  const refetch = useCallback(() => setReloadToken((t) => t + 1), [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    tasksService
      .get(taskId)
      .then((data) => {
        if (!cancelled) setTask(data)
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
  }, [taskId, reloadToken])

  return { task, loading, error, refetch }
}
