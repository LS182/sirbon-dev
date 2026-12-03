import { useState } from 'react'
import { TransitionLink } from '../../../shared/motion'

const COOKIE_ACK_STORAGE_KEY = 'sirbon_cookie_notice_v1'

export function CookieNotice() {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    try {
      return window.localStorage.getItem(COOKIE_ACK_STORAGE_KEY) !== 'acknowledged'
    } catch {
      return false
    }
  })

  if (!visible) return null

  function handleAcknowledge() {
    try {
      window.localStorage.setItem(COOKIE_ACK_STORAGE_KEY, 'acknowledged')
    } catch {
      // Ignore storage failures in private browsing
    }
    setVisible(false)
  }

  return (
    <aside className="cookie-notice" aria-label="Cookie and privacy notice">
      <p>
        Sirbon.dev uses strictly necessary session and CSRF cookies for authentication only, with no advertising or analytics trackers. Read our{' '}
        <TransitionLink to="/legal/cookies">Cookie Policy</TransitionLink> and{' '}
        <TransitionLink to="/legal/privacy">Privacy Policy</TransitionLink>.
      </p>
      <div className="actions-inline">
        <button type="button" className="button primary" onClick={handleAcknowledge}>
          Acknowledge
        </button>
        <TransitionLink className="button subtle" to="/legal/cookies" onClick={handleAcknowledge}>
          View details
        </TransitionLink>
      </div>
    </aside>
  )
}

export function resetCookieNoticePreference() {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(COOKIE_ACK_STORAGE_KEY)
  } catch {
    // Ignore
  }
}
