import { ArrowRight, Download, RotateCcw } from 'lucide-react'
import { type FocusEvent, type FormEvent, useState } from 'react'
import { buildProjectBriefPdf } from '../../../../shared/projectBriefPdf'
import { ErrorBanner, SuccessBanner } from '../../../shared/components'
import { TransitionLink } from '../../../shared/motion'
import { submitEnquiry } from '../services/contactApi'
import type { EnquirySubmissionPayload, EnquirySubmissionResponse } from '../types/contact'

type FieldKey = 'name' | 'email' | 'description'

export function ContactForm() {
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<EnquirySubmissionResponse | null>(null)
  const [lastSubmitted, setLastSubmitted] = useState<EnquirySubmissionPayload | null>(null)
  const [error, setError] = useState('')
  const [descCount, setDescCount] = useState(0)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldKey, string>>>({})

  function validateField(key: FieldKey, rawValue: string): string {
    const value = rawValue.trim()
    if (key === 'name' && value.length < 2) {
      return 'Please enter your name (at least 2 characters).'
    }
    if (key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      return 'Please enter a valid email address.'
    }
    if (key === 'description' && value.length < 20) {
      return 'Please include at least 20 characters describing the project or role.'
    }
    return ''
  }

  function handleBlur(key: FieldKey, event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    if (!event.currentTarget.value) return
    const message = validateField(key, event.currentTarget.value)
    setFieldErrors((prev) => ({ ...prev, [key]: message || undefined }))
  }

  function clearFieldError(key: FieldKey, value: string) {
    if (!fieldErrors[key]) return
    if (!validateField(key, value)) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  function handleDownloadPdf() {
    if (!lastSubmitted) return
    const ref = result?.referenceCode || 'SRB-BRIEF'
    const pdfBytes = buildProjectBriefPdf({
      referenceCode: ref,
      submittedAt: new Date().toISOString().slice(0, 10),
      name: lastSubmitted.name,
      email: lastSubmitted.email,
      company: lastSubmitted.company,
      phone: lastSubmitted.phone,
      preferredContact: lastSubmitted.preferredContact,
      projectTitle: lastSubmitted.projectTitle,
      projectType: lastSubmitted.projectType,
      platform: lastSubmitted.platform,
      deliverableFormat: lastSubmitted.deliverableFormat,
      budget: lastSubmitted.budget,
      timeline: lastSubmitted.timeline,
      description: lastSubmitted.description,
      additionalRequirements: lastSubmitted.additionalRequirements,
      supportingLinks: lastSubmitted.supportingLinks,
    })
    const buffer = new Uint8Array(pdfBytes.byteLength)
    buffer.set(pdfBytes)
    const blob = new Blob([buffer], { type: 'application/pdf' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `project-brief-${ref}.pdf`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setError('')

    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const payload: EnquirySubmissionPayload = {
      name: String(form.get('name') || ''),
      email: String(form.get('email') || ''),
      company: String(form.get('company') || ''),
      projectTitle: String(form.get('projectTitle') || ''),
      projectType: String(form.get('projectType') || 'web-app'),
      platform: String(form.get('platform') || 'web'),
      deliverableFormat: String(form.get('deliverableFormat') || 'deployed-application'),
      budget: String(form.get('budget') || 'not-sure'),
      timeline: String(form.get('timeline') || 'flexible'),
      description: String(form.get('description') || ''),
      additionalRequirements: String(form.get('additionalRequirements') || ''),
      supportingLinks: String(form.get('supportingLinks') || ''),
      preferredContact: String(form.get('preferredContact') || 'email'),
      phone: String(form.get('phone') || ''),
      website: String(form.get('website') || ''),
    }

    const nextErrors: Partial<Record<FieldKey, string>> = {
      name: validateField('name', payload.name) || undefined,
      email: validateField('email', payload.email) || undefined,
      description: validateField('description', payload.description) || undefined,
    }

    if (nextErrors.name || nextErrors.email || nextErrors.description) {
      setFieldErrors(nextErrors)
      const firstInvalidId = nextErrors.name
        ? 'contact-name'
        : nextErrors.email
          ? 'contact-email'
          : 'contact-description'
      document.getElementById(firstInvalidId)?.focus()
      return
    }

    setSubmitting(true)
    try {
      const response = await submitEnquiry(payload)
      setLastSubmitted(payload)
      setResult(response)
      setDescCount(0)
      setFieldErrors({})
      formElement.reset()
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Unable to send project enquiry')
    } finally {
      setSubmitting(false)
    }
  }

  if (result) {
    const emailMessage =
      result.emailDeliveryStatus === 'sent'
        ? `Your project brief (${result.referenceCode || 'logged'}) was saved and emailed directly to Liam.`
        : `Your project brief (${result.referenceCode || 'logged'}) has been stored in the portfolio database for review in the Admin Console. Automated email notification status: ${result.emailDeliveryStatus || 'queued'}.`

    return (
      <div className="form-card-panel" style={{ display: 'grid', gap: 16 }}>
        <SuccessBanner message={emailMessage} />
        <div className="actions-inline">
          <button type="button" className="button primary" onClick={handleDownloadPdf}>
            <Download size={15} aria-hidden="true" /> Download project brief (PDF)
          </button>
          <button
            type="button"
            className="button subtle"
            onClick={() => {
              setResult(null)
              setLastSubmitted(null)
            }}
          >
            <RotateCcw size={14} aria-hidden="true" /> Submit another brief
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="form-card-panel">
      <form
        className="contact-form"
        method="POST"
        action="/api/enquiries"
        onSubmit={handleSubmit}
        aria-label="Structured software project enquiry"
        noValidate
      >
        <div className="form-field">
          <label htmlFor="contact-name">
            Full name <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            aria-invalid={Boolean(fieldErrors.name) || undefined}
            aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
            onBlur={(e) => handleBlur('name', e)}
            onInput={(e) => clearFieldError('name', e.currentTarget.value)}
          />
          {fieldErrors.name && (
            <span id="contact-name-error" className="field-error-msg" role="status">
              {fieldErrors.name}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="contact-email">
            Email address <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            maxLength={254}
            aria-invalid={Boolean(fieldErrors.email) || undefined}
            aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
            onBlur={(e) => handleBlur('email', e)}
            onInput={(e) => clearFieldError('email', e.currentTarget.value)}
          />
          {fieldErrors.email && (
            <span id="contact-email-error" className="field-error-msg" role="status">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="contact-title">Project or role title</label>
          <input
            id="contact-title"
            name="projectTitle"
            type="text"
            maxLength={160}
            placeholder="e.g. Club booking Android app or Junior Developer role"
          />
        </div>

        <div className="form-field">
          <label htmlFor="contact-company">Company or organisation (optional)</label>
          <input
            id="contact-company"
            name="company"
            type="text"
            autoComplete="organization"
            maxLength={160}
          />
        </div>

        <div className="form-field">
          <label htmlFor="contact-type">
            Project category <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <select id="contact-type" name="projectType" required defaultValue="web-app">
            <option value="web-app">Web application</option>
            <option value="android-app">Android application</option>
            <option value="api">API or backend service</option>
            <option value="database-system">Database system</option>
            <option value="automation">Automation or scripting</option>
            <option value="consulting">Technical collaboration</option>
            <option value="other">Graduate / junior role or other</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="contact-platform">Target platform</label>
          <select id="contact-platform" name="platform" defaultValue="web">
            <option value="web">Web browser</option>
            <option value="android">Android mobile</option>
            <option value="cross-platform">Cross-platform (Web + Mobile)</option>
            <option value="backend-api">Backend API / Server</option>
            <option value="database">Relational database</option>
            <option value="not-sure">Not sure yet</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="contact-deliverable">Preferred deliverable</label>
          <select id="contact-deliverable" name="deliverableFormat" defaultValue="deployed-application">
            <option value="deployed-application">Deployed full-stack application</option>
            <option value="source-repository">Documented source code repository</option>
            <option value="rest-api-service">REST API &amp; backend service</option>
            <option value="database-schema">Normalized database schema &amp; SQL</option>
            <option value="technical-consultation">Technical consultation</option>
            <option value="employment-opportunity">Employment or internship discussion</option>
            <option value="other">Other deliverable</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="contact-timeline">Expected timeline (optional)</label>
          <select id="contact-timeline" name="timeline" defaultValue="flexible">
            <option value="flexible">Flexible</option>
            <option value="immediate">Immediate</option>
            <option value="1-to-4-weeks">1 to 4 weeks</option>
            <option value="1-to-3-months">1 to 3 months</option>
            <option value="3-plus-months">3+ months</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="contact-budget">Budget range (optional)</label>
          <select id="contact-budget" name="budget" defaultValue="not-sure">
            <option value="not-sure">Not applicable / not sure</option>
            <option value="under-5k">Small scope</option>
            <option value="5k-10k">Medium scope</option>
            <option value="10k-25k">Full application</option>
            <option value="25k-plus">Long-term engagement</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="contact-preferred">
            Preferred contact <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <select id="contact-preferred" name="preferredContact" required defaultValue="email">
            <option value="email">Email</option>
            <option value="phone">Phone</option>
          </select>
        </div>

        <div className="form-field full">
          <label htmlFor="contact-phone">Phone number (optional)</label>
          <input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={40} />
        </div>

        <div className="form-field full">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
            <label htmlFor="contact-description">
              Project description <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <span className="mono-meta">{descCount}/5000</span>
          </div>
          <span id="contact-description-hint" className="field-hint">
            At least 20 characters. Describe the problem, core workflows, and expected outcome.
          </span>
          <textarea
            id="contact-description"
            name="description"
            aria-describedby={
              fieldErrors.description
                ? 'contact-description-hint contact-description-error'
                : 'contact-description-hint'
            }
            aria-invalid={Boolean(fieldErrors.description) || undefined}
            required
            minLength={20}
            maxLength={5000}
            placeholder="Outline the application goals, users, and core features…"
            onBlur={(e) => handleBlur('description', e)}
            onInput={(e) => {
              setDescCount(e.currentTarget.value.length)
              clearFieldError('description', e.currentTarget.value)
            }}
          />
          {fieldErrors.description && (
            <span id="contact-description-error" className="field-error-msg" role="status">
              {fieldErrors.description}
            </span>
          )}
        </div>

        <div className="form-field full">
          <label htmlFor="contact-requirements">Additional technical requirements (optional)</label>
          <textarea
            id="contact-requirements"
            name="additionalRequirements"
            maxLength={2500}
            style={{ minHeight: 88 }}
            placeholder="Authentication requirements, hosting preferences, existing APIs, or database constraints…"
          />
        </div>

        <div className="form-field full">
          <label htmlFor="contact-links">Supporting links or documentation URLs (optional)</label>
          <input
            id="contact-links"
            name="supportingLinks"
            type="text"
            maxLength={1000}
            placeholder="https://github.com/… or specification document URL"
          />
        </div>

        <div className="honeypot" aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {error && <ErrorBanner message={error} fullWidth />}

        <div className="full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            Handled in accordance with our <TransitionLink to="/legal/privacy" style={{ color: 'var(--ink-primary)', textDecoration: 'underline' }}>Privacy Policy</TransitionLink>.
          </span>
          <button className="button primary" type="submit" disabled={submitting}>
            {submitting ? 'Submitting brief…' : <>Submit project brief <ArrowRight size={15} aria-hidden="true" /></>}
          </button>
        </div>
      </form>
    </div>
  )
}
