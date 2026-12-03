import type { ReactNode } from 'react'
import { Reveal } from '../motion'

interface SectionHeaderProps {
  eyebrow: string
  title: ReactNode
  subtitle?: string
  action?: ReactNode
}

export function SectionHeader({ eyebrow, title, subtitle, action }: SectionHeaderProps) {
  return (
    <Reveal className="section-header-row">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="editorial-heading">{title}</h2>
        {subtitle && <p className="section-subcopy">{subtitle}</p>}
      </div>
      {action && <div className="actions-inline">{action}</div>}
    </Reveal>
  )
}
