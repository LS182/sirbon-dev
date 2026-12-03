import { ArrowRight, FolderGit2, Mail, MessageSquareQuote, ShieldAlert } from 'lucide-react'
import { formatShortDate } from '../../../shared/utils/format'
import type { AdminOverviewData, AdminSectionId } from '../types/admin'

interface AdminOverviewSectionProps {
  data: AdminOverviewData
  onNavigateSection?: (section: AdminSectionId) => void
}

export function AdminOverviewSection({ data, onNavigateSection }: AdminOverviewSectionProps) {
  const integrations = data.integrations

  return (
    <>
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">SYSTEM SUMMARY</p>
          <h1 style={{ marginTop: 6 }}>Overview</h1>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-card-top">
            <span>Repositories</span>
            <FolderGit2 size={16} aria-hidden="true" />
          </div>
          <strong>{data.projectCount}</strong>
          {onNavigateSection && (
            <button
              type="button"
              className="editorial-link"
              style={{ background: 'none', border: 0, padding: '0 0 3px', width: 'fit-content' }}
              onClick={() => onNavigateSection('repositories')}
            >
              Curate projects <ArrowRight size={13} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>New Briefs</span>
            <Mail size={16} aria-hidden="true" />
          </div>
          <strong>{data.newEnquiryCount}</strong>
          {onNavigateSection && (
            <button
              type="button"
              className="editorial-link"
              style={{ background: 'none', border: 0, padding: '0 0 3px', width: 'fit-content' }}
              onClick={() => onNavigateSection('enquiries')}
            >
              Open inbox <ArrowRight size={13} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Pending Reviews</span>
            <MessageSquareQuote size={16} aria-hidden="true" />
          </div>
          <strong>{data.pendingReviewCount}</strong>
          {onNavigateSection && (
            <button
              type="button"
              className="editorial-link"
              style={{ background: 'none', border: 0, padding: '0 0 3px', width: 'fit-content' }}
              onClick={() => onNavigateSection('reviews')}
            >
              Moderate queue <ArrowRight size={13} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Privacy Requests</span>
            <ShieldAlert size={16} aria-hidden="true" />
          </div>
          <strong>{data.pendingPrivacyCount ?? 0}</strong>
          {onNavigateSection && (
            <button
              type="button"
              className="editorial-link"
              style={{ background: 'none', border: 0, padding: '0 0 3px', width: 'fit-content' }}
              onClick={() => onNavigateSection('privacy')}
            >
              POPIA queue <ArrowRight size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {data.lastSync && (
        <div className="admin-panel">
          <h2>Latest repository synchronization</h2>
          <p>
            Status: <span className={`status-badge status-${data.lastSync.status}`}>{data.lastSync.status}</span>
            {' · '}Total discovered: <strong>{data.lastSync.repository_count}</strong> ({data.lastSync.public_count} public, {data.lastSync.private_count} private)
            {data.lastSync.started_at ? ` · ${formatShortDate(data.lastSync.started_at)}` : ''}
          </p>
        </div>
      )}

      {integrations && (
        <div className="admin-panel">
          <h2>Infrastructure &amp; binding health</h2>
          <ul className="integration-list">
            <li>
              <span>Cloudflare D1 Database (<code>DB</code>)</span>
              <span className={integrations.d1Configured ? 'status-badge status-success' : 'status-badge status-pending'}>
                {integrations.d1Configured ? 'Connected' : 'Unbound'}
              </span>
            </li>
            <li>
              <span>Sole Administrator Email (<code>ADMIN_EMAIL</code>)</span>
              <span className={integrations.adminEmailConfigured ? 'status-badge status-success' : 'status-badge status-pending'}>
                {integrations.adminEmailConfigured ? 'Configured' : 'Set ADMIN_EMAIL'}
              </span>
            </li>
            <li>
              <span>Google OAuth 2.0 / OIDC</span>
              <span className={integrations.googleOAuthConfigured ? 'status-badge status-success' : 'status-badge status-pending'}>
                {integrations.googleOAuthConfigured ? 'Configured' : 'Not configured'}
              </span>
            </li>
            <li>
              <span>Transactional Email (<code>RESEND_API_KEY</code>)</span>
              <span className={integrations.emailDeliveryConfigured ? 'status-badge status-success' : 'status-badge status-pending'}>
                {integrations.emailDeliveryConfigured ? 'Configured' : 'Not configured'}
              </span>
            </li>
            <li>
              <span>GitHub App Installation (Private repo sync)</span>
              <span className={integrations.appInstallationConfigured ? 'status-badge status-success' : 'status-badge status-pending'}>
                {integrations.appInstallationConfigured ? 'Configured' : 'Public-only fallback'}
              </span>
            </li>
          </ul>
        </div>
      )}
    </>
  )
}
