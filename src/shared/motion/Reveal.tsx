import { type CSSProperties, type ElementType, type ReactNode, useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

interface RevealProps {
  children: ReactNode
  as?: ElementType
  id?: string
  style?: CSSProperties
  'aria-label'?: string
  'aria-labelledby'?: string
  delayMs?: number
  variant?: 'up' | 'fade' | 'scale'
  className?: string
  threshold?: number
}

export function Reveal({
  children,
  as: Tag = 'div',
  id,
  style: externalStyle,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  delayMs = 0,
  variant = 'up',
  className = '',
  threshold = 0.12,
}: RevealProps) {
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLElement | null>(null)
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return true
    return false
  })

  useEffect(() => {
    if (reducedMotion) return
    const node = ref.current
    if (!node || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true)
            observer.unobserve(entry.target)
          }
        }
      },
      {
        threshold,
        rootMargin: '0px 0px -6% 0px',
      },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [reducedMotion, threshold])

  const isShown = reducedMotion || visible
  const mergedStyle: CSSProperties | undefined =
    delayMs > 0 && !reducedMotion
      ? ({ ...externalStyle, '--reveal-delay': `${delayMs}ms` } as CSSProperties)
      : externalStyle

  const classes = [
    'reveal-block',
    `reveal-${variant}`,
    isShown ? 'is-visible' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag
      ref={ref}
      id={id}
      className={classes}
      style={mergedStyle}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
    >
      {children}
    </Tag>
  )
}
