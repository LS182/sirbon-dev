import { ArrowRight, KeyRound, Mail, ShieldCheck, UserPlus } from 'lucide-react'
import { type FormEvent, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CURRENT_POLICY_VERSION } from '../../../../shared/schemas'
import { ErrorBanner, LoadingState, PageHeader, SuccessBanner } from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal, TransitionLink } from '../../../shared/motion'
import {
  buildGoogleOAuthUrl,
  fetchAuthProviders,
  loginWithPassword,
  registerAccount,
  requestPasswordReset,
  submitPasswordReset,
  verifyEmailToken,
} from '../services/authApi'
import type { AuthProvidersStatus } from '../types/auth'

type AuthTab = 'login' | 'register' | 'forgot' | 'reset'

export function AuthPage() {
  usePageTitle('Sign In & Registration')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const resetToken = searchParams.get('reset') || ''
  const verifyToken = searchParams.get('verify') || ''
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login'

  const [tab, setTab] = useState<AuthTab>(resetToken ? 'reset' : initialMode)
  const [providers, setProviders] = useState<AuthProvidersStatus | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [verifyingToken, setVerifyingToken] = useState(Boolean(verifyToken))

  // Affirmative, un-preselected consent checkboxes
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [acceptPrivacy, setAcceptPrivacy] = useState(false)

  useEffect(() => {
    fetchAuthProviders()
      .then(setProviders)
      .catch(() => setProviders(null))
  }, [])

  useEffect(() => {
    if (!verifyToken) return
    let active = true
    verifyEmailToken(verifyToken)
      .then(() => {
        if (active) {
          setSuccess('Your email address has been verified. You can now access all account features.')
        }
      })
      .catch((issue) => {
        if (active) {
          setError(issue instanceof Error ? issue.message : 'Email verification failed.')
        }
      })
      .finally(() => {
        if (active) setVerifyingToken(false)
      })
    return () => {
      active = false
    }
  }, [verifyToken])

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setError('')
    setSuccess('')
    setSubmitting(true)
    const form = new FormData(event.currentTarget)

    try {
      const res = await loginWithPassword({
        email: String(form.get('email') || ''),
        password: String(form.get('password') || ''),
        website: String(form.get('website') || ''),
      })
      navigate(res.user?.isAdmin ? '/admin/dashboard' : '/account', { replace: true })
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Sign-in failed')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setError('')
    setSuccess('')

    if (!acceptTerms || !acceptPrivacy) {
      setError('Please accept both the Terms and Conditions and the Privacy Policy to register.')
      return
    }

    setSubmitting(true)
    const form = new FormData(event.currentTarget)
    try {
      const res = await registerAccount({
        displayName: String(form.get('displayName') || ''),
        email: String(form.get('email') || ''),
        password: String(form.get('password') || ''),
        acceptTerms,
        acceptPrivacy,
        policyVersion: providers?.currentPolicyVersion || CURRENT_POLICY_VERSION,
        website: String(form.get('website') || ''),
      })
      if (res.verificationEmailStatus === 'sent') {
        navigate('/account?registered=1', { replace: true })
      } else {
        navigate('/account?registered=1&verifyPending=1', { replace: true })
      }
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Registration failed')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleForgot(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setError('')
    setSuccess('')
    setSubmitting(true)
    const form = new FormData(event.currentTarget)

    try {
      const res = await requestPasswordReset(
        String(form.get('email') || ''),
        String(form.get('website') || ''),
      )
      if (res.emailDeliveryConfigured) {
        setSuccess('If an active account matches that email address, a 30-minute password reset link has been sent.')
      } else {
        setError('Transactional email delivery is not yet configured on this environment. Contact the site administrator for recovery assistance.')
      }
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Unable to request password reset')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setError('')
    setSuccess('')
    setSubmitting(true)
    const form = new FormData(event.currentTarget)

    try {
      await submitPasswordReset(resetToken, String(form.get('newPassword') || ''))
      setSuccess('Your password has been updated and previous sessions were signed out. You may now sign in.')
      setTab('login')
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Password reset failed')
    } finally {
      setSubmitting(false)
    }
  }

  const googleEnabled = providers?.googleOAuthEnabled ?? false

  return (
    <section className="page inner-page">
      <PageHeader
        eyebrow="ACCOUNTS & AUTHENTICATION"
        title="Sign in or create an account."
        intro="Create a visitor account to manage your profile, track project enquiries, review active sessions, and manage your privacy settings."
      />

      <div className="auth-layout" style={{ marginTop: 36 }}>
        <Reveal className="account-panel">
          <span className="eyebrow">ACCOUNT SECURITY</span>
          <h2>Protected sessions and clear data controls</h2>
          <p className="muted-copy">
            Accounts use HTTP-only session cookies, CSRF tokens on state-changing requests, and PBKDF2-SHA256 password hashing or Google OpenID Connect verification.
          </p>
          <div className="admin-security-notes">
            <span>
              <ShieldCheck size={13} aria-hidden="true" style={{ display: 'inline', marginRight: 6, color: 'var(--color-tertiary)' }} />
              Ordinary accounts never receive administrative access
            </span>
            <span>
              <KeyRound size={13} aria-hidden="true" style={{ display: 'inline', marginRight: 6, color: 'var(--color-secondary)' }} />
              Active sessions and POPIA data controls available in Account Settings
            </span>
          </div>
          <p className="muted-copy" style={{ fontSize: 'var(--text-small)', margin: 0 }}>
            Review our <TransitionLink to="/legal/privacy" className="editorial-link">Privacy Policy</TransitionLink> and{' '}
            <TransitionLink to="/legal/terms" className="editorial-link">Terms and Conditions</TransitionLink>.
          </p>
        </Reveal>

        <Reveal className="auth-card" delayMs={80}>
          {verifyingToken && <LoadingState label="Verifying your email token…" />}
          {error && <ErrorBanner message={error} />}
          {success && <SuccessBanner message={success} />}

          {(tab === 'login' || tab === 'register') && (
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'login'}
                className={tab === 'login' ? 'is-active' : ''}
                onClick={() => {
                  setTab('login')
                  setError('')
                }}
              >
                Sign in
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'register'}
                className={tab === 'register' ? 'is-active' : ''}
                onClick={() => {
                  setTab('register')
                  setError('')
                }}
              >
                Create account
              </button>
            </div>
          )}

          {tab === 'login' && (
            <>
              {googleEnabled && (
                <>
                  <a
                    className="button"
                    href={buildGoogleOAuthUrl({ redirect: '/account' })}
                    style={{ width: '100%' }}
                  >
                    Continue with Google <ArrowRight size={15} aria-hidden="true" />
                  </a>
                  <div className="oauth-divider">or with email</div>
                </>
              )}

              <form className="stack-form" method="POST" action="/api/auth/login" onSubmit={handleLogin}>
                <div className="form-field">
                  <label htmlFor="login-email">
                    Email address <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    required
                  />
                </div>

                <div className="form-field">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <label htmlFor="login-password">
                      Password <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <button
                      type="button"
                      className="editorial-link"
                      style={{ background: 'none', border: 0, fontSize: 12.5 }}
                      onClick={() => {
                        setTab('forgot')
                        setError('')
                      }}
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    id="login-password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                  />
                </div>

                <div className="honeypot" aria-hidden="true">
                  <label htmlFor="login-website">Website</label>
                  <input id="login-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <button type="submit" className="button primary" disabled={submitting}>
                  {submitting ? 'Signing in…' : <>Sign in <ArrowRight size={15} aria-hidden="true" /></>}
                </button>
              </form>
            </>
          )}

          {tab === 'register' && (
            <>
              <form className="stack-form" method="POST" action="/api/auth/register" onSubmit={handleRegister}>
                <div className="form-field">
                  <label htmlFor="reg-name">
                    Display name <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="reg-name"
                    name="displayName"
                    type="text"
                    autoComplete="name"
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="reg-email">
                    Email address <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={254}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="reg-password">
                    Password <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <span id="reg-password-hint" className="field-hint">
                    Minimum 10 characters, including at least one letter and one number.
                  </span>
                  <input
                    id="reg-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    aria-describedby="reg-password-hint"
                    minLength={10}
                    maxLength={128}
                    required
                  />
                </div>

                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => setAcceptTerms(e.target.checked)}
                    required
                  />
                  <span>
                    I have read and accept the{' '}
                    <TransitionLink to="/legal/terms">Terms and Conditions</TransitionLink> (v{providers?.currentPolicyVersion || CURRENT_POLICY_VERSION}).
                  </span>
                </label>

                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={acceptPrivacy}
                    onChange={(e) => setAcceptPrivacy(e.target.checked)}
                    required
                  />
                  <span>
                    I acknowledge how personal information is processed under the{' '}
                    <TransitionLink to="/legal/privacy">Privacy Policy</TransitionLink>.
                  </span>
                </label>

                <div className="honeypot" aria-hidden="true">
                  <label htmlFor="reg-website">Website</label>
                  <input id="reg-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
                </div>

                <button type="submit" className="button primary" disabled={submitting}>
                  <UserPlus size={15} aria-hidden="true" />
                  {submitting ? 'Creating account…' : 'Create account'}
                </button>
              </form>

              {googleEnabled && (
                <>
                  <div className="oauth-divider">or register with Google</div>
                  <button
                    type="button"
                    className="button"
                    onClick={() => {
                      if (!acceptTerms || !acceptPrivacy) {
                        setError('Please accept the Terms and Conditions and Privacy Policy above before continuing with Google.')
                        return
                      }
                      window.location.assign(
                        buildGoogleOAuthUrl({
                          redirect: '/account',
                          consent: true,
                          policyVersion: providers?.currentPolicyVersion || CURRENT_POLICY_VERSION,
                        }),
                      )
                    }}
                  >
                    Continue with Google <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </>
              )}
            </>
          )}

          {tab === 'forgot' && (
            <form className="stack-form" onSubmit={handleForgot}>
              <div>
                <h2 style={{ margin: '0 0 6px', fontSize: 'var(--text-h3)' }}>Account recovery</h2>
                <p className="muted-copy" style={{ margin: 0, fontSize: 'var(--text-small)' }}>
                  Enter your account email to receive a single-use password reset link valid for 30 minutes.
                </p>
              </div>
              <div className="form-field">
                <label htmlFor="forgot-email">Email address</label>
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  required
                />
              </div>
              <div className="honeypot" aria-hidden="true">
                <label htmlFor="forgot-website">Website</label>
                <input id="forgot-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              <div className="actions-inline">
                <button type="submit" className="button primary" disabled={submitting}>
                  <Mail size={15} aria-hidden="true" />
                  {submitting ? 'Sending…' : 'Send reset link'}
                </button>
                <button type="button" className="button subtle" onClick={() => setTab('login')}>
                  Back to sign in
                </button>
              </div>
            </form>
          )}

          {tab === 'reset' && (
            <form className="stack-form" onSubmit={handleReset}>
              <div>
                <h2 style={{ margin: '0 0 6px', fontSize: 'var(--text-h3)' }}>Choose a new password</h2>
                <p className="muted-copy" style={{ margin: 0, fontSize: 'var(--text-small)' }}>
                  Enter a new password of at least 10 characters containing a letter and a number.
                </p>
              </div>
              <div className="form-field">
                <label htmlFor="reset-password">New password</label>
                <input
                  id="reset-password"
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  minLength={10}
                  maxLength={128}
                  required
                />
              </div>
              <button type="submit" className="button primary" disabled={submitting}>
                {submitting ? 'Updating password…' : 'Save new password'}
              </button>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  )
}
