import { ArrowUpRight, Github } from 'lucide-react'
import { TransitionLink } from '../../../shared/motion'
import type { CaseStudy } from '../types/project'

export function ProjectRow({ project, index }: { project: CaseStudy; index: number }) {
  return (
    <TransitionLink className="project-row" to={`/projects/${project.slug}`}>
      <div className="project-row-index">
        {project.kind === 'Published repository' ? (
          <Github size={18} aria-hidden="true" />
        ) : (
          String(index + 1).padStart(2, '0')
        )}
      </div>
      <div className="project-row-main">
        <p className="project-kind">{project.kind}</p>
        <h3>{project.name}</h3>
        <p>{project.summary}</p>
      </div>
      <div className="project-row-tools">{project.technologies.slice(0, 5).join(' · ')}</div>
      <ArrowUpRight className="project-row-arrow" size={18} aria-hidden="true" />
    </TransitionLink>
  )
}
