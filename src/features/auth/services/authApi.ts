import { apiRequest } from '../../../shared/api/client'
import type {
  AccountOverviewResponse,
  AdminAuthStatus,
  AuthProvidersStatus,
  UserSessionResponse,
} from '../types/auth'

export const GITHUB_OAUTH_LOGIN_URL = '/api/auth/github'

export function buildGoogleOAuthUrl(options?: {
  redirect?: string
  consent?: boolean
  policyVersion?: string
}): string {
  const params = new URLSearchParams()
  if (options?.redirect) params.set('redirect', options.redirect)
  if (options?.consent) params.set('consent', '1')
  if (options?.policyVersion) params.set('policyVersion', options.policyVersion)
  const qs = params.toString()
  return qs ? `/api/auth/google?${qs}` : '/api/auth/google'
}

export function fetchAuthProviders(): Promise<AuthProvidersStatus> {
  return apiRequest<AuthProvidersStatus>('/api/auth/providers')
}

export function fetchUserSession(): Promise<UserSessionResponse> {
  return apiRequest<UserSessionResponse>('/api/auth/session')
}

export function registerAccount(payload: {
  email: string
  password: string
  displayName: string
  acceptTerms: boolean
  acceptPrivacy: boolean
  policyVersion: string
  website?: string
}) {
  return apiRequest<{
    registered: boolean
    verificationEmailStatus: 'sent' | 'not_configured' | 'failed'
    csrfToken: string
  }>('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function loginWithPassword(payload: {
  email: string
  password: string
  website?: string
}) {
  return apiRequest<UserSessionResponse>('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function verifyEmailToken(token: string) {
  return apiRequest<{ verified: boolean }>('/api/auth/verify-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  })
}

export function resendVerificationEmail(csrfToken: string) {
  return apiRequest<{
    sent: boolean
    alreadyVerified?: boolean
    deliveryStatus?: string
    warning?: string
  }>('/api/auth/resend-verification', {
    method: 'POST',
    headers: { 'X-CSRF-Token': csrfToken },
  })
}

export function requestPasswordReset(email: string, website = '') {
  return apiRequest<{ accepted: boolean; emailDeliveryConfigured: boolean }>(
    '/api/auth/forgot-password',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, website }),
    },
  )
}

export function submitPasswordReset(token: string, newPassword: string) {
  return apiRequest<{ reset: boolean }>('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, newPassword }),
  })
}

export async function logoutCurrentSession(csrfToken: string): Promise<void> {
  await apiRequest('/api/auth/logout', {
    method: 'POST',
    headers: { 'X-CSRF-Token': csrfToken },
  })
}

export function fetchAccountOverview(): Promise<AccountOverviewResponse> {
  return apiRequest<AccountOverviewResponse>('/api/account')
}

export function updateAccountProfile(displayName: string, csrfToken: string) {
  return apiRequest<{ updated: boolean; displayName: string }>('/api/account/profile', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
    },
    body: JSON.stringify({ displayName }),
  })
}

export function changeAccountPassword(
  currentPassword: string,
  newPassword: string,
  csrfToken: string,
) {
  return apiRequest<{ updated: boolean }>('/api/account/password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  })
}

export function revokeAccountSession(
  params: { sessionId?: string; revokeAllOthers?: boolean },
  csrfToken: string,
) {
  return apiRequest<{ revoked: boolean }>('/api/account/sessions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
    },
    body: JSON.stringify(params),
  })
}

export function recordAccountConsent(
  policyTypes: Array<'terms_and_conditions' | 'privacy_policy' | 'cookie_policy'>,
  policyVersion: string,
  csrfToken: string,
) {
  return apiRequest<{ recorded: boolean }>('/api/account/consent', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
    },
    body: JSON.stringify({ policyTypes, policyVersion }),
  })
}

export function requestAccountDeletion(
  payload: { confirmEmail: string; reason: string; immediateDelete: boolean },
  csrfToken: string,
) {
  return apiRequest<{ deleted?: boolean; deletionRequested?: boolean; requestId: string }>(
    '/api/account/delete',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify(payload),
    },
  )
}

export function fetchAdminAuthStatus(): Promise<AdminAuthStatus> {
  return apiRequest<AdminAuthStatus>('/api/admin/status')
}

export async function logoutAdmin(csrfToken: string): Promise<void> {
  await apiRequest('/api/admin/logout', {
    method: 'POST',
    headers: { 'X-CSRF-Token': csrfToken },
  })
}
