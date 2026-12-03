import { ArrowRight } from 'lucide-react'
import { PageHeader } from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal, TransitionLink } from '../../../shared/motion'
import { profile } from '../../about'
import { skillGroups } from '../../skills'

export function ServicesPage() {
  usePageTitle('Focus & Capabilities', profile.direction)

  return (
    <section className="page inner-page services-page">
      <PageHeader
        eyebrow="FOCUS & CAPABILITIES"
        title="Areas of development work."
        displayTitle={
          <>
            Areas of practical <em>software engineering</em>.
          </>
        }
        intro={profile.direction}
      />

      <div className="capability-list">
        {skillGroups.map((group, index) => (
          <Reveal className="capability-row" as="article" key={group.id} delayMs={index * 60}>
            <span className="index-number">{String(index + 1).padStart(2, '0')}</span>
            <h2>{group.title}</h2>
            <div>
              <p>{group.summary}</p>
              <p className="mono-meta" style={{ marginTop: 8 }}>{group.items.join(' · ')}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="cta-strip">
        <div>
          <p className="eyebrow">ENQUIRIES</p>
          <h2>Interested in collaborating or discussing a role?</h2>
          <p>Use the contact form to share an opportunity, project scope or technical question.</p>
        </div>
        <TransitionLink className="button primary" to="/contact">
          Get in touch <ArrowRight size={16} aria-hidden="true" />
        </TransitionLink>
      </Reveal>
    </section>
  )
}
