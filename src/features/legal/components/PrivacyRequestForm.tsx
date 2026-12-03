import { ArrowRight, RotateCcw } from 'lucide-react'
import { type FormEvent, useState } from 'react'
import { apiRequest } from '../../../shared/api/client'
import { ErrorBanner, SuccessBanner } from '../../../shared/components'

interface PrivacyRequestFormProps {
  defaultType?: 'account_deletion' | 'data_access' | 'data_correction' | 'privacy_enquiry'
}

export function PrivacyRequestForm({ defaultType = 'privacy_enquiry' }: PrivacyRequestFormProps) {
  const [submitting, setSubmitting] = useState(false)
  const [submittedId, setSubmittedId] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setError('')
    setSubmitting(true)
    const formElement = event.currentTarget
    const form = new FormData(formElement)

    try {
      const res = await apiRequest<{ received: boolean; requestId?: string }>(
        '/api/privacy-requests',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: String(form.get('name') || ''),
            email: String(form.get('email') || ''),
            requestType: String(form.get('requestType') || defaultType),
            details: String(form.get('details') || ''),
            website: String(form.get('website') || ''),
          }),
        },
      )
      setSubmittedId(res.requestId || 'recorded')
      formElement.reset()
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Unable to submit privacy request')
    } finally {
      setSubmitting(false)
    }
  }

  if (submittedId) {
    return (
      <div className="form-card-panel">
        <SuccessBanner
          message={`Your POPIA / privacy request (${submittedId.slice(0, 8)}) has been recorded for review.`}
        />
        <button type="button" className="button subtle" onClick={() => setSubmittedId(null)}>
          <RotateCcw size={14} aria-hidden="true" /> Submit another request
        </button>
      </div>
    )
  }

  return (
    <div className="form-card-panel">
      <h2 style={{ margin: '0 0 14px', fontSize: 'var(--text-h3)' }}>
        Submit a POPIA or data deletion request
      </h2>
      <form
        className="contact-form"
        method="POST"
        action="/api/privacy-requests"
        onSubmit={handleSubmit}
      >
        <div className="form-field">
          <label htmlFor="priv-name">
            Full name <span className="required-mark">*</span>
          </label>
          <input id="priv-name" name="name" type="text" autoComplete="name" minLength={2} maxLength={100} required />
        </div>

        <div className="form-field">
          <label htmlFor="priv-email">
            Email address <span className="required-mark">*</span>
          </label>
          <input
            id="priv-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={254}
            required
          />
        </div>

        <div className="form-field full">
          <label htmlFor="priv-type">
            Request type <span className="required-mark">*</span>
          </label>
          <select id="priv-type" name="requestType" defaultValue={defaultType} required>
            <option value="data_access">POPIA Section 23: Access personal information</option>
            <option value="data_correction">POPIA Section 24: Correct personal information</option>
            <option value="account_deletion">Account or submission deletion</option>
            <option value="privacy_enquiry">General privacy enquiry</option>
          </select>
        </div>

        <div className="form-field full">
          <label htmlFor="priv-details">
            Details of your request <span className="required-mark">*</span>
          </label>
          <span className="field-hint">
            At least 10 characters. Specify the account email, enquiry reference, or review you are referring to.
          </span>
          <textarea
            id="priv-details"
            name="details"
            minLength={10}
            maxLength={3000}
            required
          />
        </div>

        <div className="honeypot" aria-hidden="true">
          <label htmlFor="priv-website">Website</label>
          <input id="priv-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {error && <ErrorBanner message={error} fullWidth />}

        <div className="full">
          <button type="submit" className="button primary" disabled={submitting}>
            {submitting ? 'Submitting…' : <>Submit privacy request <ArrowRight size={15} aria-hidden="true" /></>}
          </button>
        </div>
      </form>
    </div>
  )
}
