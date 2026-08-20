import { apiClient } from './apiClient'

export const externalService = {
  getUpcomingHolidays(countryCode) {
    const params = countryCode ? { country_code: countryCode } : {}
    return apiClient.get('/external/holidays', { params }).then((r) => r.data)
  },
}
