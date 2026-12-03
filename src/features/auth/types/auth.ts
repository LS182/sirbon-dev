export interface AuthenticatedUser {
  id?: string
  userId?: string
  email: string
  emailVerified: boolean
  displayName: string
  avatarUrl?: string | null
  role: 'user' | 'admin'
  isAdmin: boolean
  status?: 'active' | 'deletion_requested' | 'disabled'
  authProvider?: string
  hasPassword?: boolean
}

export interface UserSessionResponse {
  authenticated: boolean
  user: AuthenticatedUser | null
  csrfToken: string
}

export interface AuthProvidersStatus {
  emailPasswordEnabled: boolean
  googleOAuthEnabled: boolean
  githubAdminOAuthEnabled: boolean
  emailDeliveryConfigured: boolean
  currentPolicyVersion: string
}

export interface AdminAuthStatus {
  authenticated: boolean
  githubLogin?: string
  csrfToken?: string
}

export interface ActiveSessionItem {
  id: string
  auth_provider: string
  user_agent: string | null
  created_at: string
  last_seen_at: string
  expires_at: string
  isCurrent: boolean
}

export interface PolicyConsentRecord {
  id: string
  policy_type: 'terms_and_conditions' | 'privacy_policy' | 'cookie_policy'
  policy_version: string
  accepted_at: string
}

export interface UserPrivacyRequestItem {
  id: string
  request_type: 'account_deletion' | 'data_access' | 'data_correction' | 'privacy_enquiry'
  details: string
  status: 'pending' | 'in_progress' | 'completed' | 'rejected'
  admin_note: string | null
  created_at: string
}

export interface AccountOverviewResponse {
  user: AuthenticatedUser
  csrfToken: string
  sessions: ActiveSessionItem[]
  consents: PolicyConsentRecord[]
  privacyRequests: UserPrivacyRequestItem[]
}
