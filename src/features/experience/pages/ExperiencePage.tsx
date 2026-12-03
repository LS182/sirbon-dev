import { ArrowRight, GraduationCap, Users } from 'lucide-react'
import { PageHeader } from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal, TransitionLink } from '../../../shared/motion'
import { education, experience } from '../data/experience'

export function ExperiencePage() {
  usePageTitle(
    'Experience & Education',
    'Academic studies at Cape Peninsula University of Technology (CPUT) and student leadership roles of Liam Victor Sirbon.',
  )

  return (
    <section className="page inner-page">
      <PageHeader
        eyebrow="EXPERIENCE & EDUCATION"
        title="A practical course of study."
        displayTitle={
          <>
            Academic foundation &amp; <em>team leadership</em>.
          </>
        }
        intro="Formal IT Applications Development study at Cape Peninsula University of Technology (CPUT), paired with cohort representation and collaborative software project leadership."
      />

      <div className="timeline-layout">
        <Reveal>
          <h2 className="column-heading">
            <GraduationCap size={20} aria-hidden="true" /> Education
          </h2>
          <div className="timeline">
            {education.map((item) => (
              <article key={item.title}>
                <time>{item.period}</time>
                <div>
                  <h3>{item.title}</h3>
                  <p className="timeline-place">{item.institution}</p>
                  <p>{item.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal delayMs={100}>
          <h2 className="column-heading">
            <Users size={20} aria-hidden="true" /> Leadership and collaboration
          </h2>
          <div className="timeline">
            {experience.map((item) => (
              <article key={item.title}>
                <time>{item.period}</time>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </div>

      <Reveal className="cta-strip">
        <div>
          <p className="eyebrow">APPLIED PRACTICE</p>
          <h2>See coursework and group leadership applied in code.</h2>
          <p>Read the StudentRent full-stack accommodation platform and Tee2Pin 3NF database design case studies.</p>
        </div>
        <TransitionLink className="button primary" to="/projects">
          View case studies <ArrowRight size={16} aria-hidden="true" />
        </TransitionLink>
      </Reveal>
    </section>
  )
}
