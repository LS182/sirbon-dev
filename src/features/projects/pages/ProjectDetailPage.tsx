import { ArrowLeft, ArrowRight, ArrowUpRight, Github } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { ErrorBanner, LoadingState, ProjectSchematic } from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal, TransitionLink } from '../../../shared/motion'
import { formatShortDate } from '../../../shared/utils/format'
import { CaseStudySection } from '../components/CaseStudySection'
import { useProjectDetail, usePublicProjects } from '../hooks/useProjects'

export function ProjectDetailPage() {
  const { slug } = useParams()
  const { project, loading, error } = useProjectDetail(slug)
  const { allProjects } = usePublicProjects()

  usePageTitle(project?.name || 'Project Case Study', project?.summary)

  if (loading) {
    return (
      <section className="page inner-page">
        <LoadingState label="Loading project case study…" />
      </section>
    )
  }

  if (error || !project) {
    return (
      <section className="page inner-page">
        <ErrorBanner message={error || 'Project not found'} />
        <div className="actions">
          <TransitionLink className="button" to="/projects">
            Back to projects
          </TransitionLink>
        </div>
      </section>
    )
  }

  const sections: Array<{ id: string; title: string; copy?: string; items?: string[] }> = []
  if (project.problem) {
    sections.push({ id: 'problem', title: 'Problem being solved', copy: project.problem })
  }
  if (project.contribution.length > 0) {
    sections.push({ id: 'contribution', title: 'Role & contributions', items: project.contribution })
  }
  if (project.architecture.length > 0) {
    sections.push({
      id: 'architecture',
      title: 'Architecture & implementation details',
      items: project.architecture,
    })
  }
  if (project.challenges.length > 0) {
    sections.push({
      id: 'challenges',
      title: 'Challenges & engineering decisions',
      items: project.challenges,
    })
  }

  const relatedStudies = allProjects.filter((item) => item.slug !== project.slug).slice(0, 2)

  return (
    <article className="page inner-page">
      <TransitionLink className="back-link" to="/projects">
        <ArrowLeft size={14} aria-hidden="true" /> All projects
      </TransitionLink>

      <Reveal as="header" className="case-masthead" variant="up">
        <p className="eyebrow">{project.kind}</p>
        <h1>{project.name}</h1>
        <p className="detail-summary">{project.summary}</p>

        <div className="case-ledger-grid">
          <div className="case-ledger-cell">
            <span>Overview &amp; Purpose</span>
            <p>{project.purpose}</p>
          </div>

          <div className="case-ledger-cell">
            <span>Technologies Used</span>
            {project.technologies.length > 0 ? (
              <div className="tags">
                {project.technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}
              </div>
            ) : (
              <p className="muted-copy">No technologies listed.</p>
            )}
          </div>

          <div className="case-ledger-cell">
            <span>Links &amp; Status</span>
            <div style={{ display: 'grid', gap: 8 }}>
              {project.demoUrl && (
                <a className="editorial-link" href={project.demoUrl} target="_blank" rel="noreferrer">
                  Live demonstration <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
              {project.repositoryUrl && (
                <a className="editorial-link" href={project.repositoryUrl} target="_blank" rel="noreferrer">
                  <Github size={14} aria-hidden="true" /> GitHub repository <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
              {!project.demoUrl && !project.repositoryUrl && (
                <p className="muted-copy">Documented academic engineering artefact</p>
              )}
              {project.updatedAt && (
                <span className="mono-meta">Updated {formatShortDate(project.updatedAt)}</span>
              )}
            </div>
          </div>
        </div>
      </Reveal>

      <div className="case-study-shell">
        <aside className="case-study-toc" aria-label="Case study sections">
          <p className="case-study-toc-title">On this page</p>
          <ul>
            <li>
              <a href="#system-schematic">
                <span className="mono-meta">00</span> System schematic
              </a>
            </li>
            {sections.map((section, idx) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>
                  <span className="mono-meta">{String(idx + 1).padStart(2, '0')}</span> {section.title}
                </a>
              </li>
            ))}
          </ul>

          {(project.demoUrl || project.repositoryUrl) && (
            <div style={{ paddingTop: 12, borderTop: '1px solid var(--border-hairline)', display: 'grid', gap: 8 }}>
              {project.demoUrl && (
                <a className="button primary" href={project.demoUrl} target="_blank" rel="noreferrer">
                  Live demo <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              )}
              {project.repositoryUrl && (
                <a className="button" href={project.repositoryUrl} target="_blank" rel="noreferrer">
                  <Github size={15} aria-hidden="true" /> Source code
                </a>
              )}
            </div>
          )}
        </aside>

        <div>
          <Reveal id="system-schematic" className="case-visual-stage" variant="scale">
            <ProjectSchematic project={project} />
          </Reveal>

          {sections.map((section, idx) => (
            <CaseStudySection
              key={section.id}
              id={section.id}
              number={String(idx + 1).padStart(2, '0')}
              title={section.title}
              copy={section.copy}
              items={section.items}
            />
          ))}

          {relatedStudies.length > 0 && (
            <div className="related-projects-grid" aria-label="Related case studies">
              <p className="eyebrow">CONTINUE READING</p>
              {relatedStudies.map((nextStudy) => (
                <aside key={nextStudy.slug} className="next-case-study">
                  <div>
                    <span className="mono-meta">{nextStudy.kind}</span>
                    <h3>{nextStudy.name}</h3>
                    <p>{nextStudy.summary}</p>
                  </div>
                  <TransitionLink className="button" to={`/projects/${nextStudy.slug}`}>
                    Read {nextStudy.name} <ArrowRight size={15} aria-hidden="true" />
                  </TransitionLink>
                </aside>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
