import { useState } from 'react'
import { PageHeader, SuccessBanner } from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal, TransitionLink, TransitionNavLink } from '../../../shared/motion'
import { resetCookieNoticePreference } from '../components/CookieNotice'
import { PrivacyRequestForm } from '../components/PrivacyRequestForm'
import {
  LEGAL_DOCUMENTS,
  LEGAL_NAV_LIST,
  type LegalDocSlug,
} from '../data/legalContent'

export function LegalPage({ docSlug }: { docSlug: LegalDocSlug }) {
  const doc = LEGAL_DOCUMENTS[docSlug]
  usePageTitle(doc.title, doc.intro)
  const [cookieResetDone, setCookieResetDone] = useState(false)

  return (
    <section className="page inner-page">
      <PageHeader
        eyebrow={doc.eyebrow}
        title={doc.title}
        intro={doc.intro}
        aside={
          <div className="admin-security-notes">
            <span>Version: {doc.version}</span>
            <span>Effective: {doc.effectiveDate}</span>
            <span>Jurisdiction: South Africa</span>
          </div>
        }
      />

      <div className="legal-shell">
        <nav className="legal-nav" aria-label="Legal and privacy policies">
          <span className="eyebrow" style={{ marginBottom: 4 }}>LEGAL DOCUMENTS</span>
          {LEGAL_NAV_LIST.map((item) => (
            <TransitionNavLink key={item.slug} to={`/legal/${item.slug}`}>
              {item.label}
            </TransitionNavLink>
          ))}
        </nav>

        <div style={{ display: 'grid', gap: 24 }}>
          <Reveal as="article" className="legal-document">
            {doc.sections.map((section) => (
              <section key={section.heading} className="legal-section">
                <h2>{section.heading}</h2>
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {section.bullets && (
                  <ul>
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
                {section.reviewNote && (
                  <div className="legal-review-callout">{section.reviewNote}</div>
                )}
              </section>
            ))}

            {docSlug === 'cookies' && (
              <section className="legal-section">
                <h2>4. Manage Local Notice Preference</h2>
                <p>
                  You can clear your stored cookie-banner acknowledgement so the notice is displayed again on your next visit.
                </p>
                {cookieResetDone && (
                  <SuccessBanner message="Local cookie notice preference cleared." />
                )}
                <div>
                  <button
                    type="button"
                    className="button subtle"
                    onClick={() => {
                      resetCookieNoticePreference()
                      setCookieResetDone(true)
                    }}
                  >
                    Reset local cookie preference
                  </button>
                </div>
              </section>
            )}

            {docSlug === 'data-deletion' && (
              <section className="legal-section">
                <h2>4. Signed-In Account Shortcut</h2>
                <p>
                  Already signed in? Open{' '}
                  <TransitionLink to="/account" className="editorial-link">
                    Account Settings
                  </TransitionLink>{' '}
                  for immediate self-service deletion.
                </p>
              </section>
            )}
          </Reveal>

          {(docSlug === 'privacy-enquiries' || docSlug === 'data-deletion') && (
            <Reveal delayMs={80}>
              <PrivacyRequestForm
                defaultType={docSlug === 'data-deletion' ? 'account_deletion' : 'privacy_enquiry'}
              />
            </Reveal>
          )}
        </div>
      </div>
    </section>
  )
}
