import { apiClient } from './apiClient'

export const usersService = {
  list() {
    return apiClient.get('/users').then((r) => r.data)
  },

  create(payload) {
    return apiClient.post('/users', payload).then((r) => r.data)
  },
}
