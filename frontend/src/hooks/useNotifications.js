import { useCallback, useEffect, useState } from 'react'
import { notificationsService } from '../services/notificationsService'

const POLL_INTERVAL_MS = 20_000

export function useNotifications(userId) {
  const [items, setItems] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const refetch = useCallback(() => {
    if (!userId) return
    notificationsService.list(userId).then(setItems).catch(() => {})
    notificationsService.unreadCount(userId).then(setUnreadCount).catch(() => {})
  }, [userId])

  useEffect(() => {
    refetch()
    const interval = setInterval(refetch, POLL_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [refetch])

  async function markRead(notificationId) {
    await notificationsService.markRead(notificationId)
    refetch()
  }

  async function markAllRead() {
    if (!userId) return
    await notificationsService.markAllRead(userId)
    refetch()
  }

  return { items, unreadCount, refetch, markRead, markAllRead }
}
