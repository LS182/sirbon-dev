import type { ReactNode } from 'react'
import { Reveal } from '../motion'

interface PageHeaderProps {
  eyebrow: string
  title: string
  displayTitle?: ReactNode
  intro?: string
  aside?: ReactNode
}

export function PageHeader({ eyebrow, title, displayTitle, intro, aside }: PageHeaderProps) {
  if (aside) {
    return (
      <Reveal as="header" className="page-header page-header-split" variant="up">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h1>{displayTitle ?? title}</h1>
          {intro && <p className="page-intro">{intro}</p>}
        </div>
        {aside}
      </Reveal>
    )
  }

  return (
    <Reveal as="header" className="page-header" variant="up">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{displayTitle ?? title}</h1>
      {intro && <p className="page-intro">{intro}</p>}
    </Reveal>
  )
}
