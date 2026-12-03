import { lazy, Suspense } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { AboutPage } from '../../features/about'
import { ContactPage } from '../../features/contact'
import { ExperiencePage } from '../../features/experience'
import { HomePage } from '../../features/home'
import { LegalPage } from '../../features/legal'
import { NotFoundPage } from '../../features/not-found'
import { ProjectDetailPage, ProjectsPage } from '../../features/projects'
import { ReviewsPage } from '../../features/reviews'
import { ServicesPage } from '../../features/services'
import { SkillsPage } from '../../features/skills'
import { LoadingState } from '../../shared/components'

const AuthPage = lazy(() =>
  import('../../features/auth').then((module) => ({ default: module.AuthPage })),
)

const AccountPage = lazy(() =>
  import('../../features/account').then((module) => ({ default: module.AccountPage })),
)

const AdminLoginPage = lazy(() =>
  import('../../features/auth').then((module) => ({ default: module.AdminLoginPage })),
)

const AdminDashboardPage = lazy(() =>
  import('../../features/admin').then((module) => ({ default: module.AdminDashboardPage })),
)

export function AppRoutes() {
  const location = useLocation()

  return (
    <Suspense fallback={<section className="page inner-page"><LoadingState /></section>}>
      <div key={location.pathname} className="route-stage">
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/legal/privacy" element={<LegalPage docSlug="privacy" />} />
          <Route path="/legal/terms" element={<LegalPage docSlug="terms" />} />
          <Route path="/legal/cookies" element={<LegalPage docSlug="cookies" />} />
          <Route path="/legal/data-deletion" element={<LegalPage docSlug="data-deletion" />} />
          <Route path="/legal/acceptable-use" element={<LegalPage docSlug="acceptable-use" />} />
          <Route path="/legal/privacy-enquiries" element={<LegalPage docSlug="privacy-enquiries" />} />
          <Route path="/admin" element={<AdminLoginPage />} />
          <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </Suspense>
  )
}
