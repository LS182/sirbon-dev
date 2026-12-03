import { type MouseEvent, type ReactNode, useRef } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

interface MagneticProps {
  children: ReactNode
  strength?: number
  className?: string
}

export function Magnetic({ children, strength = 0.18, className }: MagneticProps) {
  const reducedMotion = usePrefersReducedMotion()
  const ref = useRef<HTMLSpanElement | null>(null)

  const handleMove = (event: MouseEvent<HTMLSpanElement>) => {
    if (reducedMotion) return
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return
    }
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const dx = (event.clientX - (rect.left + rect.width / 2)) * strength
    const dy = (event.clientY - (rect.top + rect.height / 2)) * strength
    const clampedX = Math.max(-7, Math.min(7, dx))
    const clampedY = Math.max(-5, Math.min(5, dy))
    el.style.transform = `translate3d(${clampedX.toFixed(2)}px, ${clampedY.toFixed(2)}px, 0)`
  }

  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.transform = 'translate3d(0, 0, 0)'
  }

  return (
    <span
      ref={ref}
      className={className ? `magnetic-wrap ${className}` : 'magnetic-wrap'}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      {children}
    </span>
  )
}
