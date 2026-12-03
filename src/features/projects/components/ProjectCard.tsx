import { ArrowRight, ArrowUpRight, Github } from 'lucide-react'
import { ProjectSchematic } from '../../../shared/components'
import { Reveal, TransitionLink } from '../../../shared/motion'
import type { CaseStudy } from '../types/project'

interface ProjectCardProps {
  project: CaseStudy
  index?: number
}

export function ProjectCard({ project, index = 0 }: ProjectCardProps) {
  const reversed = index % 2 === 1

  return (
    <Reveal
      as="article"
      className={reversed ? 'project-flagship is-reversed' : 'project-flagship'}
      delayMs={Math.min(index * 80, 240)}
    >
      <div className="project-flagship-body">
        <div className="project-flagship-top">
          <div className="project-meta-line">
            <span className="project-kind">{project.kind}</span>
            <span className="mono-meta">CASE // {String(index + 1).padStart(2, '0')}</span>
          </div>
          <h3>{project.name}</h3>
          <p>{project.summary}</p>
          {project.purpose && project.purpose !== project.summary && (
            <p className="muted-copy" style={{ fontSize: 14.5 }}>
              {project.purpose}
            </p>
          )}
        </div>

        <div>
          {project.technologies.length > 0 && (
            <div className="tags" style={{ marginBottom: 18 }}>
              {project.technologies.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          )}

          <div className="project-card-links">
            <TransitionLink className="button primary" to={`/projects/${project.slug}`}>
              Read case study <ArrowRight size={15} aria-hidden="true" />
            </TransitionLink>

            {project.demoUrl && (
              <a className="button" href={project.demoUrl} target="_blank" rel="noreferrer">
                Live demo <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            )}

            {project.repositoryUrl && (
              <a className="editorial-link" href={project.repositoryUrl} target="_blank" rel="noreferrer">
                <Github size={14} aria-hidden="true" /> Repository <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="project-flagship-visual">
        <ProjectSchematic project={project} />
      </div>
    </Reveal>
  )
}
