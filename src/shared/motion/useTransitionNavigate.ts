import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate } from 'react-router-dom'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    finished: Promise<void>
  }
}

const ROUTE_DEPTH: Record<string, number> = {
  '/': 0,
  '/projects': 1,
  '/about': 1,
  '/skills': 1,
  '/experience': 1,
  '/services': 1,
  '/reviews': 1,
  '/contact': 1,
  '/auth': 2,
  '/account': 2,
  '/admin': 2,
  '/admin/dashboard': 3,
}

function getPathDepth(pathname: string): number {
  if (pathname in ROUTE_DEPTH) return ROUTE_DEPTH[pathname]
  if (pathname.startsWith('/projects/')) return 2
  if (pathname.startsWith('/legal/')) return 2
  return 1
}

function focusMainLandmark() {
  if (typeof document === 'undefined') return
  const main = document.getElementById('main-content')
  if (main && document.activeElement !== main) {
    main.focus({ preventScroll: true })
  }
}

export function useTransitionNavigate() {
  const navigate = useNavigate()
  const location = useLocation()
  const reducedMotion = usePrefersReducedMotion()

  return useCallback(
    (to: string, options?: { replace?: boolean }) => {
      if (to === location.pathname + location.search + location.hash) return

      const doc = typeof document !== 'undefined' ? (document as DocumentWithViewTransition) : null
      if (!doc || reducedMotion || typeof doc.startViewTransition !== 'function') {
        navigate(to, options)
        window.scrollTo({ top: 0 })
        requestAnimationFrame(focusMainLandmark)
        return
      }

      const targetPath = to.split('?')[0].split('#')[0] || '/'
      const direction = getPathDepth(targetPath) < getPathDepth(location.pathname) ? 'back' : 'forward'
      doc.documentElement.dataset.navDirection = direction

      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          navigate(to, options)
        })
        window.scrollTo({ top: 0 })
      })

      transition.finished.finally(() => {
        delete doc.documentElement.dataset.navDirection
        focusMainLandmark()
      })
    },
    [location.hash, location.pathname, location.search, navigate, reducedMotion],
  )
}
