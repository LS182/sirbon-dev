import { ShieldCheck } from 'lucide-react'
import { EmptyState, LoadingState, PageHeader } from '../../../shared/components'
import { usePageTitle } from '../../../shared/hooks/usePageTitle'
import { Reveal } from '../../../shared/motion'
import { ReviewCard } from '../components/ReviewCard'
import { ReviewForm } from '../components/ReviewForm'
import { useReviews } from '../hooks/useReviews'

export function ReviewsPage() {
  usePageTitle(
    'Reviews',
    'Moderated peer and collaborator feedback for Liam Victor Sirbon.',
  )
  const { reviews, loading } = useReviews()

  return (
    <section className="page inner-page">
      <PageHeader
        eyebrow="COLLABORATOR REVIEWS"
        title="Peer & collaborator feedback."
        displayTitle={
          <>
            Peer &amp; collaborator <em>feedback</em>.
          </>
        }
        intro="Authentic notes from project teammates, classmates, and collaborators. Every submission is stored in Cloudflare D1 and moderated prior to publication."
        aside={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span className="status-badge status-private">
              <ShieldCheck size={13} aria-hidden="true" /> Moderated ledger
            </span>
          </div>
        }
      />

      <div style={{ marginTop: 32 }}>
        {loading ? (
          <LoadingState label="Loading approved reviews…" />
        ) : reviews.length === 0 ? (
          <EmptyState message="No approved reviews are published yet. Worked with Liam on a university build or software project? Share the first review below." />
        ) : (
          <div className="reviews-grid">
            {reviews.map((item, idx) => (
              <ReviewCard key={item.id} item={item} index={idx} />
            ))}
          </div>
        )}
      </div>

      <Reveal className="form-section">
        <div>
          <p className="eyebrow">SUBMIT FEEDBACK</p>
          <h2>Share your experience.</h2>
          <p className="section-subcopy">
            Collaborated with Liam on coursework, group leadership, or a software build? Leave a concise, honest note below.
          </p>
        </div>
        <ReviewForm />
      </Reveal>
    </section>
  )
}
