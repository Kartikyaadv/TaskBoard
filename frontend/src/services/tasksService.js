import { apiClient } from './apiClient'

export const tasksService = {
  list(params = {}) {
    const cleaned = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    )
    return apiClient.get('/tasks', { params: cleaned }).then((r) => r.data)
  },

  get(taskId) {
    return apiClient.get(`/tasks/${taskId}`).then((r) => r.data)
  },

  create(payload) {
    return apiClient.post('/tasks', payload).then((r) => r.data)
  },

  update(taskId, payload) {
    return apiClient.put(`/tasks/${taskId}`, payload).then((r) => r.data)
  },

  remove(taskId, actorUserId) {
    return apiClient
      .delete(`/tasks/${taskId}`, { params: actorUserId ? { actor_user_id: actorUserId } : {} })
      .then((r) => r.data)
  },

  listComments(taskId) {
    return apiClient.get(`/tasks/${taskId}/comments`).then((r) => r.data)
  },

  addComment(taskId, payload) {
    return apiClient.post(`/tasks/${taskId}/comments`, payload).then((r) => r.data)
  },
}
