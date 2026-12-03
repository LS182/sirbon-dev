import {
  CheckCircle2,
  KeyRound,
  Laptop,
  LogOut,
  Mail,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CURRENT_POLICY_VERSION } from '../../../../shared/schemas'
import { ApiError } from '../../../shared/api/client'
import {
  ErrorBanner,
  LoadingState,
  Modal,
  PageHeader,
  SuccessBanner,
} from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal, TransitionLink } from '../../../shared/motion'
import { formatShortDate } from '../../../shared/utils/format'
import {
  type AccountOverviewResponse,
  changeAccountPassword,
  fetchAccountOverview,
  logoutCurrentSession,
  recordAccountConsent,
  requestAccountDeletion,
  resendVerificationEmail,
  revokeAccountSession,
  updateAccountProfile,
} from '../../auth'

export function AccountPage() {
  usePageTitle('Account Settings')
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [data, setData] = useState<AccountOverviewResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState(() => {
    if (searchParams.get('registered') === '1') {
      return searchParams.get('verifyPending') === '1'
        ? 'Account created. Email verification will be available once transactional email is configured.'
        : 'Account created. Please check your inbox for your email verification link.'
    }
    return ''
  })

  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [confirmEmail, setConfirmEmail] = useState('')
  const [deleteReason, setDeleteReason] = useState('')
  const [immediateDelete, setImmediateDelete] = useState(true)

  const loadAccount = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetchAccountOverview()
      setData(res)
    } catch (issue) {
      if (issue instanceof ApiError && issue.status === 401) {
        navigate('/auth', { replace: true })
        return
      }
      setError(issue instanceof Error ? issue.message : 'Unable to load account settings')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  useEffect(() => {
    void loadAccount()
  }, [loadAccount])

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!data || busy) return
    setBusy(true)
    setError('')
    setFeedback('')
    const form = new FormData(event.currentTarget)
    try {
      await updateAccountProfile(String(form.get('displayName') || ''), data.csrfToken)
      setFeedback('Display name updated.')
      await loadAccount()
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Failed to update profile')
    } finally {
      setBusy(false)
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!data || busy) return
    setBusy(true)
    setError('')
    setFeedback('')
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    try {
      await changeAccountPassword(
        String(form.get('currentPassword') || ''),
        String(form.get('newPassword') || ''),
        data.csrfToken,
      )
      formElement.reset()
      setFeedback('Password updated and other sessions revoked.')
      await loadAccount()
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Failed to update password')
    } finally {
      setBusy(false)
    }
  }

  async function handleResendVerify() {
    if (!data || busy) return
    setBusy(true)
    setError('')
    setFeedback('')
    try {
      const res = await resendVerificationEmail(data.csrfToken)
      if (res.sent) {
        setFeedback('Verification link sent to your email address.')
      } else {
        setError(res.warning || 'Unable to send verification email right now.')
      }
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Failed to request verification email')
    } finally {
      setBusy(false)
    }
  }

  async function handleRevokeSession(sessionId?: string, revokeAllOthers = false) {
    if (!data || busy) return
    setBusy(true)
    setError('')
    setFeedback('')
    try {
      await revokeAccountSession({ sessionId, revokeAllOthers }, data.csrfToken)
      setFeedback(revokeAllOthers ? 'All other sessions signed out.' : 'Session revoked.')
      await loadAccount()
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Failed to revoke session')
    } finally {
      setBusy(false)
    }
  }

  async function handleAcknowledgeLatestPolicy() {
    if (!data || busy) return
    setBusy(true)
    setError('')
    setFeedback('')
    try {
      await recordAccountConsent(
        ['terms_and_conditions', 'privacy_policy', 'cookie_policy'],
        CURRENT_POLICY_VERSION,
        data.csrfToken,
      )
      setFeedback(`Recorded consent for policy version ${CURRENT_POLICY_VERSION}.`)
      await loadAccount()
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Unable to record consent')
    } finally {
      setBusy(false)
    }
  }

  async function handleAccountDelete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!data || busy) return
    setBusy(true)
    setError('')
    try {
      const res = await requestAccountDeletion(
        {
          confirmEmail,
          reason: deleteReason || 'User requested account deletion from Account Settings.',
          immediateDelete,
        },
        data.csrfToken,
      )
      setDeleteModalOpen(false)
      if (res.deleted) {
        navigate('/auth?deleted=1', { replace: true })
        return
      }
      setFeedback(`Account deletion request logged (ID: ${res.requestId.slice(0, 8)}).`)
      await loadAccount()
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Unable to process deletion request')
    } finally {
      setBusy(false)
    }
  }

  async function handleSignOut() {
    if (!data) return
    await logoutCurrentSession(data.csrfToken).catch(() => {})
    navigate('/auth', { replace: true })
  }

  if (loading) {
    return (
      <section className="page inner-page">
        <LoadingState label="Loading account settings…" />
      </section>
    )
  }

  if (!data) {
    return (
      <section className="page inner-page">
        <ErrorBanner message={error || 'Please sign in to view your account.'} />
        <div className="actions">
          <TransitionLink className="button primary" to="/auth">
            Sign in
          </TransitionLink>
        </div>
      </section>
    )
  }

  const { user, sessions, consents, privacyRequests } = data

  return (
    <section className="page inner-page">
      <PageHeader
        eyebrow="ACCOUNT MANAGEMENT"
        title={`Hello, ${user.displayName}.`}
        intro="Manage your profile details, password, active browser sessions, and POPIA privacy controls."
        aside={
          <div className="actions-inline">
            {user.isAdmin && (
              <TransitionLink className="button primary" to="/admin/dashboard">
                <ShieldCheck size={15} aria-hidden="true" /> Admin Console
              </TransitionLink>
            )}
            <button type="button" className="button subtle" onClick={() => void handleSignOut()}>
              <LogOut size={15} aria-hidden="true" /> Sign out
            </button>
          </div>
        }
      />

      <div style={{ marginTop: 24 }}>
        {error && <ErrorBanner message={error} />}
        {feedback && <SuccessBanner message={feedback} />}
      </div>

      <div className="account-grid">
        {/* 1. Profile & Email Status */}
        <Reveal className="account-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h2>Profile information</h2>
            <span className={user.emailVerified ? 'status-badge status-approved' : 'status-badge status-pending'}>
              {user.emailVerified ? (
                <>
                  <CheckCircle2 size={11} aria-hidden="true" /> Verified email
                </>
              ) : (
                'Email unverified'
              )}
            </span>
          </div>

          <p className="mono-meta" style={{ margin: 0 }}>
            {user.email} · Role: {user.isAdmin ? 'Administrator' : 'Standard account'}
          </p>

          {!user.emailVerified && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', padding: '10px 12px', background: 'var(--bg-recessed)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
              <span style={{ fontSize: 'var(--text-small)', color: 'var(--ink-secondary)' }}>
                Verify your email address to confirm ownership of this account.
              </span>
              <button type="button" className="button subtle" disabled={busy} onClick={() => void handleResendVerify()}>
                <Mail size={14} aria-hidden="true" /> Resend link
              </button>
            </div>
          )}

          <form className="stack-form" onSubmit={handleProfileSubmit}>
            <div className="form-field">
              <label htmlFor="acc-display-name">Display name</label>
              <input
                id="acc-display-name"
                name="displayName"
                type="text"
                defaultValue={user.displayName}
                minLength={2}
                maxLength={100}
                required
              />
            </div>
            <button type="submit" className="button primary" disabled={busy}>
              Save profile
            </button>
          </form>
        </Reveal>

        {/* 2. Password Security */}
        <Reveal className="account-panel" delayMs={60}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <KeyRound size={17} aria-hidden="true" style={{ color: 'var(--color-secondary)' }} />
            <h2>{user.hasPassword ? 'Change password' : 'Set account password'}</h2>
          </div>

          <form className="stack-form" onSubmit={handlePasswordSubmit}>
            {user.hasPassword && (
              <div className="form-field">
                <label htmlFor="acc-current-password">Current password</label>
                <input
                  id="acc-current-password"
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  required
                />
              </div>
            )}
            <div className="form-field">
              <label htmlFor="acc-new-password">New password</label>
              <span className="field-hint">At least 10 characters with a letter and a number.</span>
              <input
                id="acc-new-password"
                name="newPassword"
                type="password"
                autoComplete="new-password"
                minLength={10}
                maxLength={128}
                required
              />
            </div>
            <button type="submit" className="button" disabled={busy}>
              Update password
            </button>
          </form>
        </Reveal>

        {/* 3. Active Sessions */}
        <Reveal className="account-panel full">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Laptop size={17} aria-hidden="true" style={{ color: 'var(--color-tertiary)' }} />
              <h2>Active sessions ({sessions.length})</h2>
            </div>
            {sessions.length > 1 && (
              <button
                type="button"
                className="button subtle"
                disabled={busy}
                onClick={() => void handleRevokeSession(undefined, true)}
              >
                Sign out all other sessions
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {sessions.map((session) => (
              <div key={session.id} className="session-row">
                <div>
                  <div className="admin-title-row">
                    <strong style={{ fontSize: 'var(--text-small)' }}>
                      {session.auth_provider === 'google' ? 'Google OIDC session' : 'Password session'}
                    </strong>
                    {session.isCurrent && (
                      <span className="status-badge status-approved">Current browser</span>
                    )}
                  </div>
                  <span className="mono-meta" style={{ display: 'block', marginTop: 4 }}>
                    {session.user_agent ? `${session.user_agent.slice(0, 72)} · ` : ''}
                    Created {formatShortDate(session.created_at)} · Expires {formatShortDate(session.expires_at)}
                  </span>
                </div>
                {!session.isCurrent && (
                  <button
                    type="button"
                    className="button subtle"
                    disabled={busy}
                    onClick={() => void handleRevokeSession(session.id)}
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </Reveal>

        {/* 4. Privacy & Consent Ledger */}
        <Reveal className="account-panel">
          <h2>Privacy &amp; consent records</h2>
          <p className="muted-copy" style={{ margin: 0, fontSize: 'var(--text-small)' }}>
            Recorded policy acceptances under South African POPIA and ECTA requirements. Consent records are append-only for audit accuracy.
          </p>

          {consents.length === 0 ? (
            <p className="mono-meta">No consent records found yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 8 }}>
              {consents.slice(0, 6).map((c) => (
                <div key={c.id} className="session-row">
                  <span style={{ fontSize: 'var(--text-small)' }}>
                    {c.policy_type.replace(/_/g, ' ')} (v{c.policy_version})
                  </span>
                  <span className="mono-meta">{formatShortDate(c.accepted_at)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="actions-inline">
            <button
              type="button"
              className="button subtle"
              disabled={busy}
              onClick={() => void handleAcknowledgeLatestPolicy()}
            >
              Re-confirm current policies (v{CURRENT_POLICY_VERSION})
            </button>
            <TransitionLink className="editorial-link" to="/legal/privacy">
              Privacy Policy
            </TransitionLink>
          </div>
        </Reveal>

        {/* 5. Account Deletion & POPIA Data Rights */}
        <Reveal className="account-panel">
          <h2>Account &amp; data deletion</h2>
          <p className="muted-copy" style={{ margin: 0, fontSize: 'var(--text-small)' }}>
            You can submit a POPIA access or correction request, or delete your visitor account and associated session records at any time.
          </p>

          {privacyRequests.length > 0 && (
            <div style={{ display: 'grid', gap: 8 }}>
              {privacyRequests.map((req) => (
                <div key={req.id} className="session-row">
                  <span style={{ fontSize: 'var(--text-small)' }}>
                    {req.request_type.replace(/_/g, ' ')}
                  </span>
                  <span className={`status-badge status-${req.status}`}>{req.status}</span>
                </div>
              ))}
            </div>
          )}

          <div className="actions-inline">
            <TransitionLink className="button subtle" to="/legal/privacy-enquiries">
              POPIA data request
            </TransitionLink>
            {!user.isAdmin && (
              <button
                type="button"
                className="button danger"
                onClick={() => setDeleteModalOpen(true)}
              >
                <Trash2 size={14} aria-hidden="true" /> Delete account
              </button>
            )}
          </div>
        </Reveal>
      </div>

      <Modal
        open={deleteModalOpen}
        title="Delete your sirbon.dev account"
        description="Confirm your account email address to permanently delete your visitor account or queue a formal deletion request."
        onClose={() => setDeleteModalOpen(false)}
      >
        <form className="stack-form" onSubmit={handleAccountDelete}>
          <div className="form-field">
            <label htmlFor="del-confirm-email">
              Type your email ({user.email}) to confirm <span className="required-mark">*</span>
            </label>
            <input
              id="del-confirm-email"
              type="email"
              value={confirmEmail}
              onChange={(e) => setConfirmEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="del-reason">Reason or additional POPIA notes (optional)</label>
            <textarea
              id="del-reason"
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              maxLength={1000}
              style={{ minHeight: 92 }}
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={immediateDelete}
              onChange={(e) => setImmediateDelete(e.target.checked)}
            />
            <span>
              Delete my account and active sessions immediately (uncheck to keep the account open while the administrator reviews your request).
            </span>
          </label>

          <div className="actions-inline">
            <button type="submit" className="button danger" disabled={busy}>
              <Trash2 size={14} aria-hidden="true" />
              {busy ? 'Processing…' : immediateDelete ? 'Delete account now' : 'Submit deletion request'}
            </button>
            <button type="button" className="button subtle" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </button>
          </div>
        </form>
      </Modal>
    </section>
  )
}
