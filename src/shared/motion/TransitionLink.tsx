import type { MouseEvent } from 'react'
import { Link, type LinkProps, NavLink, type NavLinkProps } from 'react-router-dom'
import { useTransitionNavigate } from './useTransitionNavigate'

function isPlainLeftClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.button === 0 &&
    !event.metaKey &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.shiftKey
  )
}

export function TransitionLink({ onClick, to, target, ...rest }: LinkProps) {
  const transitionNavigate = useTransitionNavigate()

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (target && target !== '_self') return
    if (!isPlainLeftClick(event)) return
    if (typeof to !== 'string') return

    event.preventDefault()
    transitionNavigate(to, { replace: rest.replace })
  }

  return <Link to={to} target={target} onClick={handleClick} {...rest} />
}

export function TransitionNavLink({ onClick, to, target, ...rest }: NavLinkProps) {
  const transitionNavigate = useTransitionNavigate()

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (target && target !== '_self') return
    if (!isPlainLeftClick(event)) return
    if (typeof to !== 'string') return

    event.preventDefault()
    transitionNavigate(to, { replace: rest.replace })
  }

  return <NavLink to={to} target={target} onClick={handleClick} {...rest} />
}
