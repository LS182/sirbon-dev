import { EmptyState } from '../../../shared/components'
import { formatShortDate } from '../../../shared/utils/format'
import type { AdminPrivacyRequestRecord } from '../types/admin'

interface AdminPrivacySectionProps {
  requests: AdminPrivacyRequestRecord[]
  busy: boolean
  onUpdate: (
    id: string,
    status: 'pending' | 'in_progress' | 'completed' | 'rejected',
    adminNote: string,
  ) => Promise<void>
}

export function AdminPrivacySection({
  requests,
  busy,
  onUpdate,
}: AdminPrivacySectionProps) {
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">POPIA &amp; DATA SUBJECT REGISTER</p>
          <h1 style={{ marginTop: 6 }}>Privacy &amp; deletion requests</h1>
          <p className="dashboard-subtitle">
            Completing an account_deletion request automatically revokes sessions and deletes the associated visitor account.
          </p>
        </div>
      </div>

      {requests.length === 0 ? (
        <EmptyState message="No privacy or data deletion requests recorded." />
      ) : (
        <div className="admin-list">
          {requests.map((req) => (
            <article key={req.id}>
              <div>
                <div className="admin-title-row">
                  <strong>{req.name}</strong>
                  <span className="status-badge">{req.request_type.replace(/_/g, ' ')}</span>
                  <span className={`status-badge status-${req.status}`}>{req.status}</span>
                </div>
                <small>
                  {req.email} · Submitted {formatShortDate(req.created_at)}
                  {req.resolved_at ? ` · Resolved ${formatShortDate(req.resolved_at)}` : ''}
                </small>
                <p>{req.details}</p>
                {req.admin_note && <small>Resolution note: {req.admin_note}</small>}
              </div>

              <div className="toggle-row">
                <button
                  type="button"
                  disabled={busy}
                  className={req.status === 'in_progress' ? 'active' : ''}
                  onClick={() => void onUpdate(req.id, 'in_progress', 'Under review by Responsible Party.')}
                >
                  In progress
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className={req.status === 'completed' ? 'active' : ''}
                  onClick={() => void onUpdate(req.id, 'completed', 'Completed under POPIA procedures.')}
                >
                  Complete
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className={req.status === 'rejected' ? 'active' : ''}
                  onClick={() => void onUpdate(req.id, 'rejected', 'Request could not be verified.')}
                >
                  Reject
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
