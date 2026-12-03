import { useEffect, useMemo, useState } from 'react'
import { caseStudies, EXCLUDED_SOFTWARE_SLUGS } from '../data/caseStudies'
import {
  fetchPublicProjectBySlug,
  fetchPublicProjects,
  mapPublicProjectToCaseStudy,
} from '../services/projectsApi'
import type { CaseStudy, PublicProject } from '../types/project'

function normalizeRepoUrl(url: string | undefined): string {
  return (url || '').trim().replace(/\/+$/, '').toLowerCase()
}

function mergeCaseStudyWithSynced(study: CaseStudy, synced?: PublicProject): CaseStudy {
  if (!synced) return study
  return {
    ...study,
    summary: synced.summary?.trim() ? study.summary : study.summary,
    repositoryUrl: synced.repositoryUrl || study.repositoryUrl,
    demoUrl: synced.demoUrl || study.demoUrl,
    updatedAt: synced.updatedAt || study.updatedAt,
    featured: synced.featured || study.featured,
    technologies:
      synced.technologies.length > 0
        ? Array.from(new Set([...study.technologies, ...synced.technologies]))
        : study.technologies,
  }
}

export function usePublicProjects() {
  const [publishedProjects, setPublishedProjects] = useState<PublicProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchPublicProjects()
      .then((projects) => {
        if (active) {
          setPublishedProjects(
            projects.filter((p) => !EXCLUDED_SOFTWARE_SLUGS.has(p.slug.toLowerCase())),
          )
        }
      })
      .catch((issue) => {
        if (active) setError(issue instanceof Error ? issue.message : 'Unable to load synchronized projects')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const enrichedCaseStudies = useMemo(
    () =>
      caseStudies.map((study) => {
        const studyRepo = normalizeRepoUrl(study.repositoryUrl)
        const match = publishedProjects.find(
          (item) =>
            item.slug.toLowerCase() === study.slug.toLowerCase() ||
            (studyRepo && normalizeRepoUrl(item.repositoryUrl) === studyRepo),
        )
        return mergeCaseStudyWithSynced(study, match)
      }),
    [publishedProjects],
  )

  const additionalProjects: CaseStudy[] = useMemo(() => {
    const knownSlugs = new Set(caseStudies.map((s) => s.slug.toLowerCase()))
    const knownRepos = new Set(
      caseStudies.map((s) => normalizeRepoUrl(s.repositoryUrl)).filter(Boolean),
    )

    return publishedProjects
      .filter((project) => {
        const slug = project.slug.toLowerCase()
        const repo = normalizeRepoUrl(project.repositoryUrl)
        if (EXCLUDED_SOFTWARE_SLUGS.has(slug)) return false
        if (knownSlugs.has(slug)) return false
        if (repo && knownRepos.has(repo)) return false
        return true
      })
      .map(mapPublicProjectToCaseStudy)
  }, [publishedProjects])

  const allProjects = useMemo(
    () => [...enrichedCaseStudies, ...additionalProjects],
    [additionalProjects, enrichedCaseStudies],
  )

  const featuredProjects = useMemo(
    () => allProjects.filter((project) => project.featured),
    [allProjects],
  )

  return {
    allProjects,
    additionalProjects,
    publishedProjects,
    featuredProjects,
    loading,
    error,
  }
}

export function useProjectDetail(slug: string | undefined) {
  const normalizedSlug = slug?.toLowerCase()
  const isExcluded = normalizedSlug ? EXCLUDED_SOFTWARE_SLUGS.has(normalizedSlug) : false
  const study = !isExcluded
    ? caseStudies.find((item) => item.slug.toLowerCase() === normalizedSlug)
    : undefined

  const [apiProject, setApiProject] = useState<PublicProject | null>(null)
  const [loading, setLoading] = useState(!study && !isExcluded)
  const [error, setError] = useState(isExcluded ? 'Project not found in software portfolio' : '')

  useEffect(() => {
    if (!slug || isExcluded) return
    let active = true
    fetchPublicProjectBySlug(slug)
      .then((project) => {
        if (active) setApiProject(project)
      })
      .catch((issue) => {
        if (active && !study) {
          setError(issue instanceof Error ? issue.message : 'Project not found')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [isExcluded, slug, study])

  const project: CaseStudy | null = isExcluded
    ? null
    : study
      ? mergeCaseStudyWithSynced(study, apiProject || undefined)
      : apiProject
        ? mapPublicProjectToCaseStudy(apiProject)
        : null

  return {
    project,
    loading: !study && !isExcluded && loading,
    error: isExcluded ? 'Project not found' : !study ? error : '',
  }
}
