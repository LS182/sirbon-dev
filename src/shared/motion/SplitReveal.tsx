import type { CSSProperties } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

interface SplitRevealProps {
  text: string
  mode?: 'words' | 'chars'
  delayMs?: number
  staggerMs?: number
  className?: string
}

export function SplitReveal({
  text,
  mode = 'words',
  delayMs = 0,
  staggerMs = mode === 'chars' ? 22 : 52,
  className,
}: SplitRevealProps) {
  const reducedMotion = usePrefersReducedMotion()

  if (reducedMotion) {
    return <span className={className}>{text}</span>
  }

  if (mode === 'chars') {
    const words = text.split(' ')
    let charCounter = 0

    return (
      <span className={className ? `split-root ${className}` : 'split-root'} aria-label={text}>
        {words.map((word, wordIdx) => (
          <span key={`${word}-${wordIdx}`} className="split-word-group" aria-hidden="true">
            {Array.from(word).map((char, charIdx) => {
              const currentIndex = charCounter++
              const style = {
                '--reveal-delay': `${delayMs + currentIndex * staggerMs}ms`,
              } as CSSProperties
              return (
                <span key={`${char}-${charIdx}`} className="split-mask">
                  <span className="split-unit" style={style}>
                    {char}
                  </span>
                </span>
              )
            })}
            {wordIdx < words.length - 1 ? <span className="split-space">&nbsp;</span> : null}
          </span>
        ))}
      </span>
    )
  }

  const words = text.split(' ')
  return (
    <span className={className ? `split-root ${className}` : 'split-root'} aria-label={text}>
      {words.map((word, idx) => {
        const style = {
          '--reveal-delay': `${delayMs + idx * staggerMs}ms`,
        } as CSSProperties
        return (
          <span key={`${word}-${idx}`} className="split-word-group" aria-hidden="true">
            <span className="split-mask">
              <span className="split-unit" style={style}>
                {word}
              </span>
            </span>
            {idx < words.length - 1 ? <span className="split-space">&nbsp;</span> : null}
          </span>
        )
      })}
    </span>
  )
}
