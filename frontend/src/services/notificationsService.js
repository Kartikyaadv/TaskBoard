import { apiClient } from './apiClient'

export const notificationsService = {
  list(userId, unreadOnly = false) {
    return apiClient
      .get('/notifications', { params: { user_id: userId, unread_only: unreadOnly } })
      .then((r) => r.data)
  },

  unreadCount(userId) {
    return apiClient.get('/notifications/unread-count', { params: { user_id: userId } }).then((r) => r.data.count)
  },

  markRead(notificationId) {
    return apiClient.post(`/notifications/${notificationId}/read`).then((r) => r.data)
  },

  markAllRead(userId) {
    return apiClient.post('/notifications/read-all', null, { params: { user_id: userId } })
  },
}
