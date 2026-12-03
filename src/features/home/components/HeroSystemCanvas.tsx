import { Cpu, Database, Layers3 } from 'lucide-react'
import { type MouseEvent, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../../../shared/motion'

interface SystemLayer {
  id: 'interface' | 'service' | 'data'
  index: string
  title: string
  stack: string
  summary: string
  detail: string
}

const SYSTEM_LAYERS: SystemLayer[] = [
  {
    id: 'interface',
    index: 'LAYER 01',
    title: 'Web & Android Interfaces',
    stack: 'React · TypeScript · Android XML',
    summary: 'Typed UI components, mobile fragments, and accessible form workflows.',
    detail:
      'Client applications built in React, TypeScript, Next.js, and native Java Android XML Views with MVVM ViewModels and clear state boundaries.',
  },
  {
    id: 'service',
    index: 'LAYER 02',
    title: 'Backend APIs & Auth',
    stack: 'Spring Boot · Workers · PHP REST',
    summary: 'Validated HTTP services, OAuth 2.0 / OIDC flows, and GitHub synchronization.',
    detail:
      'Server-side logic across Java Spring Boot, Cloudflare Workers, and PHP REST endpoints with Zod schemas, session cookies, and CSRF protection.',
  },
  {
    id: 'data',
    index: 'LAYER 03',
    title: 'Relational Persistence',
    stack: 'MySQL · Cloudflare D1 · PostgreSQL',
    summary: 'Normalized SQL schemas, JPA entities, and versioned migrations.',
    detail:
      'Relational databases designed in 3NF and operated with MySQL, Cloudflare D1 SQLite, PostgreSQL, Hibernate/JPA, and Flyway migrations.',
  },
]

export function HeroSystemCanvas() {
  const reducedMotion = usePrefersReducedMotion()
  const [activeId, setActiveId] = useState<SystemLayer['id']>('interface')
  const containerRef = useRef<HTMLElement | null>(null)

  const activeLayer = SYSTEM_LAYERS.find((layer) => layer.id === activeId) ?? SYSTEM_LAYERS[0]

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (reducedMotion) return
    const el = containerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    el.style.setProperty('--spot-x', `${x.toFixed(1)}%`)
    el.style.setProperty('--spot-y', `${y.toFixed(1)}%`)
  }

  return (
    <aside
      ref={containerRef}
      className="system-instrument"
      aria-label="Interactive full-stack architecture blueprint"
      onMouseMove={handleMouseMove}
    >
      <div className="instrument-bar">
        <span className="instrument-bar-title">
          <Cpu size={13} aria-hidden="true" />
          <span>SYSTEM TOPOLOGY // STACK OVERVIEW</span>
        </span>
        <span>INTERACTIVE</span>
      </div>

      <div className="instrument-layers" role="group" aria-label="Select architecture layer">
        {SYSTEM_LAYERS.map((layer, index) => {
          const isActive = layer.id === activeId
          return (
            <div key={layer.id}>
              <button
                type="button"
                className={isActive ? 'instrument-node is-active' : 'instrument-node'}
                aria-pressed={isActive}
                onClick={() => setActiveId(layer.id)}
                onMouseEnter={() => setActiveId(layer.id)}
              >
                <span className="instrument-node-top">
                  <span className="instrument-node-id">
                    {layer.id === 'interface' && <Layers3 size={12} aria-hidden="true" style={{ display: 'inline', marginRight: 5 }} />}
                    {layer.id === 'service' && <Cpu size={12} aria-hidden="true" style={{ display: 'inline', marginRight: 5 }} />}
                    {layer.id === 'data' && <Database size={12} aria-hidden="true" style={{ display: 'inline', marginRight: 5 }} />}
                    {layer.index}
                  </span>
                  <span className="instrument-node-tag">{layer.stack}</span>
                </span>
                <strong>{layer.title}</strong>
                <p>{layer.summary}</p>
              </button>
              {index < SYSTEM_LAYERS.length - 1 && (
                <div className="instrument-connector" aria-hidden="true" />
              )}
            </div>
          )
        })}
      </div>

      <div className="instrument-readout" aria-live="polite">
        <span className="instrument-readout-label">INSPECTING · {activeLayer.index}</span>
        <p>{activeLayer.detail}</p>
      </div>
    </aside>
  )
}
