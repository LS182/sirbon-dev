import { useState } from 'react'
import type { CaseStudy } from '../../features/projects/types/project'

interface ProjectSchematicProps {
  project: CaseStudy
  compact?: boolean
}

export function ProjectSchematic({ project, compact = false }: ProjectSchematicProps) {
  const [viewMode, setViewMode] = useState<'preview' | 'architecture'>(
    project.screenshotUrl ? 'preview' : 'architecture',
  )

  if (project.slug === 'jcms') {
    return (
      <div className="schematic-frame" aria-label="JCMS Android app screenshot and Spring Boot architecture">
        <div className="schematic-head">
          <span className="schematic-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {project.screenshotUrl ? (
            <div className="schematic-toggle" role="group" aria-label="JCMS visual mode">
              <button
                type="button"
                className={viewMode === 'preview' ? 'is-active' : ''}
                onClick={() => setViewMode('preview')}
              >
                Android UI
              </button>
              <button
                type="button"
                className={viewMode === 'architecture' ? 'is-active' : ''}
                onClick={() => setViewMode('architecture')}
              >
                System diagram
              </button>
            </div>
          ) : (
            <span>ANDROID + SPRING BOOT + MYSQL</span>
          )}
        </div>

        {viewMode === 'preview' && project.screenshotUrl ? (
          <div className="project-device-stage media-mask is-visible">
            <div className="android-phone-frame">
              <img
                src={project.screenshotUrl}
                alt={project.screenshotAlt || 'JCMS Android application screenshot'}
                loading="lazy"
                width={320}
                height={700}
              />
            </div>
            {!compact && (
              <div className="device-stage-notes">
                <span className="mono-meta">LIVE ANDROID SCREENSHOT</span>
                <strong>Club Overview Fragment</strong>
                <p>
                  Displays real-time member totals, upcoming sessions, active bookings, and skill-category breakdowns fetched from the Spring Boot REST API.
                </p>
              </div>
            )}
          </div>
        ) : (
          <svg
            className="schematic-svg"
            viewBox="0 0 460 186"
            role="img"
            aria-label="JCMS Android MVVM client, Spring Boot REST API, and MySQL database diagram"
          >
            <rect x="12" y="22" width="128" height="142" rx="5" fill="#111613" stroke="#4E794E" strokeWidth="1.2" />
            <text x="24" y="44" fill="#7F926A" fontFamily="JetBrains Mono, monospace" fontSize="9.5">ANDROID CLIENT</text>
            <text x="24" y="66" fill="#EDF1EC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">Java + XML UI</text>
            <rect x="24" y="80" width="104" height="24" rx="3" fill="#070908" stroke="rgba(237,241,236,0.16)" />
            <text x="32" y="96" fill="#EDF1EC" fontFamily="JetBrains Mono, monospace" fontSize="9">MVVM ViewModels</text>
            <rect x="24" y="112" width="104" height="24" rx="3" fill="#070908" stroke="rgba(237,241,236,0.16)" />
            <text x="32" y="128" fill="#EDF1EC" fontFamily="JetBrains Mono, monospace" fontSize="9">Retrofit Client</text>

            <line x1="140" y1="93" x2="178" y2="93" stroke="#6A9286" strokeWidth="1.4" />
            <circle cx="159" cy="93" r="3" fill="#4E794E" />

            <rect x="178" y="22" width="132" height="142" rx="5" fill="#161B14" stroke="#7F926A" strokeWidth="1.2" />
            <text x="190" y="44" fill="#7F926A" fontFamily="JetBrains Mono, monospace" fontSize="9.5">REST SERVICE</text>
            <text x="190" y="66" fill="#EDF1EC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">Spring Boot</text>
            <text x="190" y="90" fill="rgba(237,241,236,0.78)" fontFamily="JetBrains Mono, monospace" fontSize="9">/members &amp; /sessions</text>
            <text x="190" y="110" fill="rgba(237,241,236,0.78)" fontFamily="JetBrains Mono, monospace" fontSize="9">/registrations</text>
            <text x="190" y="130" fill="#6A9286" fontFamily="JetBrains Mono, monospace" fontSize="9">/attendance</text>
            <text x="190" y="150" fill="#7F926A" fontFamily="JetBrains Mono, monospace" fontSize="8.5">Capacity validation</text>

            <line x1="310" y1="93" x2="344" y2="93" stroke="#6A9286" strokeWidth="1.4" />
            <circle cx="327" cy="93" r="3" fill="#6A9286" />

            <rect x="344" y="30" width="104" height="126" rx="5" fill="#11151B" stroke="#6A7A92" strokeWidth="1.2" />
            <text x="356" y="52" fill="#6A9286" fontFamily="JetBrains Mono, monospace" fontSize="9.5">STORAGE</text>
            <text x="356" y="74" fill="#EDF1EC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">MySQL</text>
            <text x="356" y="98" fill="rgba(237,241,236,0.75)" fontFamily="JetBrains Mono, monospace" fontSize="9">JPA Entities</text>
            <text x="356" y="118" fill="rgba(237,241,236,0.75)" fontFamily="JetBrains Mono, monospace" fontSize="9">Dockerized API</text>
          </svg>
        )}

        {!compact && (
          <div className="schematic-foot">
            <span>JAVA ANDROID + SPRING BOOT</span>
            <span>MEMBER, SESSION &amp; ATTENDANCE FLOW</span>
          </div>
        )}
      </div>
    )
  }

  if (project.slug === 'studentrent') {
    return (
      <div className="schematic-frame" aria-label="StudentRent full-stack system topology">
        <div className="schematic-head">
          <span className="schematic-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>FULL-STACK ACCOMMODATION ARCHITECTURE</span>
        </div>

        <svg
          className="schematic-svg"
          viewBox="0 0 460 186"
          role="img"
          aria-label="React client, PHP REST API, MySQL database, and WhatsApp landlord integration"
        >
          <rect x="12" y="24" width="126" height="138" rx="5" fill="#111613" stroke="#4E794E" strokeWidth="1.2" />
          <text x="24" y="46" fill="#7F926A" fontFamily="JetBrains Mono, monospace" fontSize="9.5">CLIENT UI</text>
          <text x="24" y="68" fill="#EDF1EC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">React + TS</text>
          <rect x="24" y="84" width="102" height="26" rx="3" fill="#070908" stroke="rgba(237,241,236,0.16)" />
          <text x="32" y="101" fill="#EDF1EC" fontFamily="JetBrains Mono, monospace" fontSize="9">Listing Discovery</text>
          <rect x="24" y="118" width="102" height="26" rx="3" fill="#070908" stroke="rgba(237,241,236,0.16)" />
          <text x="32" y="135" fill="#6A9286" fontFamily="JetBrains Mono, monospace" fontSize="9">WhatsApp Contact</text>

          <line x1="138" y1="93" x2="176" y2="93" stroke="#6A9286" strokeWidth="1.4" />
          <circle cx="157" cy="93" r="3" fill="#4E794E" />

          <rect x="176" y="30" width="120" height="126" rx="5" fill="#161B14" stroke="#7F926A" strokeWidth="1.2" />
          <text x="188" y="52" fill="#7F926A" fontFamily="JetBrains Mono, monospace" fontSize="9.5">REST API</text>
          <text x="188" y="74" fill="#EDF1EC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">PHP Endpoints</text>
          <text x="188" y="98" fill="rgba(237,241,236,0.75)" fontFamily="JetBrains Mono, monospace" fontSize="9">/properties CRUD</text>
          <text x="188" y="116" fill="rgba(237,241,236,0.75)" fontFamily="JetBrains Mono, monospace" fontSize="9">/upload_image.php</text>
          <text x="188" y="134" fill="#7F926A" fontFamily="JetBrains Mono, monospace" fontSize="9">Auth.php Guard</text>

          <line x1="296" y1="93" x2="334" y2="93" stroke="#6A9286" strokeWidth="1.4" />
          <circle cx="315" cy="93" r="3" fill="#6A9286" />

          <rect x="334" y="24" width="114" height="138" rx="5" fill="#11151B" stroke="#6A7A92" strokeWidth="1.2" />
          <text x="346" y="46" fill="#6A9286" fontFamily="JetBrains Mono, monospace" fontSize="9.5">DATABASE</text>
          <text x="346" y="68" fill="#EDF1EC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">MySQL</text>
          <rect x="346" y="84" width="90" height="24" rx="3" fill="#070908" stroke="rgba(106,122,146,0.4)" />
          <text x="354" y="100" fill="#EDF1EC" fontFamily="JetBrains Mono, monospace" fontSize="9">properties</text>
          <rect x="346" y="116" width="90" height="24" rx="3" fill="#070908" stroke="rgba(106,122,146,0.4)" />
          <text x="354" y="132" fill="#EDF1EC" fontFamily="JetBrains Mono, monospace" fontSize="9">landlords</text>
        </svg>

        {!compact && (
          <div className="schematic-foot">
            <span>CPUT STUDENT ACCOMMODATION</span>
            <span>DEPLOYED ON INFINITYFREE</span>
          </div>
        )}
      </div>
    )
  }

  if (project.slug === 'sirbon-dev') {
    return (
      <div className="schematic-frame" aria-label="Sirbon.dev Cloudflare Workers and D1 architecture">
        <div className="schematic-head">
          <span className="schematic-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>EDGE PLATFORM // WORKERS + D1</span>
        </div>

        <svg
          className="schematic-svg"
          viewBox="0 0 460 186"
          role="img"
          aria-label="React 19 SPA, Cloudflare Workers API, D1 database, GitHub Sync, and OAuth"
        >
          <rect x="12" y="28" width="124" height="130" rx="5" fill="#111613" stroke="#4E794E" strokeWidth="1.2" />
          <text x="24" y="50" fill="#7F926A" fontFamily="JetBrains Mono, monospace" fontSize="9.5">FRONTEND</text>
          <text x="24" y="72" fill="#EDF1EC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">React 19 + TS</text>
          <text x="24" y="96" fill="rgba(237,241,236,0.75)" fontFamily="JetBrains Mono, monospace" fontSize="9">Public Portfolio</text>
          <text x="24" y="116" fill="rgba(237,241,236,0.75)" fontFamily="JetBrains Mono, monospace" fontSize="9">User Accounts</text>
          <text x="24" y="136" fill="#6A9286" fontFamily="JetBrains Mono, monospace" fontSize="9">Admin Console</text>

          <line x1="136" y1="93" x2="174" y2="93" stroke="#6A9286" strokeWidth="1.4" />
          <circle cx="155" cy="93" r="3" fill="#4E794E" />

          <rect x="174" y="22" width="132" height="142" rx="5" fill="#161B14" stroke="#7F926A" strokeWidth="1.2" />
          <text x="186" y="44" fill="#7F926A" fontFamily="JetBrains Mono, monospace" fontSize="9.5">EDGE RUNTIME</text>
          <text x="186" y="66" fill="#EDF1EC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">CF Workers</text>
          <text x="186" y="90" fill="rgba(237,241,236,0.75)" fontFamily="JetBrains Mono, monospace" fontSize="9">Google OIDC + Auth</text>
          <text x="186" y="110" fill="rgba(237,241,236,0.75)" fontFamily="JetBrains Mono, monospace" fontSize="9">GitHub App Sync</text>
          <text x="186" y="130" fill="#6A9286" fontFamily="JetBrains Mono, monospace" fontSize="9">CSRF + Rate Limit</text>
          <text x="186" y="148" fill="#7F926A" fontFamily="JetBrains Mono, monospace" fontSize="8.5">Resend Email API</text>

          <line x1="306" y1="93" x2="342" y2="93" stroke="#6A9286" strokeWidth="1.4" />
          <circle cx="324" cy="93" r="3" fill="#6A9286" />

          <rect x="342" y="28" width="106" height="130" rx="5" fill="#11151B" stroke="#6A7A92" strokeWidth="1.2" />
          <text x="354" y="50" fill="#6A9286" fontFamily="JetBrains Mono, monospace" fontSize="9.5">EDGE SQLITE</text>
          <text x="354" y="72" fill="#EDF1EC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="13" fontWeight="700">Cloudflare D1</text>
          <text x="354" y="96" fill="rgba(237,241,236,0.75)" fontFamily="JetBrains Mono, monospace" fontSize="9">projects &amp; users</text>
          <text x="354" y="116" fill="rgba(237,241,236,0.75)" fontFamily="JetBrains Mono, monospace" fontSize="9">enquiries</text>
          <text x="354" y="136" fill="rgba(237,241,236,0.75)" fontFamily="JetBrains Mono, monospace" fontSize="9">consents</text>
        </svg>

        {!compact && (
          <div className="schematic-foot">
            <span>SERVERLESS EDGE ARCHITECTURE</span>
            <span>GITHUB APP + OIDC + D1</span>
          </div>
        )}
      </div>
    )
  }

  const stack = project.technologies.length > 0 ? project.technologies.slice(0, 4) : ['Source', 'Repository']

  return (
    <div className="schematic-frame" aria-label={`${project.name} technical overview`}>
      <div className="schematic-head">
        <span className="schematic-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span>REPOSITORY ARCHITECTURE</span>
      </div>

      <svg className="schematic-svg" viewBox="0 0 460 170" role="img" aria-label={`${project.name} stack diagram`}>
        <rect x="18" y="24" width="424" height="122" rx="5" fill="#111613" stroke="#4E794E" strokeWidth="1.2" />
        <text x="34" y="50" fill="#7F926A" fontFamily="JetBrains Mono, monospace" fontSize="10">
          {project.kind.toUpperCase()}
        </text>
        <text x="34" y="78" fill="#EDF1EC" fontFamily="Plus Jakarta Sans, sans-serif" fontSize="17" fontWeight="700">
          {project.name.slice(0, 34)}
        </text>
        {stack.map((tech, idx) => {
          const x = 34 + idx * 100
          return (
            <g key={tech}>
              <rect x={x} y="98" width="92" height="30" rx="3" fill="#070908" stroke="#6A9286" strokeWidth="1" />
              <text x={x + 9} y="117" fill="#EDF1EC" fontFamily="JetBrains Mono, monospace" fontSize="9">
                {tech.slice(0, 12)}
              </text>
            </g>
          )
        })}
      </svg>

      {!compact && (
        <div className="schematic-foot">
          <span>GITHUB REPOSITORY</span>
          <span>{project.repositoryUrl ? 'PUBLIC SOURCE' : 'CURATED PROJECT'}</span>
        </div>
      )}
    </div>
  )
}
