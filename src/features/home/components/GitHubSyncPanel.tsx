import { ArrowUpRight, CheckCircle2, GitBranch, Github, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { siteConfig } from '../../../app/config/site'
import { TransitionLink } from '../../../shared/motion'
import { formatShortDate } from '../../../shared/utils/format'
import {
  fetchGitHubPublicStatus,
  type GitHubIntegrationPublicStatus,
} from '../../projects/services/projectsApi'
import type { PublicProject } from '../../projects/types/project'

interface GitHubSyncPanelProps {
  publishedProjects: PublicProject[]
  loading: boolean
}

const VERIFIED_REPOSITORIES = [
  {
    name: 'LS182/JCMS',
    language: 'Java · Android XML · Spring Boot · MySQL',
    description:
      'Jogging Club Management System with a Java Android client and containerized Spring Boot REST API for members, sessions, bookings, and attendance.',
    url: 'https://github.com/LS182/JCMS',
  },
  {
    name: 'LS182/studentRent',
    language: 'TypeScript · React · PHP REST · MySQL',
    description:
      'Student accommodation platform for CPUT students with landlord listing management and WhatsApp contact integration.',
    url: 'https://github.com/LS182/studentRent',
  },
  {
    name: 'LS182/sirbon-dev',
    language: 'TypeScript · React · Cloudflare Workers · D1',
    description:
      'Portfolio, account platform, and content management application running on Cloudflare Workers and D1.',
    url: 'https://github.com/LS182/sirbon-dev',
  },
] as const

export function GitHubSyncPanel({ publishedProjects, loading }: GitHubSyncPanelProps) {
  const [status, setStatus] = useState<GitHubIntegrationPublicStatus | null>(null)

  useEffect(() => {
    let active = true
    fetchGitHubPublicStatus()
      .then((res) => {
        if (active) setStatus(res)
      })
      .catch(() => {
        if (active) setStatus(null)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="github-architecture-panel">
      <div>
        <p className="eyebrow">04 / GITHUB SYNCHRONIZATION</p>
        <h2 className="editorial-heading">
          Connected directly to <span className="accent-word">github.com/LS182</span>.
        </h2>
        <p className="section-subcopy">
          Sirbon.dev synchronizes repositories from GitHub into Cloudflare D1, caches public README metadata, allows manual project curation in the Admin Console, and keeps private repositories hidden by default.
        </p>

        <div className="github-status-pills" aria-label="GitHub integration readiness">
          <span className="status-badge status-public">
            <CheckCircle2 size={12} aria-hidden="true" />
            Public discovery active
          </span>
          <span className="status-badge status-private">
            <ShieldCheck size={12} aria-hidden="true" />
            Private repo redaction enforced
          </span>
          {status?.privateRepositoriesEnabled && (
            <span className="status-badge status-approved">
              <GitBranch size={12} aria-hidden="true" />
              GitHub App installation linked
            </span>
          )}
        </div>

        <div className="actions">
          <a className="button primary" href={siteConfig.githubUrl} target="_blank" rel="noreferrer">
            <Github size={16} aria-hidden="true" /> Visit @LS182 on GitHub <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <TransitionLink className="button" to="/projects">
            Browse all projects
          </TransitionLink>
        </div>
      </div>

      <div className="github-repo-feed" aria-label="Highlighted and synchronized repositories">
        {publishedProjects.slice(0, 3).map((repo) => (
          <TransitionLink
            key={repo.id}
            to={`/projects/${repo.slug}`}
            className="github-repo-card"
          >
            <div>
              <h4>{repo.name}</h4>
              <p>{repo.summary || 'Curated software repository synchronized via Cloudflare D1.'}</p>
              <span className="mono-meta" style={{ display: 'inline-block', marginTop: 8 }}>
                {repo.technologies.slice(0, 4).join(' · ')}
                {repo.updatedAt ? ` · Updated ${formatShortDate(repo.updatedAt)}` : ''}
              </span>
            </div>
            <ArrowUpRight size={16} aria-hidden="true" style={{ flexShrink: 0, color: 'var(--color-tertiary)' }} />
          </TransitionLink>
        ))}

        {VERIFIED_REPOSITORIES.filter(
          (verified) =>
            !publishedProjects.some(
              (p) => p.repositoryUrl?.toLowerCase() === verified.url.toLowerCase(),
            ),
        ).map((repo) => (
          <a
            key={repo.name}
            href={repo.url}
            target="_blank"
            rel="noreferrer"
            className="github-repo-card"
          >
            <div>
              <h4>{repo.name}</h4>
              <p>{repo.description}</p>
              <span className="mono-meta" style={{ display: 'inline-block', marginTop: 8 }}>
                {repo.language}
              </span>
            </div>
            <ArrowUpRight size={16} aria-hidden="true" style={{ flexShrink: 0, color: 'var(--color-tertiary)' }} />
          </a>
        ))}

        {loading && (
          <p className="mono-meta" style={{ margin: '4px 0 0' }}>
            Checking synchronized D1 repository records…
          </p>
        )}
      </div>
    </div>
  )
}
