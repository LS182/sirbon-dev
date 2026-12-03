import { Github, Lock, ShieldAlert, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ErrorBanner, LoadingState } from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal, TransitionLink } from '../../../shared/motion'
import { useAdminAuth } from '../hooks/useAdminAuth'
import {
  buildGoogleOAuthUrl,
  fetchAuthProviders,
  GITHUB_OAUTH_LOGIN_URL,
} from '../services/authApi'
import type { AuthProvidersStatus } from '../types/auth'

export function AdminLoginPage() {
  usePageTitle('Administration Sign In')
  const { authenticated, forbidden } = useAdminAuth()
  const [providers, setProviders] = useState<AuthProvidersStatus | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (authenticated) {
      navigate('/admin/dashboard', { replace: true })
    }
  }, [authenticated, navigate])

  useEffect(() => {
    fetchAuthProviders()
      .then(setProviders)
      .catch(() => setProviders(null))
  }, [])

  return (
    <section className="page inner-page">
      <Reveal className="admin-login-shell">
        <p className="eyebrow">ADMINISTRATION GATEWAY</p>
        <h1 style={{ margin: '6px 0 8px' }}>Portfolio command console.</h1>
        <p className="page-intro">
          Restricted exclusively to the verified administrator account. Visitor accounts do not have administrative permissions.
        </p>

        {forbidden && (
          <ErrorBanner message="Access denied (403 Forbidden). Your current account is signed in as a standard visitor and is not authorized for administrative access." />
        )}

        <div className="admin-security-notes" aria-label="Authentication security summary">
          <span>
            <ShieldCheck size={13} aria-hidden="true" style={{ display: 'inline', marginRight: 6, color: 'var(--color-tertiary)' }} />
            Server-side verified administrator email check enforced on every API route
          </span>
          <span>
            <Lock size={13} aria-hidden="true" style={{ display: 'inline', marginRight: 6, color: 'var(--color-secondary)' }} />
            HTTP-only session cookies and double-submit CSRF tokens required
          </span>
        </div>

        {authenticated === null ? (
          <LoadingState label="Checking active session…" />
        ) : (
          <div className="actions" style={{ marginTop: 8 }}>
            {providers?.googleOAuthEnabled && (
              <a
                className="button primary"
                href={buildGoogleOAuthUrl({ redirect: '/admin/dashboard' })}
              >
                Continue with Google
              </a>
            )}
            <TransitionLink className="button" to="/auth">
              Sign in with verified email
            </TransitionLink>
            {providers?.githubAdminOAuthEnabled && (
              <a className="button subtle" href={GITHUB_OAUTH_LOGIN_URL}>
                <Github size={15} aria-hidden="true" /> GitHub Admin OAuth
              </a>
            )}
            {forbidden && (
              <TransitionLink className="button subtle" to="/account">
                <ShieldAlert size={15} aria-hidden="true" /> Go to visitor account
              </TransitionLink>
            )}
          </div>
        )}
      </Reveal>
    </section>
  )
}
