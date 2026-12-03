import { apiRequest } from '../../../shared/api/client'
import type { CaseStudy, PublicProject } from '../types/project'

export interface GitHubIntegrationPublicStatus {
  configured: boolean
  oauthConfigured: boolean
  publicRepositoriesEnabled: boolean
  privateRepositoriesEnabled: boolean
}

export function mapPublicProjectToCaseStudy(project: PublicProject): CaseStudy {
  const paragraphs = (project.description || '')
    .split(/\n{2,}/)
    .map((line) => line.replace(/^#+\s*/, '').trim())
    .filter(Boolean)

  const primaryPurpose =
    paragraphs[0] ||
    project.summary ||
    'Software repository synchronized from GitHub.'
  const detailItems = paragraphs.slice(1, 5)

  return {
    slug: project.slug,
    name: project.name,
    kind: 'Published repository',
    summary: project.summary || primaryPurpose,
    purpose: primaryPurpose,
    problem: '',
    technologies: project.technologies,
    architecture: detailItems,
    contribution: [],
    challenges: [],
    featured: project.featured,
    repositoryUrl: project.repositoryUrl,
    demoUrl: project.demoUrl,
    updatedAt: project.updatedAt,
  }
}

export async function fetchPublicProjects(): Promise<PublicProject[]> {
  const data = await apiRequest<{ projects: PublicProject[] }>('/api/projects')
  return data.projects
}

export async function fetchPublicProjectBySlug(slug: string): Promise<PublicProject> {
  const data = await apiRequest<{ project: PublicProject }>(`/api/projects/${encodeURIComponent(slug)}`)
  return data.project
}

export async function fetchGitHubPublicStatus(): Promise<GitHubIntegrationPublicStatus> {
  return apiRequest<GitHubIntegrationPublicStatus>('/api/github/status')
}
