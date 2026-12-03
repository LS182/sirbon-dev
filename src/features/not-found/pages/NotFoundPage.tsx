import { ArrowLeft, ArrowRight } from 'lucide-react'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal, TransitionLink } from '../../../shared/motion'

export function NotFoundPage() {
  usePageTitle('Page Not Found')

  return (
    <section className="page inner-page">
      <Reveal className="not-found-panel">
        <p className="eyebrow">HTTP 404 // ROUTE UNRESOLVED</p>
        <p className="not-found-code" aria-hidden="true">404</p>
        <h1 style={{ marginTop: 0 }}>Page not found.</h1>
        <p className="page-intro">
          The route you requested does not exist on sirbon.dev or may have moved during curation.
        </p>
        <div className="actions">
          <TransitionLink className="button primary" to="/">
            <ArrowLeft size={16} aria-hidden="true" /> Return home
          </TransitionLink>
          <TransitionLink className="button" to="/projects">
            Explore projects <ArrowRight size={15} aria-hidden="true" />
          </TransitionLink>
        </div>
      </Reveal>
    </section>
  )
}
