import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { usersService } from '../services/usersService'
import { CURRENT_USER_STORAGE_KEY } from '../utils/constants'

const CurrentUserContext = createContext(null)

export function CurrentUserProvider({ children }) {
  const [users, setUsers] = useState([])
  const [currentUserId, setCurrentUserId] = useState(() => {
    const stored = localStorage.getItem(CURRENT_USER_STORAGE_KEY)
    return stored ? Number(stored) : null
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadUsers = useCallback(() => {
    return usersService
      .list()
      .then((data) => {
        setUsers(data)
        setCurrentUserId((existing) => {
          if (existing && data.some((u) => u.id === existing)) return existing
          return data[0]?.id ?? null
        })
        return data
      })
      .catch((err) => {
        setError(err.message)
        throw err
      })
  }, [])

  useEffect(() => {
    loadUsers().finally(() => setLoading(false))
  }, [loadUsers])

  useEffect(() => {
    if (currentUserId != null) {
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, String(currentUserId))
    }
  }, [currentUserId])

  const addUser = useCallback(
    async (payload) => {
      const user = await usersService.create(payload)
      await loadUsers()
      return user
    },
    [loadUsers]
  )

  const value = useMemo(
    () => ({
      users,
      loading,
      error,
      currentUserId,
      setCurrentUserId,
      currentUser: users.find((u) => u.id === currentUserId) ?? null,
      addUser,
    }),
    [users, loading, error, currentUserId, addUser]
  )

  return <CurrentUserContext.Provider value={value}>{children}</CurrentUserContext.Provider>
}

export function useCurrentUser() {
  const ctx = useContext(CurrentUserContext)
  if (!ctx) throw new Error('useCurrentUser must be used within CurrentUserProvider')
  return ctx
}
