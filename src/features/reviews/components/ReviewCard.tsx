import { Star } from 'lucide-react'
import { Reveal } from '../../../shared/motion'
import type { PublicReview } from '../types/review'

export function ReviewCard({ item, index = 0 }: { item: PublicReview; index?: number }) {
  return (
    <Reveal as="article" className="review-card" delayMs={Math.min(index * 80, 240)}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div className="stars" role="img" aria-label={`${item.rating} out of 5 stars`}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={15}
              aria-hidden="true"
              fill={star <= item.rating ? 'currentColor' : 'none'}
            />
          ))}
        </div>
        <span className="status-badge status-approved">Verified</span>
      </div>

      <blockquote>“{item.review}”</blockquote>

      <p className="review-author">
        <strong>{item.name}</strong>
        {item.project_reference ? ` · ${item.project_reference}` : ''}
      </p>
    </Reveal>
  )
}
