import { Star } from 'lucide-react'
import { EmptyState } from '../../../shared/components'
import { formatShortDate } from '../../../shared/utils/format'
import type { AdminReviewRecord } from '../types/admin'

interface AdminReviewsSectionProps {
  reviews: AdminReviewRecord[]
  busy: boolean
  onModerate: (id: string, status: 'approved' | 'rejected' | 'removed') => Promise<void>
}

export function AdminReviewsSection({ reviews, busy, onModerate }: AdminReviewsSectionProps) {
  return (
    <>
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">MODERATION QUEUE</p>
          <h1 style={{ marginTop: 8 }}>Review moderation</h1>
        </div>
      </div>

      {reviews.length === 0 ? (
        <EmptyState message="No reviews submitted yet." />
      ) : (
        <div className="admin-list">
          {reviews.map((item) => (
            <article key={item.id}>
              <div>
                <div className="admin-title-row">
                  <strong>{item.name}</strong>
                  <span className="stars" aria-label={`${item.rating} out of 5`}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        size={13}
                        aria-hidden="true"
                        fill={s <= item.rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </span>
                  <span className={`status-badge status-${item.status}`}>{item.status}</span>
                </div>
                <p>{item.review}</p>
                <small>
                  {item.project_reference ? `${item.project_reference} · ` : ''}
                  {formatShortDate(item.created_at)}
                </small>
              </div>
              <div className="toggle-row">
                <button
                  type="button"
                  disabled={busy}
                  className={item.status === 'approved' ? 'active' : ''}
                  onClick={() => void onModerate(item.id, 'approved')}
                >
                  Approve
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className={item.status === 'rejected' ? 'active' : ''}
                  onClick={() => void onModerate(item.id, 'rejected')}
                >
                  Reject
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className={item.status === 'removed' ? 'active' : ''}
                  onClick={() => void onModerate(item.id, 'removed')}
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  )
}
