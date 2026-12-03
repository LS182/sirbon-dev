import { ArrowRight, Code2, Database, Layers3, Server, Smartphone, Terminal } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal, TransitionLink } from '../../../shared/motion'
import { skillGroups, type SkillGroup } from '../data/skills'

function renderCategoryIcon(id: SkillGroup['id']) {
  switch (id) {
    case 'languages':
      return <Code2 size={19} aria-hidden="true" />
    case 'frontend':
      return <Layers3 size={19} aria-hidden="true" />
    case 'mobile':
      return <Smartphone size={19} aria-hidden="true" />
    case 'backend':
      return <Server size={19} aria-hidden="true" />
    case 'databases':
      return <Database size={19} aria-hidden="true" />
    case 'platforms':
      return <Terminal size={19} aria-hidden="true" />
  }
}

export function SkillsPage() {
  usePageTitle(
    'Skills & Technologies',
    'Programming languages, frameworks, databases, and cloud platforms used by Liam Victor Sirbon.',
  )
  const [selectedCategory, setSelectedCategory] = useState<'all' | SkillGroup['id']>('all')

  const visibleGroups = selectedCategory === 'all'
    ? skillGroups
    : skillGroups.filter((group) => group.id === selectedCategory)

  return (
    <section className="page inner-page skills-page">
      <PageHeader
        eyebrow="SKILLS & TECHNOLOGIES"
        title="Tools by purpose."
        displayTitle={
          <>
            Technologies organised by <em>engineering role</em>.
          </>
        }
        intro="Capabilities across programming languages, web and mobile interfaces, backend APIs, normalized databases, and cloud deployment tools—grouped honestly by function rather than arbitrary percentages."
      />

      <Reveal style={{ marginTop: 28 }}>
        <div className="filter-bar" role="group" aria-label="Filter technology domains">
          <button
            type="button"
            className={selectedCategory === 'all' ? 'filter-chip active' : 'filter-chip'}
            aria-pressed={selectedCategory === 'all'}
            onClick={() => setSelectedCategory('all')}
          >
            All domains <span className="chip-count">{skillGroups.length}</span>
          </button>
          {skillGroups.map((group) => (
            <button
              type="button"
              key={group.id}
              className={selectedCategory === group.id ? 'filter-chip active' : 'filter-chip'}
              aria-pressed={selectedCategory === group.id}
              onClick={() => setSelectedCategory(group.id)}
            >
              {group.title}
            </button>
          ))}
        </div>
      </Reveal>

      <div className="skill-category-grid">
        {visibleGroups.map((group, idx) => (
          <Reveal key={group.id} as="article" className="skill-card" delayMs={idx * 70}>
            <div className="skill-card-head">
              <div className="skill-card-icon">{renderCategoryIcon(group.id)}</div>
              <span className="index-number">0{skillGroups.indexOf(group) + 1}</span>
            </div>
            <div>
              <h2>{group.title}</h2>
              <p className="muted-copy" style={{ fontSize: 13.5, margin: '6px 0 0', lineHeight: 1.55 }}>
                {group.summary}
              </p>
            </div>
            <ul>
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>

      <Reveal className="cta-strip">
        <div>
          <p className="eyebrow">IN PRODUCTION &amp; STUDY</p>
          <h2>Explore how these tools come together in real builds.</h2>
          <p>
            From React, PHP REST APIs, and MySQL in StudentRent to Cloudflare Workers, D1, and TypeScript powering sirbon.dev.
          </p>
        </div>
        <div className="actions-inline">
          <TransitionLink className="button primary" to="/projects">
            Inspect projects <ArrowRight size={16} aria-hidden="true" />
          </TransitionLink>
          <TransitionLink className="button" to="/services">
            Focus &amp; capabilities
          </TransitionLink>
        </div>
      </Reveal>
    </section>
  )
}
