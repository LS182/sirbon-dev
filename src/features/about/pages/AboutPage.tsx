import { ArrowRight, GraduationCap, Users } from 'lucide-react'
import { PageHeader, PortraitCard } from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Magnetic, Reveal, TransitionLink } from '../../../shared/motion'
import { education, experience } from '../../experience'
import { engineeringPrinciples } from '../data/profile'

export function AboutPage() {
  usePageTitle(
    'About',
    'Background, CPUT IT Applications Development studies, and software engineering approach of Liam Victor Sirbon in Cape Town.',
  )

  return (
    <section className="page inner-page about-page">
      <PageHeader
        eyebrow="ABOUT LIAM"
        title="Learning by building, from the data layer outward."
        displayTitle={
          <>
            Learning by building, from the <em>data layer</em> outward.
          </>
        }
        intro="Based in Cape Town, South Africa — focused on full-stack web engineering, clean relational schemas, and practical software applications."
        aside={<PortraitCard compact />}
      />

      <div className="about-editorial-grid">
        <Reveal as="article" className="about-editorial-card">
          <span className="index-number">01 / BACKGROUND &amp; DIRECTION</span>
          <h2>Engineering grounded in systems</h2>
          <p>
            I am Liam Victor Sirbon, a software developer and IT Applications Development student based in Cape Town. I work across web applications, REST APIs, relational databases, and mobile interfaces, with a strong interest in how separate layers of a system fit together reliably.
          </p>
          <p>
            At Cape Peninsula University of Technology (CPUT), I completed a Higher Certificate in 2024 and am completing my Diploma in IT Applications Development (2025–2027). Through coursework and independent projects, I build with Java, TypeScript, JavaScript, Python, C++, React, Spring Boot, Flutter/Dart, PHP, MySQL, Cloudflare, Docker, and Linux.
          </p>
        </Reveal>

        <Reveal as="article" className="about-editorial-card" delayMs={100}>
          <span className="index-number">02 / HOW I WORK</span>
          <h2>Clarity before complexity</h2>
          <p>
            I begin every build with the actual problem: what data moves through the system, who relies on it, and where assumptions could fail. Defining entities and API contracts early makes both the backend and the user interface cleaner to build and maintain.
          </p>
          <p>
            Alongside technical implementation, working as a university class representative and project group leader taught me how to coordinate teams, translate requirements into concrete tasks, and communicate clearly under deadlines.
          </p>
        </Reveal>
      </div>

      <div className="principles" aria-label="Engineering principles">
        {engineeringPrinciples.map((principle, idx) => (
          <Reveal key={principle.number} as="article" className="principle-item" delayMs={idx * 90}>
            <span className="index-number">{principle.number}</span>
            <h3>{principle.title}</h3>
            <p>{principle.description}</p>
          </Reveal>
        ))}
      </div>

      <div className="timeline-layout" style={{ marginTop: 64 }}>
        <Reveal>
          <h2 className="column-heading">
            <GraduationCap size={20} aria-hidden="true" /> Academic foundation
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
            <Users size={20} aria-hidden="true" /> Leadership &amp; collaboration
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
          <p className="eyebrow">NEXT STEP</p>
          <h2>Want to see how this translates into documented work?</h2>
          <p>Explore engineering case studies, normalized database diagrams, and synchronized GitHub repositories.</p>
        </div>
        <div className="actions-inline">
          <Magnetic>
            <TransitionLink className="button primary" to="/projects">
              Explore projects <ArrowRight size={16} aria-hidden="true" />
            </TransitionLink>
          </Magnetic>
          <TransitionLink className="button" to="/contact">
            Contact Liam
          </TransitionLink>
        </div>
      </Reveal>
    </section>
  )
}
