import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../../../shared/api/client'
import { fetchAdminAuthStatus, logoutAdmin } from '../services/authApi'

export function useAdminAuth() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null)
  const [forbidden, setForbidden] = useState(false)
  const [githubLogin, setGithubLogin] = useState('')
  const [csrfToken, setCsrfToken] = useState('')

  const refresh = useCallback(async () => {
    try {
      const status = await fetchAdminAuthStatus()
      setAuthenticated(status.authenticated)
      setForbidden(false)
      setGithubLogin(status.githubLogin || '')
      setCsrfToken(status.csrfToken || '')
      return status
    } catch (issue) {
      setAuthenticated(false)
      setForbidden(issue instanceof ApiError && issue.status === 403)
      setGithubLogin('')
      setCsrfToken('')
      return null
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refresh()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [refresh])

  const signOut = useCallback(async () => {
    try {
      await logoutAdmin(csrfToken)
    } finally {
      setAuthenticated(false)
      setForbidden(false)
      setGithubLogin('')
      setCsrfToken('')
    }
  }, [csrfToken])

  return {
    authenticated,
    forbidden,
    githubLogin,
    csrfToken,
    refresh,
    signOut,
  }
}
