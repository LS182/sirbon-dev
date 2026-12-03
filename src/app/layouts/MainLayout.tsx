import { ArrowUpRight, Lock, Menu, User, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useUserSession } from '../../features/auth/hooks/useUserSession'
import { CookieNotice } from '../../features/legal'
import { Magnetic, TransitionLink, TransitionNavLink } from '../../shared/motion'
import {
  footerExploreItems,
  footerLegalItems,
  primaryNavItems,
  siteConfig,
} from '../config/site'

function formatCapeTownTime(): string {
  try {
    return new Intl.DateTimeFormat('en-ZA', {
      timeZone: 'Africa/Johannesburg',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date())
  } catch {
    return 'SAST'
  }
}

export function MainLayout({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [sastTime, setSastTime] = useState<string>(() => formatCapeTownTime())
  const navRef = useRef<HTMLElement | null>(null)
  const location = useLocation()
  const { authenticated, user, refresh } = useUserSession()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  useEffect(() => {
    void refresh()
  }, [location.pathname, refresh])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setSastTime(formatCapeTownTime())
    }, 30_000)
    return () => window.clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const handlePointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('pointerdown', handlePointerDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="site-root">
      <a className="skip-link visually-hidden" href="#main-content">
        Skip to main content
      </a>

      <div className="telemetry-strip" aria-label="Site status and location">
        <div className="telemetry-inner">
          <span className="telemetry-status">
            <span className="telemetry-dot" aria-hidden="true" />
            <span>LIAM VICTOR SIRBON · SOFTWARE DEVELOPER</span>
          </span>
          <span className="telemetry-coords">
            <span className="hide-mobile">{siteConfig.coordinates}</span>
            <span>CAPE TOWN · {sastTime} SAST</span>
          </span>
        </div>
      </div>

      <header className={scrolled ? 'site-header is-scrolled' : 'site-header'}>
        <div className="header-inner">
          <TransitionLink className="brand" to="/" aria-label="sirbon.dev home" onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">{siteConfig.monogram}</span>
            <span className="brand-copy">
              <span className="brand-title">{siteConfig.brandName}</span>
              <span className="brand-sub">Cape Town</span>
            </span>
          </TransitionLink>

          <nav ref={navRef} className="site-nav" aria-label="Primary">
            <button
              type="button"
              className="menu-button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="primary-navigation-list"
            >
              {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
              <span>{menuOpen ? 'Close' : 'Menu'}</span>
            </button>

            <ul id="primary-navigation-list" className={menuOpen ? 'nav-list open' : 'nav-list'}>
              {primaryNavItems.map((item) => (
                <li key={item.to}>
                  <TransitionNavLink to={item.to} end={item.end} onClick={closeMenu}>
                    {item.label}
                  </TransitionNavLink>
                </li>
              ))}
              <li>
                <TransitionNavLink
                  className="nav-account-pill"
                  to={authenticated ? '/account' : '/auth'}
                  onClick={closeMenu}
                >
                  <User size={14} aria-hidden="true" />
                  <span>{authenticated ? (user?.displayName?.split(' ')[0] || 'Account') : 'Sign in'}</span>
                </TransitionNavLink>
              </li>
              <li className="nav-list-cta">
                <Magnetic strength={0.14}>
                  <TransitionNavLink className="nav-contact" to="/contact" onClick={closeMenu}>
                    Project brief <ArrowUpRight size={14} aria-hidden="true" />
                  </TransitionNavLink>
                </Magnetic>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <div className="site-shell">
        <main id="main-content" tabIndex={-1}>{children}</main>

        <footer className="site-footer">
          <div className="footer-grid">
            <div className="footer-identity">
              <TransitionLink to="/" className="footer-wordmark">
                <span className="brand-mark" aria-hidden="true">{siteConfig.monogram}</span>
                <span>{siteConfig.ownerName}</span>
              </TransitionLink>
              <p>
                {siteConfig.shortTagline}. Built with React, TypeScript, Cloudflare Workers, and Cloudflare D1.
              </p>
              <div className="footer-palette-bar" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>

            <div className="footer-col">
              <p className="footer-col-title">Portfolio</p>
              <ul className="footer-nav-list">
                {footerExploreItems.map((item) => (
                  <li key={item.to}>
                    <TransitionLink to={item.to}>{item.label}</TransitionLink>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <p className="footer-col-title">Legal &amp; Privacy</p>
              <ul className="footer-nav-list">
                {footerLegalItems.map((item) => (
                  <li key={item.to}>
                    <TransitionLink to={item.to}>{item.label}</TransitionLink>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <p className="footer-col-title">Account &amp; Source</p>
              <ul className="footer-nav-list">
                <li>
                  <TransitionLink to={authenticated ? '/account' : '/auth'}>
                    {authenticated ? 'Account Settings' : 'Sign In / Register'}
                  </TransitionLink>
                </li>
                <li>
                  <TransitionLink to="/experience">Education &amp; Leadership</TransitionLink>
                </li>
                <li>
                  <a href={siteConfig.githubUrl} target="_blank" rel="noreferrer">
                    GitHub (@LS182) <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a href={siteConfig.portfolioRepoUrl} target="_blank" rel="noreferrer">
                    LS182/sirbon-dev <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                </li>
                {user?.isAdmin && (
                  <li>
                    <TransitionLink to="/admin/dashboard">
                      <Lock size={12} aria-hidden="true" /> Admin Console
                    </TransitionLink>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} {siteConfig.ownerName} · {siteConfig.location}</span>
            <div className="footer-bottom-links">
              <TransitionLink to="/legal/privacy">Privacy</TransitionLink>
              <TransitionLink to="/legal/terms">Terms</TransitionLink>
              <TransitionLink to="/legal/cookies">Cookies</TransitionLink>
              <TransitionLink to="/contact">Contact</TransitionLink>
            </div>
          </div>
        </footer>
      </div>

      <CookieNotice />
    </div>
  )
}
