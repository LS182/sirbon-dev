import { Download } from 'lucide-react'
import { EmptyState } from '../../../shared/components'
import { formatShortDate } from '../../../shared/utils/format'
import type { AdminEnquiryRecord } from '../types/admin'

interface AdminEnquiriesSectionProps {
  enquiries: AdminEnquiryRecord[]
  busy: boolean
  onChangeStatus: (id: string, status: 'new' | 'read' | 'archived') => Promise<void>
}

export function AdminEnquiriesSection({
  enquiries,
  busy,
  onChangeStatus,
}: AdminEnquiriesSectionProps) {
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">INBOX &amp; PROJECT BRIEFS</p>
          <h1 style={{ marginTop: 6 }}>Project enquiries</h1>
        </div>
      </div>

      {enquiries.length === 0 ? (
        <EmptyState message="No project enquiries received yet." />
      ) : (
        <div className="admin-list">
          {enquiries.map((item) => (
            <article key={item.id}>
              <div>
                <div className="admin-title-row">
                  <strong>{item.project_title || item.name}</strong>
                  {item.reference_code && (
                    <span className="status-badge">{item.reference_code}</span>
                  )}
                  <span className={`status-badge status-${item.status}`}>{item.status}</span>
                  <span className="status-badge">{item.project_type}</span>
                  {item.email_delivery_status && (
                    <span className={`status-badge status-${item.email_delivery_status}`}>
                      Email: {item.email_delivery_status}
                    </span>
                  )}
                </div>
                <small>
                  From: {item.name} (<a href={`mailto:${item.email}`} style={{ textDecoration: 'underline' }}>{item.email}</a>)
                  {item.company ? ` · ${item.company}` : ''}
                  {item.platform ? ` · Platform: ${item.platform}` : ''}
                  {item.deliverable_format ? ` · Deliverable: ${item.deliverable_format}` : ''}
                  {item.budget ? ` · Budget: ${item.budget}` : ''}
                  {item.timeline ? ` · Timeline: ${item.timeline}` : ''}
                  {' · '}Preferred: {item.preferred_contact}
                  {item.created_at ? ` · ${formatShortDate(item.created_at)}` : ''}
                </small>
                <p>{item.description}</p>
                {item.additional_requirements && (
                  <p className="muted-copy" style={{ fontSize: 13 }}>
                    Requirements: {item.additional_requirements}
                  </p>
                )}
                {item.supporting_links && (
                  <small>Links: {item.supporting_links}</small>
                )}
              </div>

              <div className="toggle-row">
                <a
                  className="button subtle"
                  href={`/api/admin/enquiries/${encodeURIComponent(item.id)}/pdf`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ minHeight: 35, padding: '0 11px', fontSize: 12.5 }}
                >
                  <Download size={13} aria-hidden="true" /> PDF brief
                </a>
                <button
                  type="button"
                  disabled={busy}
                  className={item.status === 'read' ? 'active' : ''}
                  onClick={() => void onChangeStatus(item.id, 'read')}
                >
                  Mark read
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className={item.status === 'archived' ? 'active' : ''}
                  onClick={() => void onChangeStatus(item.id, 'archived')}
                >
                  Archive
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
