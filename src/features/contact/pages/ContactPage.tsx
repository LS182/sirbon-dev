import { ArrowUpRight, Clock, FileText, Github, MapPin } from 'lucide-react'
import { siteConfig } from '../../../app/config/site'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal } from '../../../shared/motion'
import { ContactForm } from '../components/ContactForm'

export function ContactPage() {
  usePageTitle(
    'Project Enquiries & Contact',
    'Submit a structured software project brief or contact Liam Victor Sirbon in Cape Town for engineering opportunities.',
  )

  return (
    <section className="page inner-page contact-page">
      <Reveal className="contact-sidebar">
        <p className="eyebrow">PROJECT BRIEF &amp; CONTACT</p>
        <h1>Discuss a project or software role.</h1>
        <p className="page-intro">
          Use this structured brief to share a web, Android, API, or database project, or to reach out regarding graduate and junior software engineering opportunities. You can also download a PDF copy of your brief after submitting.
        </p>

        <div className="contact-details">
          <div>
            <span><MapPin size={12} aria-hidden="true" style={{ display: 'inline', marginRight: 5 }} /> Location</span>
            <strong>{siteConfig.location}</strong>
          </div>
          <div>
            <span><Clock size={12} aria-hidden="true" style={{ display: 'inline', marginRight: 5 }} /> Timezone</span>
            <strong>South Africa Standard Time (SAST, UTC+2)</strong>
          </div>
          <div>
            <span><FileText size={12} aria-hidden="true" style={{ display: 'inline', marginRight: 5 }} /> Brief Output</span>
            <strong>Stored securely and exportable as PDF</strong>
          </div>
          <div>
            <span><Github size={12} aria-hidden="true" style={{ display: 'inline', marginRight: 5 }} /> GitHub</span>
            <a href={siteConfig.githubUrl} target="_blank" rel="noreferrer">
              {siteConfig.githubHandle} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </Reveal>

      <Reveal delayMs={80}>
        <ContactForm />
      </Reveal>
    </section>
  )
}
