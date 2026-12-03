import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Database,
  Github,
  GraduationCap,
  Layers3,
  MapPin,
  Server,
  Smartphone,
  Terminal,
} from 'lucide-react'
import { useState } from 'react'
import { EmptyState, ProjectSchematic, SectionHeader } from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Magnetic, Reveal, SplitReveal, TransitionLink } from '../../../shared/motion'
import { engineeringPrinciples, profile } from '../../about'
import { usePublicProjects } from '../../projects'
import { skillGroups, type SkillGroup } from '../../skills'
import { GitHubSyncPanel } from '../components/GitHubSyncPanel'
import { HeroSystemCanvas } from '../components/HeroSystemCanvas'

function renderDomainIcon(id: SkillGroup['id']) {
  switch (id) {
    case 'languages':
      return <Code2 size={16} aria-hidden="true" />
    case 'frontend':
      return <Layers3 size={16} aria-hidden="true" />
    case 'mobile':
      return <Smartphone size={16} aria-hidden="true" />
    case 'backend':
      return <Server size={16} aria-hidden="true" />
    case 'databases':
      return <Database size={16} aria-hidden="true" />
    case 'platforms':
      return <Terminal size={16} aria-hidden="true" />
  }
}

export function HomePage() {
  usePageTitle(
    'Software Developer Portfolio',
    'Liam Victor Sirbon, software developer in Cape Town building full-stack web applications, Android apps, REST APIs, and relational database systems.',
  )
  const { featuredProjects, publishedProjects, loading } = usePublicProjects()
  const [activeSkillId, setActiveSkillId] = useState<SkillGroup['id']>('languages')

  const activeSkillGroup =
    skillGroups.find((group) => group.id === activeSkillId) ?? skillGroups[0]
  const leadProject = featuredProjects[0]
  const supportingProjects = featuredProjects.slice(1, 3)

  return (
    <div className="page">
      {/* 00: HERO */}
      <section className="hero-stage" aria-labelledby="hero-heading">
        <div className="hero-copy-col">
          <div className="hero-identity-chip">
            <img
              src={profile.portraitUrl}
              alt=""
              width={26}
              height={26}
              className="hero-avatar-mini"
            />
            <span>SOFTWARE DEVELOPER · FULL-STACK &amp; ANDROID</span>
          </div>

          <h1 id="hero-heading" className="hero-display">
            <SplitReveal text="Liam" mode="chars" delayMs={30} staggerMs={30} />
            <span className="hero-surname">
              <SplitReveal text="Victor Sirbon" mode="words" delayMs={180} staggerMs={75} />
            </span>
          </h1>

          <Reveal delayMs={220}>
            <p className="hero-lead">{profile.introduction}</p>
          </Reveal>

          <Reveal delayMs={290}>
            <div className="hero-meta-strip">
              <span>
                <MapPin size={14} aria-hidden="true" />
                {profile.location}
              </span>
              <span>
                <GraduationCap size={14} aria-hidden="true" />
                CPUT · IT Applications Development
              </span>
            </div>
          </Reveal>

          <Reveal delayMs={350}>
            <div className="actions">
              <Magnetic>
                <TransitionLink className="button primary" to="/projects">
                  Explore software projects <ArrowRight size={16} aria-hidden="true" />
                </TransitionLink>
              </Magnetic>
              <Magnetic strength={0.12}>
                <TransitionLink className="button" to="/contact">
                  Submit a project brief
                </TransitionLink>
              </Magnetic>
            </div>
          </Reveal>
        </div>

        <Reveal variant="scale" delayMs={180}>
          <HeroSystemCanvas />
        </Reveal>

        <nav className="hero-index-strip scroll-rule" aria-label="Homepage sections">
          <a className="hero-index-item" href="#perspective">
            <small>01 / PERSPECTIVE</small>
            <strong>Approach to development</strong>
          </a>
          <a className="hero-index-item" href="#selected-work">
            <small>02 / SELECTED WORK</small>
            <strong>Web, Android &amp; API builds</strong>
          </a>
          <a className="hero-index-item" href="#capabilities">
            <small>03 / CAPABILITIES</small>
            <strong>Languages, frameworks &amp; SQL</strong>
          </a>
          <a className="hero-index-item" href="#github-sync">
            <small>04 / REPOSITORIES</small>
            <strong>GitHub synchronization</strong>
          </a>
        </nav>
      </section>

      {/* 01: PERSPECTIVE */}
      <section id="perspective" className="section">
        <div className="intro-editorial-grid">
          <Reveal className="intro-sticky">
            <p className="eyebrow">01 / ENGINEERING APPROACH</p>
            <p className="intro-pullquote">
              Good software stays clear when the <span className="accent-word">data model, API, and interface</span> are designed together.
            </p>
            <p className="section-subcopy">{profile.direction}</p>
            <div className="actions">
              <TransitionLink className="editorial-link" to="/about">
                Read background &amp; profile <ArrowUpRight size={15} aria-hidden="true" />
              </TransitionLink>
            </div>
          </Reveal>

          <div className="approach-ledger">
            {engineeringPrinciples.map((item, idx) => (
              <Reveal key={item.number} as="article" className="approach-item" delayMs={idx * 75}>
                <span className="index-number">{item.number}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 02: FEATURED PROJECTS */}
      <section id="selected-work" className="section">
        <SectionHeader
          eyebrow="02 / SELECTED WORK"
          title={
            <>
              Software projects &amp; <span className="accent-word">case studies</span>.
            </>
          }
          action={
            <TransitionLink className="editorial-link" to="/projects">
              View all software projects <ArrowUpRight size={15} aria-hidden="true" />
            </TransitionLink>
          }
        />

        {featuredProjects.length === 0 ? (
          <EmptyState message="No public projects are published yet." />
        ) : (
          <div className="featured-editorial-stack">
            {leadProject && (
              <Reveal as="article" className="project-flagship" variant="scale">
                <div className="project-flagship-body">
                  <div className="project-flagship-top">
                    <div className="project-meta-line">
                      <span className="project-kind">{leadProject.kind}</span>
                      <span className="mono-meta">FEATURED // 01</span>
                    </div>
                    <h3>{leadProject.name}</h3>
                    <p>{leadProject.summary}</p>
                    <p className="muted-copy">{leadProject.purpose}</p>
                  </div>

                  <div>
                    <div className="tags" style={{ marginBottom: 16 }}>
                      {leadProject.technologies.map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                    </div>
                    <div className="project-card-links">
                      <TransitionLink className="button primary" to={`/projects/${leadProject.slug}`}>
                        Read case study <ArrowRight size={15} aria-hidden="true" />
                      </TransitionLink>
                      {leadProject.repositoryUrl && (
                        <a
                          className="editorial-link"
                          href={leadProject.repositoryUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Github size={14} aria-hidden="true" /> Source repository <ArrowUpRight size={14} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="project-flagship-visual">
                  <ProjectSchematic project={leadProject} />
                </div>
              </Reveal>
            )}

            {supportingProjects.length > 0 && (
              <div className="project-asymmetric-pair">
                {supportingProjects.map((project, index) => (
                  <Reveal
                    key={project.slug}
                    as="article"
                    className="project-asymmetric-card"
                    delayMs={index * 90}
                  >
                    <div style={{ display: 'grid', gap: 14 }}>
                      <div className="project-meta-line">
                        <span className="project-kind">{project.kind}</span>
                        <span className="mono-meta">0{index + 2}</span>
                      </div>
                      <h3>{project.name}</h3>
                      <p>{project.summary}</p>
                      <ProjectSchematic project={project} compact />
                    </div>

                    <div style={{ display: 'grid', gap: 14 }}>
                      <div className="tags">
                        {project.technologies.slice(0, 6).map((tech) => (
                          <span key={tech}>{tech}</span>
                        ))}
                      </div>
                      <div className="project-card-links">
                        <TransitionLink className="editorial-link" to={`/projects/${project.slug}`}>
                          Inspect case study <ArrowUpRight size={15} aria-hidden="true" />
                        </TransitionLink>
                        {project.repositoryUrl && (
                          <a
                            className="editorial-link"
                            href={project.repositoryUrl}
                            target="_blank"
                            rel="noreferrer"
                          >
                            GitHub <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 03: TECHNICAL CAPABILITIES */}
      <section id="capabilities" className="section">
        <SectionHeader
          eyebrow="03 / TECHNICAL CAPABILITIES"
          title={
            <>
              Tools grouped by <span className="accent-word">system layer</span>.
            </>
          }
          action={
            <TransitionLink className="editorial-link" to="/skills">
              Full technology breakdown <ArrowUpRight size={15} aria-hidden="true" />
            </TransitionLink>
          }
        />

        <Reveal className="capabilities-explorer">
          <div className="capability-tabs" role="tablist" aria-label="Technical capability categories">
            {skillGroups.map((group, idx) => {
              const selected = group.id === activeSkillId
              return (
                <button
                  key={group.id}
                  type="button"
                  role="tab"
                  id={`cap-tab-${group.id}`}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  aria-controls={`cap-panel-${group.id}`}
                  className={selected ? 'capability-tab is-active' : 'capability-tab'}
                  onClick={() => setActiveSkillId(group.id)}
                  onKeyDown={(event) => {
                    let nextIdx = -1
                    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                      nextIdx = (idx + 1) % skillGroups.length
                    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
                      nextIdx = (idx - 1 + skillGroups.length) % skillGroups.length
                    } else if (event.key === 'Home') {
                      nextIdx = 0
                    } else if (event.key === 'End') {
                      nextIdx = skillGroups.length - 1
                    }
                    if (nextIdx >= 0) {
                      event.preventDefault()
                      const targetGroup = skillGroups[nextIdx]
                      setActiveSkillId(targetGroup.id)
                      document.getElementById(`cap-tab-${targetGroup.id}`)?.focus()
                    }
                  }}
                >
                  <span className="capability-tab-label">
                    {renderDomainIcon(group.id)}
                    <span>{group.title}</span>
                  </span>
                  <span className="mono-meta">0{idx + 1}</span>
                </button>
              )
            })}
          </div>

          <div
            id={`cap-panel-${activeSkillGroup.id}`}
            role="tabpanel"
            aria-labelledby={`cap-tab-${activeSkillGroup.id}`}
            className="capability-stage"
          >
            <div className="capability-stage-head">
              <div>
                <span className="mono-meta">DOMAIN SPECIFICATION</span>
                <h3>{activeSkillGroup.title}</h3>
                <p className="section-subcopy" style={{ marginTop: 6 }}>
                  {activeSkillGroup.summary}
                </p>
              </div>
              <span className="status-badge status-public">
                {activeSkillGroup.items.length} technologies
              </span>
            </div>

            <div className="capability-chip-cloud">
              {activeSkillGroup.items.map((tech) => (
                <div key={tech} className="capability-tech-tile">
                  <strong>{tech}</strong>
                  <span aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 04: GITHUB SYNC */}
      <section id="github-sync" className="section">
        <Reveal>
          <GitHubSyncPanel publishedProjects={publishedProjects} loading={loading} />
        </Reveal>
      </section>

      {/* 05: PERSONAL STATEMENT */}
      <section className="section">
        <Reveal className="personal-statement-box">
          <div>
            <p className="eyebrow">05 / BEHIND THE CODE</p>
            <p className="mono-meta" style={{ marginTop: 10 }}>
              CAPE TOWN · CPUT
            </p>
          </div>
          <div>
            <blockquote className="statement-quote">
              “I care as much about how a database schema or API endpoint holds up under real inputs as I do about how <span className="accent-word">calm and clear</span> the interface feels.”
            </blockquote>
            <p className="statement-body">
              Based in Cape Town, I am completing my Diploma in Information Technology: Applications Development at CPUT after finishing my Higher Certificate in 2024. Serving as a class representative and leading university software project teams taught me that dependable software comes from clear communication, realistic scoping, and steady execution from database tables to deployment.
            </p>
            <div className="actions">
              <TransitionLink className="button" to="/about">
                About Liam
              </TransitionLink>
              <TransitionLink className="button subtle" to="/reviews">
                Collaborator reviews
              </TransitionLink>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 06: CTA */}
      <Reveal as="section" className="cta-strip" aria-labelledby="home-cta-heading">
        <div>
          <p className="eyebrow">06 / PROJECT ENQUIRIES</p>
          <h2 id="home-cta-heading">
            Have a software project or developer opportunity to discuss?
          </h2>
          <p>
            Submit a structured project brief with your target platform, deliverables, and scope, and download a formatted PDF summary for your records.
          </p>
        </div>
        <div className="actions-inline">
          <Magnetic>
            <TransitionLink className="button primary" to="/contact">
              Open project brief form <ArrowRight size={16} aria-hidden="true" />
            </TransitionLink>
          </Magnetic>
        </div>
      </Reveal>
    </div>
  )
}
