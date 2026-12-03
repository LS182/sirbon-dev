import { Reveal } from '../../../shared/motion'

interface CaseStudySectionProps {
  id?: string
  number: string
  title: string
  copy?: string
  items?: string[]
}

export function CaseStudySection({ id, number, title, copy, items }: CaseStudySectionProps) {
  return (
    <Reveal as="section" className="case-section" variant="up">
      <div className="case-number" id={id}>{number}</div>
      <div>
        <h2>{title}</h2>
        {copy && <p>{copy}</p>}
        {items && (
          <ul className="case-bullet-list">
            {items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        )}
      </div>
    </Reveal>
  )
}
