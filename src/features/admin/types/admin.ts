export type AdminSectionId =
  | 'overview'
  | 'repositories'
  | 'sync-history'
  | 'enquiries'
  | 'reviews'
  | 'users'
  | 'privacy'
  | 'settings'

export interface SyncRecord {
  id: string
  started_at: string
  completed_at?: string | null
  status: 'running' | 'success' | 'failed'
  repository_count: number
  public_count: number
  private_count: number
  error_message?: string | null
  initiated_by?: string | null
}

export interface SyncSummaryResult {
  success: boolean
  repositoryCount: number
  publicCount: number
  privateCount: number
  createdCount?: number
  updatedCount?: number
  removedCount?: number
  archivedCount?: number
}

export interface IntegrationStatus {
  d1Configured: boolean
  oauthConfigured: boolean
  googleOAuthConfigured?: boolean
  adminEmailConfigured?: boolean
  adminAllowlistConfigured: boolean
  appInstallationConfigured: boolean
  emailDeliveryConfigured?: boolean
  notificationWebhookConfigured: boolean
  appOriginConfigured: boolean
}

export interface AdminOverviewData {
  projectCount: number
  newEnquiryCount: number
  pendingReviewCount: number
  userCount?: number
  pendingPrivacyCount?: number
  lastSync: SyncRecord | null
  integrations?: IntegrationStatus
}

export interface AdminProjectRecord {
  id: string
  slug: string
  name: string
  summary: string
  description: string | null
  demo_url: string | null
  repository_id: string | null
  repository_full_name: string | null
  default_branch: string | null
  language: string | null
  topics: string | string[]
  is_private: number | boolean
  technologies: string | string[]
  featured: number | boolean
  published: number | boolean
  excluded: number | boolean
  sort_order: number
  public_name: string | null
  public_summary: string | null
  public_description: string | null
  synced_at: string | null
}

export interface AdminProjectsResponse {
  projects: AdminProjectRecord[]
  autoSynced: boolean
  syncSummary: SyncSummaryResult | null
  syncWarning: string | null
  lastSync: SyncRecord | null
}

export interface AdminEnquiryRecord {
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
  reference_code?: string | null
  email_delivery_status?: string | null
  status: 'new' | 'read' | 'archived'
  created_at: string
}

export interface AdminReviewRecord {
  id: string
  name: string
  rating: number
  review: string
  project_reference: string | null
  status: 'pending' | 'approved' | 'rejected' | 'removed'
  created_at: string
}

export interface AdminUserRecord {
  id: string
  email: string
  email_verified: number | boolean
  display_name: string
  role: 'user' | 'admin'
  status: 'active' | 'deletion_requested' | 'disabled'
  created_at: string
  last_login_at: string | null
}

export interface AdminPrivacyRequestRecord {
  id: string
  user_id: string | null
  name: string
  email: string
  request_type: 'account_deletion' | 'data_access' | 'data_correction' | 'privacy_enquiry'
  details: string
  status: 'pending' | 'in_progress' | 'completed' | 'rejected'
  admin_note: string | null
  created_at: string
  resolved_at: string | null
}
