import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { App } from '../src/app/App'
import { AdminEnquiriesSection } from '../src/features/admin/components/AdminEnquiriesSection'
import { AdminOverviewSection } from '../src/features/admin/components/AdminOverviewSection'
import { AdminProjectsSection } from '../src/features/admin/components/AdminProjectsSection'
import { AdminReviewsSection } from '../src/features/admin/components/AdminReviewsSection'
import { AdminSettingsSection } from '../src/features/admin/components/AdminSettingsSection'
import { AdminSyncHistorySection } from '../src/features/admin/components/AdminSyncHistorySection'
import { mapPublicProjectToCaseStudy } from '../src/features/projects/services/projectsApi'

function renderRoute(initialPath: string): string {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>,
  )
}

describe('redesigned frontend routes, design tokens and admin views', () => {
  it('enforces the exact 4-colour brand palette in tokens.css and removes legacy purple/neon tokens', () => {
    const tokensCss = readFileSync(
      resolve(__dirname, '../src/shared/styles/tokens.css'),
      'utf8',
    )
    expect(tokensCss).toContain('#4E794E')
    expect(tokensCss).toContain('#7F926A')
    expect(tokensCss).toContain('#6A9286')
    expect(tokensCss).toContain('#6A7A92')
    expect(tokensCss.toLowerCase()).not.toContain('#1d1d35')
  })

  it('renders all primary public routes cleanly with semantic structure and real portfolio content', () => {
    const homeHtml = renderRoute('/')
    expect(homeHtml).toContain('Victor Sirbon')
    expect(homeHtml).toContain('StudentRent')
    expect(homeHtml).toContain('SYSTEM TOPOLOGY')

    const projectsHtml = renderRoute('/projects')
    expect(projectsHtml).toContain('StudentRent')
    expect(projectsHtml).toContain('Tee2Pin Dinner Club')

    const studentRentDetailHtml = renderRoute('/projects/studentrent')
    expect(studentRentDetailHtml).toContain('StudentRent')
    expect(studentRentDetailHtml).toContain('PHP REST API')
    expect(studentRentDetailHtml).toContain('https://github.com/LS182/studentRent')

    const dinnerClubDetailHtml = renderRoute('/projects/tee2pin-dinner-club')
    expect(dinnerClubDetailHtml).toContain('Tee2Pin Dinner Club')
    expect(dinnerClubDetailHtml).toContain('DINNER_PROFILE')

    const aboutHtml = renderRoute('/about')
    expect(aboutHtml).toContain('Cape Peninsula University of Technology')
    expect(aboutHtml).toContain('Diploma in IT Applications Development')

    const experienceHtml = renderRoute('/experience')
    expect(experienceHtml).toContain('Class representative')
    expect(experienceHtml).toContain('Group leader')

    const skillsHtml = renderRoute('/skills')
    expect(skillsHtml).toContain('Spring Boot')
    expect(skillsHtml).toContain('Cloudflare')
    expect(skillsHtml).toContain('Flutter')

    const servicesHtml = renderRoute('/services')
    expect(servicesHtml).toContain('Programming languages')

    const contactHtml = renderRoute('/contact')
    expect(contactHtml).toContain('action="/api/enquiries"')
    expect(contactHtml).toContain('name="website"')

    const reviewsHtml = renderRoute('/reviews')
    expect(reviewsHtml).toContain('action="/api/reviews"')
    expect(reviewsHtml).toContain('Moderated ledger')

    const notFoundHtml = renderRoute('/non-existent-route')
    expect(notFoundHtml).toContain('404')
    expect(notFoundHtml).toContain('Page not found')
  })

  it('maps synchronized public GitHub repositories cleanly into case-study format', () => {
    const mapped = mapPublicProjectToCaseStudy({
      id: 'sync-101',
      slug: 'bankcore',
      name: 'bankcore',
      summary: 'Modular banking web application scaffold',
      description: '# Bankcore\n\nNext.js web client paired with Spring Boot API.\n\nIncludes Flyway migrations.',
      repositoryUrl: 'https://github.com/LS182/bankcore',
      technologies: ['Java', 'Spring Boot', 'TypeScript'],
      featured: false,
      published: true,
      updatedAt: '2026-01-26T10:04:08Z',
    })

    expect(mapped.kind).toBe('Published project')
    expect(mapped.repositoryUrl).toBe('https://github.com/LS182/bankcore')
    expect(mapped.technologies).toContain('Spring Boot')
    expect(mapped.architecture.length).toBeGreaterThan(0)
  })

  it('renders all redesigned admin management sections and preserves private repo warnings', () => {
    const overviewHtml = renderToStaticMarkup(
      <AdminOverviewSection
        data={{
          projectCount: 4,
          newEnquiryCount: 2,
          pendingReviewCount: 1,
          lastSync: {
            id: 'sync-1',
            started_at: '2026-11-20T10:00:00Z',
            completed_at: '2026-11-20T10:00:04Z',
            status: 'success',
            repository_count: 14,
            public_count: 12,
            private_count: 2,
          },
          integrations: {
            d1Configured: true,
            oauthConfigured: true,
            adminAllowlistConfigured: true,
            appInstallationConfigured: true,
            notificationWebhookConfigured: false,
            appOriginConfigured: true,
          },
        }}
      />,
    )
    expect(overviewHtml).toContain('Published Projects')
    expect(overviewHtml).toContain('Connected')

    const reposHtml = renderToStaticMarkup(
      <AdminProjectsSection
        projects={[
          {
            id: 'priv-1',
            slug: 'internal-system',
            name: 'internal-system',
            summary: '',
            description: null,
            demo_url: null,
            repository_id: '999',
            repository_full_name: 'LS182/internal-system',
            default_branch: 'main',
            language: null,
            topics: '[]',
            is_private: 1,
            technologies: '[]',
            featured: 0,
            published: 0,
            excluded: 1,
            sort_order: 0,
            public_name: null,
            public_summary: null,
            public_description: null,
            synced_at: '2026-11-20T10:00:00Z',
          },
        ]}
        lastSync={null}
        syncWarning={null}
        busy={false}
        onSync={async () => {}}
        onUpdateProject={async () => {}}
      />,
    )
    expect(reposHtml).toContain('Private repository — author public name, summary and description before publishing.')

    const historyHtml = renderToStaticMarkup(
      <AdminSyncHistorySection
        history={[
          {
            id: 'h1',
            started_at: '2026-11-20T10:00:00Z',
            completed_at: '2026-11-20T10:00:03Z',
            status: 'success',
            repository_count: 14,
            public_count: 14,
            private_count: 0,
            initiated_by: 'LS182',
          },
        ]}
      />,
    )
    expect(historyHtml).toContain('@LS182')

    const enquiriesHtml = renderToStaticMarkup(
      <AdminEnquiriesSection
        enquiries={[
          {
            id: 'e1',
            name: 'Sam',
            email: 'sam@example.com',
            company: 'Studio',
            project_type: 'web-app',
            budget: '5k-10k',
            description: 'Looking to collaborate on a React + API build.',
            preferred_contact: 'email',
            status: 'new',
            created_at: '2026-11-20T10:00:00Z',
          },
        ]}
        busy={false}
        onChangeStatus={async () => {}}
      />,
    )
    expect(enquiriesHtml).toContain('sam@example.com')

    const reviewsAdminHtml = renderToStaticMarkup(
      <AdminReviewsSection
        reviews={[
          {
            id: 'r1',
            name: 'Jordan',
            rating: 5,
            review: 'Great group leader on StudentRent.',
            project_reference: 'StudentRent',
            status: 'pending',
            created_at: '2026-11-20T10:00:00Z',
          },
        ]}
        busy={false}
        onModerate={async () => {}}
      />,
    )
    expect(reviewsAdminHtml).toContain('Approve')

    const settingsHtml = renderToStaticMarkup(
      <AdminSettingsSection
        settings={{ availability_note: 'Available in Cape Town', contact_headline: 'Hello' }}
        busy={false}
        onSave={async () => {}}
      />,
    )
    expect(settingsHtml).toContain('Available in Cape Town')
  })
})
