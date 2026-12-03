import { ArrowUpRight, Code2, GraduationCap, MapPin, Terminal } from 'lucide-react'
import { siteConfig } from '../../app/config/site'
import { profile } from '../../features/about/data/profile'

export function PortraitCard({
  compact = false,
  showPhoto = true,
}: {
  compact?: boolean
  showPhoto?: boolean
}) {
  return (
    <aside
      className={compact ? 'profile-panel profile-panel-compact' : 'profile-panel'}
      aria-label="Liam Victor Sirbon, developer summary"
    >
      {showPhoto && (
        <div className="profile-portrait-frame media-mask is-visible">
          <img
            src={profile.portraitUrl}
            alt="Liam Victor Sirbon"
            width={720}
            height={900}
            loading={compact ? 'lazy' : 'eager'}
            className="profile-portrait-img"
          />
        </div>
      )}

      <div className="profile-panel-head">
        <span className="profile-panel-mark" aria-hidden="true">{siteConfig.monogram}</span>
        <div>
          <p className="profile-panel-name">{siteConfig.ownerName}</p>
          <span className="profile-panel-sub">Software Developer, CPUT</span>
        </div>
      </div>

      <dl className="profile-specs">
        <div>
          <dt><MapPin size={13} aria-hidden="true" /> Location</dt>
          <dd>Cape Town, South Africa (SAST, UTC+2)</dd>
        </div>
        <div>
          <dt><GraduationCap size={13} aria-hidden="true" /> Education</dt>
          <dd>CPUT, Diploma in IT Applications Development (2025 to 2027)</dd>
        </div>
        <div>
          <dt><Code2 size={13} aria-hidden="true" /> Focus</dt>
          <dd>Full-stack web apps, Android, REST APIs, and relational databases</dd>
        </div>
        <div>
          <dt><Terminal size={13} aria-hidden="true" /> GitHub</dt>
          <dd>
            <a href={siteConfig.githubUrl} target="_blank" rel="noreferrer">
              {siteConfig.githubHandle} <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </dd>
        </div>
      </dl>
    </aside>
  )
}
