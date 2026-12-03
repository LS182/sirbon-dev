import { useCallback, useEffect, useState } from 'react'
import { fetchUserSession, logoutCurrentSession } from '../services/authApi'
import type { AuthenticatedUser } from '../types/auth'

export function useUserSession() {
  const [loading, setLoading] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [user, setUser] = useState<AuthenticatedUser | null>(null)
  const [csrfToken, setCsrfToken] = useState('')

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetchUserSession()
      setAuthenticated(res.authenticated)
      setUser(res.user)
      setCsrfToken(res.csrfToken || '')
      return res
    } catch {
      setAuthenticated(false)
      setUser(null)
      setCsrfToken('')
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const signOut = useCallback(async () => {
    try {
      if (csrfToken) {
        await logoutCurrentSession(csrfToken)
      }
    } finally {
      setAuthenticated(false)
      setUser(null)
      setCsrfToken('')
    }
  }, [csrfToken])

  return {
    loading,
    authenticated,
    user,
    csrfToken,
    refresh,
    signOut,
  }
}
