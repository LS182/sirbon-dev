import { EmptyState } from '../../../shared/components'
import { formatShortDate } from '../../../shared/utils/format'
import type { SyncRecord } from '../types/admin'

export function AdminSyncHistorySection({ history }: { history: SyncRecord[] }) {
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">AUDIT LOG</p>
          <h1 style={{ marginTop: 8 }} id="sync-history-heading">Synchronization history</h1>
        </div>
      </div>

      {history.length === 0 ? (
        <EmptyState message="No synchronization runs recorded yet." />
      ) : (
        <div
          className="admin-table-wrapper"
          tabIndex={0}
          role="region"
          aria-labelledby="sync-history-heading"
        >
          <table className="admin-data-table">
            <thead>
              <tr>
                <th scope="col">Status</th>
                <th scope="col">Repositories</th>
                <th scope="col">Breakdown</th>
                <th scope="col">Initiated</th>
                <th scope="col">Started / Completed</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <th scope="row">
                    <span className={`status-badge status-${item.status}`}>{item.status}</span>
                  </th>
                  <td data-label="Repositories">
                    <strong>{item.repository_count}</strong>
                  </td>
                  <td data-label="Breakdown">
                    {item.public_count} public · {item.private_count} private
                  </td>
                  <td data-label="Initiated">
                    {item.initiated_by ? `@${item.initiated_by}` : 'System'}
                  </td>
                  <td data-label="Timing">
                    <span>
                      {formatShortDate(item.started_at)}
                      {item.completed_at ? ` → ${formatShortDate(item.completed_at)}` : ''}
                    </span>
                    {item.error_message && (
                      <div className="inline-error" style={{ marginTop: 8, marginBottom: 0 }}>
                        {item.error_message}
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
