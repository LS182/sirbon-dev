import { onRequest as middleware } from '../api/_middleware'
import { onRequest as catchall } from '../api/[[catchall]]'
import { onRequest as accountConsent } from '../api/account/consent'
import { onRequest as accountDelete } from '../api/account/delete'
import { onRequest as accountIndex } from '../api/account/index'
import { onRequest as accountPassword } from '../api/account/password'
import { onRequest as accountProfile } from '../api/account/profile'
import { onRequest as accountSessions } from '../api/account/sessions'
import { onRequest as adminEnquiries } from '../api/admin/enquiries'
import { onRequest as adminEnquiryPdf } from '../api/admin/enquiries/[id]/pdf'
import { onRequest as adminLogout } from '../api/admin/logout'
import { onRequest as adminOverview } from '../api/admin/overview'
import { onRequest as adminPrivacyRequests } from '../api/admin/privacy-requests'
import { onRequest as adminProjectSlug } from '../api/admin/projects/[slug]'
import { onRequest as adminProjectsIndex } from '../api/admin/projects/index'
import { onRequest as adminProjectsSync } from '../api/admin/projects/sync'
import { onRequest as adminReviews } from '../api/admin/reviews'
import { onRequest as adminSettings } from '../api/admin/settings'
import { onRequest as adminStatus } from '../api/admin/status'
import { onRequest as adminSyncHistory } from '../api/admin/sync-history'
import { onRequest as adminUsers } from '../api/admin/users'
import { onRequest as authForgotPassword } from '../api/auth/forgot-password'
import { onRequest as authGithubCallback } from '../api/auth/github/callback'
import { onRequest as authGithubIndex } from '../api/auth/github/index'
import { onRequest as authGoogleCallback } from '../api/auth/google/callback'
import { onRequest as authGoogleIndex } from '../api/auth/google/index'
import { onRequest as authLogin } from '../api/auth/login'
import { onRequest as authLogout } from '../api/auth/logout'
import { onRequest as authProviders } from '../api/auth/providers'
import { onRequest as authRegister } from '../api/auth/register'
import { onRequest as authResendVerification } from '../api/auth/resend-verification'
import { onRequest as authResetPassword } from '../api/auth/reset-password'
import { onRequest as authSession } from '../api/auth/session'
import { onRequest as authVerifyEmail } from '../api/auth/verify-email'
import { onRequest as enquiriesIndex } from '../api/enquiries/index'
import { onRequest as githubStatus } from '../api/github/status'
import { onRequest as health } from '../api/health'
import { onRequest as privacyRequestsIndex } from '../api/privacy-requests/index'
import { onRequest as projectSlug } from '../api/projects/[slug]'
import { onRequest as projectsIndex } from '../api/projects/index'
import { onRequest as reviewsIndex } from '../api/reviews/index'
import type { Env } from './config/env'

function resolveApiHandler(pathname: string): {
  handler: PagesFunction<Env>
  params: Record<string, string>
} {
  const path = pathname.replace(/^\/api\/?/, '').replace(/\/$/, '')

  switch (path) {
    case 'health':
      return { handler: health, params: {} }
    case 'github/status':
      return { handler: githubStatus, params: {} }
    case 'auth/providers':
      return { handler: authProviders, params: {} }
    case 'auth/session':
      return { handler: authSession, params: {} }
    case 'auth/register':
      return { handler: authRegister, params: {} }
    case 'auth/login':
      return { handler: authLogin, params: {} }
    case 'auth/verify-email':
      return { handler: authVerifyEmail, params: {} }
    case 'auth/resend-verification':
      return { handler: authResendVerification, params: {} }
    case 'auth/forgot-password':
      return { handler: authForgotPassword, params: {} }
    case 'auth/reset-password':
      return { handler: authResetPassword, params: {} }
    case 'auth/google':
      return { handler: authGoogleIndex, params: {} }
    case 'auth/google/callback':
      return { handler: authGoogleCallback, params: {} }
    case 'auth/github':
      return { handler: authGithubIndex, params: {} }
    case 'auth/github/callback':
      return { handler: authGithubCallback, params: {} }
    case 'auth/logout':
      return { handler: authLogout, params: {} }
    case 'account':
      return { handler: accountIndex, params: {} }
    case 'account/profile':
      return { handler: accountProfile, params: {} }
    case 'account/password':
      return { handler: accountPassword, params: {} }
    case 'account/sessions':
      return { handler: accountSessions, params: {} }
    case 'account/consent':
      return { handler: accountConsent, params: {} }
    case 'account/delete':
      return { handler: accountDelete, params: {} }
    case 'projects':
      return { handler: projectsIndex, params: {} }
    case 'reviews':
      return { handler: reviewsIndex, params: {} }
    case 'enquiries':
      return { handler: enquiriesIndex, params: {} }
    case 'privacy-requests':
      return { handler: privacyRequestsIndex, params: {} }
    case 'admin/status':
      return { handler: adminStatus, params: {} }
    case 'admin/logout':
      return { handler: adminLogout, params: {} }
    case 'admin/overview':
      return { handler: adminOverview, params: {} }
    case 'admin/projects':
      return { handler: adminProjectsIndex, params: {} }
    case 'admin/projects/sync':
      return { handler: adminProjectsSync, params: {} }
    case 'admin/sync-history':
      return { handler: adminSyncHistory, params: {} }
    case 'admin/enquiries':
      return { handler: adminEnquiries, params: {} }
    case 'admin/reviews':
      return { handler: adminReviews, params: {} }
    case 'admin/users':
      return { handler: adminUsers, params: {} }
    case 'admin/privacy-requests':
      return { handler: adminPrivacyRequests, params: {} }
    case 'admin/settings':
      return { handler: adminSettings, params: {} }
    default:
      break
  }

  if (path.startsWith('projects/') && !path.slice('projects/'.length).includes('/')) {
    return { handler: projectSlug, params: { slug: path.slice('projects/'.length) } }
  }

  if (path.startsWith('admin/projects/') && !path.slice('admin/projects/'.length).includes('/')) {
    return { handler: adminProjectSlug, params: { slug: path.slice('admin/projects/'.length) } }
  }

  const enquiryPdfMatch = path.match(/^admin\/enquiries\/([^/]+)\/pdf$/)
  if (enquiryPdfMatch?.[1]) {
    return { handler: adminEnquiryPdf, params: { id: decodeURIComponent(enquiryPdfMatch[1]) } }
  }

  return { handler: catchall, params: {} }
}

export async function dispatchApiRequest(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const { handler, params } = resolveApiHandler(url.pathname)

  const routeContext: PagesContext<Env> = {
    request,
    env,
    params,
    next: async () => new Response('Not found', { status: 404 }),
  }

  return middleware({
    request,
    env,
    params,
    next: () => Promise.resolve(handler(routeContext)),
  })
}
