import { EmptyState } from '../../../shared/components'
import { dbBoolean, formatShortDate } from '../../../shared/utils/format'
import type { AdminUserRecord } from '../types/admin'

interface AdminUsersSectionProps {
  users: AdminUserRecord[]
  busy: boolean
  onChangeStatus: (userId: string, status: 'active' | 'disabled') => Promise<void>
}

export function AdminUsersSection({
  users,
  busy,
  onChangeStatus,
}: AdminUsersSectionProps) {
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">ACCOUNT DIRECTORY</p>
          <h1 style={{ marginTop: 6 }} id="admin-users-heading">Registered accounts</h1>
          <p className="dashboard-subtitle">
            Minimal account metadata only. Passwords and session tokens are hashed and never exposed.
          </p>
        </div>
      </div>

      {users.length === 0 ? (
        <EmptyState message="No registered user accounts yet." />
      ) : (
        <div
          className="admin-table-wrapper"
          tabIndex={0}
          role="region"
          aria-labelledby="admin-users-heading"
        >
          <table className="admin-data-table">
            <thead>
              <tr>
                <th scope="col">User</th>
                <th scope="col">Verification</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Last Sign-In</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const verified = dbBoolean(u.email_verified)
                const isAdmin = u.role === 'admin'
                return (
                  <tr key={u.id}>
                    <th scope="row">
                      <div>{u.display_name}</div>
                      <span className="mono-meta">{u.email}</span>
                    </th>
                    <td data-label="Verification">
                      <span className={verified ? 'status-badge status-approved' : 'status-badge status-pending'}>
                        {verified ? 'Verified' : 'Unverified'}
                      </span>
                    </td>
                    <td data-label="Role">
                      <span className={isAdmin ? 'status-badge status-new' : 'status-badge'}>
                        {u.role}
                      </span>
                    </td>
                    <td data-label="Status">
                      <span className={`status-badge status-${u.status === 'active' ? 'approved' : 'archived'}`}>
                        {u.status}
                      </span>
                    </td>
                    <td data-label="Last Sign-In">
                      {u.last_login_at ? formatShortDate(u.last_login_at) : formatShortDate(u.created_at)}
                    </td>
                    <td data-label="Actions">
                      {isAdmin ? (
                        <span className="mono-meta">Protected admin</span>
                      ) : (
                        <div className="toggle-row">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              void onChangeStatus(u.id, u.status === 'disabled' ? 'active' : 'disabled')
                            }
                          >
                            {u.status === 'disabled' ? 'Re-enable' : 'Disable'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
