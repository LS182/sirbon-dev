import type { Env } from '../config/env'
import { deleteSessionByHash, findSessionByHash } from '../database/auth'
import { findActiveUserSessionByHash, revokeUserSessionByHash } from '../database/users'
import { json } from '../http/response'
import {
  clearAuthSessionCookies,
  CSRF_COOKIE_NAME,
  parseCookies,
  readSessionCookie,
} from '../security/cookies'
import { constantTimeEqual, sha256 } from '../security/crypto'

export interface AdminSession {
  githubAccountId: string
  githubLogin: string
  adminEmail?: string
  csrfToken: string
}

export interface AuthenticatedUserSession {
  sessionId: string
  userId: string
  email: string
  emailVerified: boolean
  displayName: string
  avatarUrl: string | null
  role: 'user' | 'admin'
  isAdmin: boolean
  status: 'active' | 'deletion_requested' | 'disabled'
  authProvider: string
  hasPassword: boolean
  csrfToken: string
}

export function verifyAdministratorAccount(
  githubAccountId: unknown,
  allowlistValue: string | undefined,
): boolean {
  if (typeof githubAccountId !== 'string' || !githubAccountId.trim()) return false
  if (typeof allowlistValue !== 'string' || !allowlistValue.trim()) return false
  return constantTimeEqual(githubAccountId, allowlistValue.trim())
}

export function verifyAdministratorEmail(
  email: unknown,
  emailVerified: boolean,
  allowlistedEmail: string | undefined,
): boolean {
  if (!emailVerified) return false
  if (typeof email !== 'string' || !email.trim()) return false
  if (typeof allowlistedEmail !== 'string' || !allowlistedEmail.trim()) return false
  return constantTimeEqual(email.trim().toLowerCase(), allowlistedEmail.trim().toLowerCase())
}

export function isExpiredSqlTimestamp(value: string, now = Date.now()): boolean {
  const normalized = /\dT/.test(value) ? value : value.replace(' ', 'T') + 'Z'
  const timestamp = new Date(normalized).getTime()
  return !Number.isFinite(timestamp) || timestamp <= now
}

async function verifyCsrfIfMutating(
  request: Request,
  requestCookies: Map<string, string>,
  storedCsrfHash: string,
): Promise<{ valid: boolean; csrfToken: string }> {
  const csrfHeader = request.headers.get('X-CSRF-Token') || ''
  const csrfCookie = requestCookies.get(CSRF_COOKIE_NAME) || ''
  const csrfToken = csrfCookie || csrfHeader

  if (request.method === 'GET' || request.method === 'HEAD') {
    return { valid: true, csrfToken }
  }

  if (!csrfHeader) return { valid: false, csrfToken }
  const headerHash = await sha256(csrfHeader)
  if (!constantTimeEqual(headerHash, storedCsrfHash)) {
    return { valid: false, csrfToken }
  }
  if (csrfCookie && !constantTimeEqual(csrfCookie, csrfHeader)) {
    return { valid: false, csrfToken }
  }
  return { valid: true, csrfToken }
}

export async function requireUserSession(context: {
  request: Request
  env: Env
}): Promise<{ session: AuthenticatedUserSession | null; response?: Response }> {
  const requestCookies = parseCookies(context.request.headers.get('Cookie'))
  const raw = readSessionCookie(requestCookies)
  if (!raw) return { session: null, response: json({ error: 'Unauthorized' }, 401) }
  if (!context.env.DB) return { session: null, response: json({ error: 'Database unavailable' }, 503) }

  const sessionHash = await sha256(raw)
  const row = await findActiveUserSessionByHash(context.env.DB, sessionHash).catch(() => null)
  if (!row || isExpiredSqlTimestamp(row.expires_at)) {
    return { session: null, response: json({ error: 'Unauthorized' }, 401) }
  }

  if (row.status === 'disabled') {
    return { session: null, response: json({ error: 'Account is disabled' }, 403) }
  }

  const csrfCheck = await verifyCsrfIfMutating(context.request, requestCookies, row.csrf_hash)
  if (!csrfCheck.valid) {
    return { session: null, response: json({ error: 'Invalid CSRF token' }, 403) }
  }

  const emailVerified = row.email_verified === 1 || row.email_verified === true
  const isAdmin =
    row.status === 'active' &&
    row.role === 'admin' &&
    verifyAdministratorEmail(row.email, emailVerified, context.env.ADMIN_EMAIL)

  return {
    session: {
      sessionId: row.session_id,
      userId: row.user_id,
      email: row.email,
      emailVerified,
      displayName: row.display_name,
      avatarUrl: row.avatar_url,
      role: isAdmin ? 'admin' : 'user',
      isAdmin,
      status: row.status,
      authProvider: row.auth_provider,
      hasPassword: Boolean(row.password_hash),
      csrfToken: csrfCheck.csrfToken,
    },
  }
}

export async function requireSession(context: {
  request: Request
  env: Env
}): Promise<{ session: AdminSession | null; response?: Response }> {
  const requestCookies = parseCookies(context.request.headers.get('Cookie'))
  const raw = readSessionCookie(requestCookies)
  if (!raw) return { session: null, response: json({ error: 'Unauthorized' }, 401) }

  if (!context.env.DB) return { session: null, response: json({ error: 'Database unavailable' }, 503) }

  const sessionHash = await sha256(raw)

  // 1. Check unified user_sessions first (Google OIDC & Email/Password accounts)
  const userRow = await findActiveUserSessionByHash(context.env.DB, sessionHash).catch(() => null)
  if (userRow) {
    if (isExpiredSqlTimestamp(userRow.expires_at)) {
      return { session: null, response: json({ error: 'Unauthorized' }, 401) }
    }
    const emailVerified = userRow.email_verified === 1 || userRow.email_verified === true
    const authorizedAdmin =
      userRow.status === 'active' &&
      userRow.role === 'admin' &&
      verifyAdministratorEmail(userRow.email, emailVerified, context.env.ADMIN_EMAIL)

    if (!authorizedAdmin) {
      return { session: null, response: json({ error: 'Forbidden' }, 403) }
    }

    const csrfCheck = await verifyCsrfIfMutating(context.request, requestCookies, userRow.csrf_hash)
    if (!csrfCheck.valid) {
      return { session: null, response: json({ error: 'Invalid CSRF token' }, 403) }
    }

    return {
      session: {
        githubAccountId: userRow.user_id,
        githubLogin: userRow.email,
        adminEmail: userRow.email,
        csrfToken: csrfCheck.csrfToken,
      },
    }
  }

  // 2. Fallback to GitHub OAuth admin session table
  const row = await findSessionByHash(context.env.DB, sessionHash)
  if (!row || isExpiredSqlTimestamp(row.expires_at)) {
    return { session: null, response: json({ error: 'Unauthorized' }, 401) }
  }

  if (!verifyAdministratorAccount(row.github_account_id, context.env.ADMIN_GITHUB_ACCOUNT_ID)) {
    return { session: null, response: json({ error: 'Forbidden' }, 403) }
  }

  const csrfCheck = await verifyCsrfIfMutating(context.request, requestCookies, row.csrf_hash)
  if (!csrfCheck.valid) {
    return { session: null, response: json({ error: 'Invalid CSRF token' }, 403) }
  }

  return {
    session: {
      githubAccountId: row.github_account_id,
      githubLogin: row.github_login,
      csrfToken: csrfCheck.csrfToken,
    },
  }
}

export async function performLogout(context: { request: Request; env: Env }): Promise<Response> {
  const cookies = parseCookies(context.request.headers.get('Cookie'))
  const raw = readSessionCookie(cookies)
  if (!raw) return json({ error: 'Unauthorized' }, 401)
  if (!context.env.DB) return json({ error: 'Database unavailable' }, 503)

  const sessionHash = await sha256(raw)
  const userRow = await findActiveUserSessionByHash(context.env.DB, sessionHash).catch(() => null)
  const adminRow = userRow ? null : await findSessionByHash(context.env.DB, sessionHash)

  if (!userRow && !adminRow) {
    return json({ error: 'Unauthorized' }, 401)
  }

  const storedCsrfHash = userRow ? userRow.csrf_hash : adminRow!.csrf_hash
  const csrfCheck = await verifyCsrfIfMutating(context.request, cookies, storedCsrfHash)
  if (!csrfCheck.valid) {
    return json({ error: 'Invalid CSRF token' }, 403)
  }

  if (userRow) {
    await revokeUserSessionByHash(context.env.DB, sessionHash)
  }
  if (adminRow) {
    await deleteSessionByHash(context.env.DB, sessionHash)
  }

  const headers = new Headers({
    'Clear-Site-Data': '"cookies", "storage", "cache"',
  })
  for (const cookie of clearAuthSessionCookies(context.request)) {
    headers.append('Set-Cookie', cookie)
  }
  return json({ loggedOut: true }, 200, headers)
}
