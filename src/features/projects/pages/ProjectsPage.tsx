import { ArrowUpRight, Github } from 'lucide-react'
import { useMemo, useState } from 'react'
import { siteConfig } from '../../../app/config/site'
import { EmptyState, ErrorBanner, LoadingState, PageHeader } from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal } from '../../../shared/motion'
import { ProjectCard } from '../components/ProjectCard'
import { ProjectRow } from '../components/ProjectRow'
import { usePublicProjects } from '../hooks/useProjects'

export function ProjectsPage() {
  usePageTitle(
    'Projects',
    'Documented software engineering case studies, relational database models, and synchronized GitHub repositories by Liam Victor Sirbon.',
  )
  const { allProjects, additionalProjects, loading, error } = usePublicProjects()
  const [activeFilter, setActiveFilter] = useState<string>('All')

  const filterOptions = useMemo(() => {
    const base = [
      { label: 'All', count: allProjects.length },
      {
        label: 'University group project',
        count: allProjects.filter((p) => p.kind === 'University group project').length,
      },
      {
        label: 'Database design assignment',
        count: allProjects.filter((p) => p.kind === 'Database design assignment').length,
      },
    ]
    if (additionalProjects.length > 0) {
      base.push({
        label: 'Published project',
        count: additionalProjects.length,
      })
    }
    return base
  }, [additionalProjects.length, allProjects])

  const visibleProjects = activeFilter === 'All'
    ? allProjects
    : allProjects.filter((item) => item.kind === activeFilter)

  return (
    <section className="page inner-page">
      <PageHeader
        eyebrow="PROJECTS & CASE STUDIES"
        title="Work and study projects."
        displayTitle={
          <>
            Engineering work &amp; <em>case studies</em>.
          </>
        }
        intro="Documented university software systems, normalized relational database designs, and curated repositories synchronized directly from GitHub."
        aside={
          <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
            <a className="button" href={siteConfig.githubUrl} target="_blank" rel="noreferrer">
              <Github size={16} aria-hidden="true" /> @LS182 on GitHub <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        }
      />

      <Reveal className="projects-toolbar" delayMs={80}>
        <div className="filter-bar" role="group" aria-label="Filter projects by category">
          {filterOptions.map((category) => (
            <button
              type="button"
              key={category.label}
              className={activeFilter === category.label ? 'filter-chip active' : 'filter-chip'}
              aria-pressed={activeFilter === category.label}
              onClick={() => setActiveFilter(category.label)}
            >
              <span>{category.label}</span>
              <span className="chip-count">{category.count}</span>
            </button>
          ))}
        </div>

        {loading && <LoadingState label="Checking synchronized repositories…" />}
      </Reveal>

      {error && (
        <div style={{ marginTop: 20 }}>
          <ErrorBanner message={error} />
        </div>
      )}

      <div className="projects-gallery-stack">
        {visibleProjects.length === 0 && !loading ? (
          <EmptyState message="No projects match the selected filter." />
        ) : (
          visibleProjects.map((project, index) => (
            <ProjectCard key={project.slug} project={project} index={index} />
          ))
        )}
      </div>

      {visibleProjects.length > 1 && (
        <Reveal className="projects-index-ledger" delayMs={120}>
          <div style={{ padding: '24px 0 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <p className="eyebrow">QUICK INDEX</p>
            <span className="mono-meta">{visibleProjects.length} ENTRIES</span>
          </div>
          {visibleProjects.map((project, index) => (
            <ProjectRow key={`row-${project.slug}`} project={project} index={index} />
          ))}
        </Reveal>
      )}
    </section>
  )
}
