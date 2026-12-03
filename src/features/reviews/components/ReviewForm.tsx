import { ArrowRight, RotateCcw, Star } from 'lucide-react'
import { type FocusEvent, type FormEvent, useState } from 'react'
import { ErrorBanner, SuccessBanner } from '../../../shared/components'
import { submitReview } from '../services/reviewsApi'

const RATING_OPTIONS = [
  { value: 5, label: '5 · Excellent' },
  { value: 4, label: '4 · Strong' },
  { value: 3, label: '3 · Solid' },
  { value: 2, label: '2 · Fair' },
  { value: 1, label: '1 · Poor' },
] as const

export function ReviewForm() {
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [rating, setRating] = useState<number>(5)
  const [charCount, setCharCount] = useState(0)
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; review?: string }>({})

  function handleNameBlur(event: FocusEvent<HTMLInputElement>) {
    if (!event.currentTarget.value) return
    setFieldErrors((prev) => ({
      ...prev,
      name: event.currentTarget.value.trim().length < 2 ? 'Please enter at least 2 characters.' : undefined,
    }))
  }

  function handleReviewBlur(event: FocusEvent<HTMLTextAreaElement>) {
    if (!event.currentTarget.value) return
    setFieldErrors((prev) => ({
      ...prev,
      review: event.currentTarget.value.trim().length < 10 ? 'Please write at least 10 characters.' : undefined,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    setError('')

    const formElement = event.currentTarget
    const form = new FormData(formElement)
    const name = String(form.get('name') || '')
    const review = String(form.get('review') || '')

    const nameErr = name.trim().length < 2 ? 'Please enter at least 2 characters.' : undefined
    const reviewErr = review.trim().length < 10 ? 'Please write at least 10 characters.' : undefined
    if (nameErr || reviewErr) {
      setFieldErrors({ name: nameErr, review: reviewErr })
      document.getElementById(nameErr ? 'review-name' : 'review-body')?.focus()
      return
    }

    setSubmitting(true)
    try {
      await submitReview({
        name,
        rating,
        review,
        projectReference: String(form.get('projectReference') || ''),
        website: String(form.get('website') || ''),
      })
      setSubmitted(true)
      setCharCount(0)
      setRating(5)
      setFieldErrors({})
      formElement.reset()
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : 'Unable to submit review')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="form-card-panel">
        <SuccessBanner message="Thank you — your review has been submitted and queued for administrator moderation before publication." />
        <button type="button" className="button subtle" onClick={() => setSubmitted(false)}>
          <RotateCcw size={14} aria-hidden="true" /> Submit another review
        </button>
      </div>
    )
  }

  return (
    <div className="form-card-panel">
      <form
        className="contact-form"
        method="POST"
        action="/api/reviews"
        onSubmit={handleSubmit}
        aria-label="Submit a review"
        noValidate
      >
        <div className="form-field">
          <label htmlFor="review-name">
            Your name <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="review-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            aria-invalid={Boolean(fieldErrors.name) || undefined}
            aria-describedby={fieldErrors.name ? 'review-name-error' : undefined}
            onBlur={handleNameBlur}
            onInput={(e) => {
              if (fieldErrors.name && e.currentTarget.value.trim().length >= 2) {
                setFieldErrors((prev) => ({ ...prev, name: undefined }))
              }
            }}
          />
          {fieldErrors.name && (
            <span id="review-name-error" className="field-error-msg" role="status">
              {fieldErrors.name}
            </span>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="review-project">Project or coursework reference (optional)</label>
          <input
            id="review-project"
            name="projectReference"
            type="text"
            maxLength={160}
            placeholder="e.g. StudentRent group project"
          />
        </div>

        <fieldset className="form-field full" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend style={{ color: 'var(--ink-primary)', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
            Collaboration rating <span className="required-mark" aria-hidden="true">*</span>
          </legend>
          <div className="rating-picker">
            {RATING_OPTIONS.map((opt) => {
              const selected = rating === opt.value
              return (
                <label
                  key={opt.value}
                  className={selected ? 'rating-pill is-selected' : 'rating-pill'}
                  style={{ cursor: 'pointer' }}
                >
                  <input
                    type="radio"
                    name="rating"
                    value={opt.value}
                    checked={selected}
                    onChange={() => setRating(opt.value)}
                    className="visually-hidden"
                  />
                  <Star size={13} aria-hidden="true" fill={selected ? 'currentColor' : 'none'} />
                  <span>{opt.label}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="form-field full">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
            <label htmlFor="review-body">
              Written feedback <span className="required-mark" aria-hidden="true">*</span>
            </label>
            <span className="mono-meta">{charCount}/2000</span>
          </div>
          <span id="review-body-hint" className="field-hint">
            At least 10 characters — describe what you worked on together and how the collaboration went.
          </span>
          <textarea
            id="review-body"
            name="review"
            aria-describedby={
              fieldErrors.review ? 'review-body-hint review-body-error' : 'review-body-hint'
            }
            aria-invalid={Boolean(fieldErrors.review) || undefined}
            required
            minLength={10}
            maxLength={2000}
            placeholder="Share an honest note on working with Liam…"
            onBlur={handleReviewBlur}
            onInput={(e) => {
              setCharCount(e.currentTarget.value.length)
              if (fieldErrors.review && e.currentTarget.value.trim().length >= 10) {
                setFieldErrors((prev) => ({ ...prev, review: undefined }))
              }
            }}
          />
          {fieldErrors.review && (
            <span id="review-body-error" className="field-error-msg" role="status">
              {fieldErrors.review}
            </span>
          )}
        </div>

        <div className="honeypot" aria-hidden="true">
          <label htmlFor="review-website">Website</label>
          <input id="review-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {error && <ErrorBanner message={error} fullWidth />}

        <div className="full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <span className="mono-meta">All submissions enter D1 moderation before public display</span>
          <button className="button primary" type="submit" disabled={submitting}>
            {submitting ? 'Submitting…' : <>Submit review <ArrowRight size={15} aria-hidden="true" /></>}
          </button>
        </div>
      </form>
    </div>
  )
}
