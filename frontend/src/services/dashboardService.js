import { apiClient } from './apiClient'

export const dashboardService = {
  getSummary(currentUserId) {
    const params = currentUserId ? { current_user: currentUserId } : {}
    return apiClient.get('/dashboard', { params }).then((r) => r.data)
  },
}
