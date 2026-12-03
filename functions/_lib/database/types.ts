export interface ProjectRow {
  id: string
  slug: string
  name: string
  summary: string
  description: string | null
  repository_url: string | null
  demo_url: string | null
  technologies: string
  featured: number | boolean
  published: number | boolean
  excluded: number | boolean
  is_private: number | boolean
  repository_id: string | null
  repository_full_name: string | null
  default_branch: string | null
  language: string | null
  topics: string
  readme_cached: string | null
  public_name: string | null
  public_summary: string | null
  public_description: string | null
  sort_order: number
  synced_at: string | null
  created_at: string
  updated_at: string
}

export interface EnquiryRow {
  id: string
  name: string
  email: string
  company: string | null
  project_title?: string | null
  project_type: string
  platform?: string | null
  deliverable_format?: string | null
  budget: string | null
  timeline?: string | null
  description: string
  additional_requirements?: string | null
  supporting_links?: string | null
  preferred_contact: string
  status: 'new' | 'read' | 'archived'
  reference_code?: string | null
  submission_fingerprint?: string | null
  email_delivery_status?: string | null
  email_provider?: string | null
  email_delivered_at?: string | null
  email_error?: string | null
  user_id?: string | null
  honeypot: string | null
  ip_hash: string | null
  created_at: string
}

export interface ReviewRow {
  id: string
  name: string
  rating: number
  review: string
  project_reference: string | null
  status: 'pending' | 'approved' | 'rejected' | 'removed'
  ip_hash?: string | null
  created_at: string
  moderated_at?: string | null
  moderated_by?: string | null
}

export interface AuthSessionRow {
  github_account_id: string
  github_login: string
  csrf_hash: string
  expires_at: string
}

export interface SyncHistoryRow {
  id: string
  started_at: string
  completed_at: string | null
  status: 'running' | 'success' | 'failed'
  repository_count: number
  public_count: number
  private_count: number
  error_message: string | null
  initiated_by: string | null
}

export interface UserRow {
  id: string
  email: string
  email_verified: number | boolean
  password_hash: string | null
  display_name: string
  avatar_url: string | null
  role: 'user' | 'admin'
  status: 'active' | 'deletion_requested' | 'disabled'
  marketing_opt_in: number | boolean
  created_at: string
  updated_at: string
  last_login_at: string | null
}

export interface UserSessionWithUserRow {
  session_id: string
  session_hash: string
  csrf_hash: string
  auth_provider: string
  user_agent: string | null
  created_at: string
  last_seen_at: string
  expires_at: string
  revoked_at: string | null
  user_id: string
  email: string
  email_verified: number | boolean
  password_hash: string | null
  display_name: string
  avatar_url: string | null
  role: 'user' | 'admin'
  status: 'active' | 'deletion_requested' | 'disabled'
}

export interface PolicyConsentRow {
  id: string
  user_id: string
  policy_type: 'terms_and_conditions' | 'privacy_policy' | 'cookie_policy'
  policy_version: string
  accepted_at: string
}

export interface PrivacyRequestRow {
  id: string
  user_id: string | null
  name: string
  email: string
  request_type: 'account_deletion' | 'data_access' | 'data_correction' | 'privacy_enquiry'
  details: string
  status: 'pending' | 'in_progress' | 'completed' | 'rejected'
  admin_note: string | null
  created_at: string
  updated_at: string
  resolved_at: string | null
}
