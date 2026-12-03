import { CURRENT_POLICY_VERSION } from '../../../shared/schemas'
import type { Env } from '../config/env'
import { recordPolicyConsents } from '../database/legal'
import {
  consumeAuthFlowState,
  createUserSession,
  saveAuthFlowState,
  upsertGoogleVerifiedUser,
} from '../database/users'
import { ipHash, resolveAppOrigin } from '../http/origin'
import { json, redirect } from '../http/response'
import {
  buildAuthSessionCookies,
  buildOAuthStateCookie,
  clearOAuthStateCookie,
  parseCookies,
  readOAuthCookie,
} from '../security/cookies'
import { constantTimeEqual, randomToken, sha256 } from '../security/crypto'
import { validateRedirectPath } from '../security/redirect'
import { isExpiredSqlTimestamp, verifyAdministratorEmail } from './session'

const GOOGLE_CALLBACK_PATH = '/api/auth/google/callback'
const GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth'
const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token'

interface GoogleIdTokenClaims {
  iss?: string
  aud?: string | string[]
  sub?: string
  email?: string
  email_verified?: boolean | string
  name?: string
  picture?: string
  nonce?: string
  exp?: number
}

function decodeJwtPayload(jwt: string): GoogleIdTokenClaims | null {
  const parts = jwt.split('.')
  if (parts.length !== 3) return null
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const binary = atob(padded)
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    const decoded = new TextDecoder().decode(bytes)
    return JSON.parse(decoded) as GoogleIdTokenClaims
  } catch {
    return null
  }
}

export async function initiateGoogleOAuth(request: Request, env: Env): Promise<Response> {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return json({ error: 'Google sign-in is not configured' }, 503)
  }
  if (!env.DB) {
    return json({ error: 'Database unavailable' }, 503)
  }

  const reqUrl = new URL(request.url)
  const rawRedirect = reqUrl.searchParams.get('redirect')
  const redirectValidation = validateRedirectPath(rawRedirect, '/account')
  if (!redirectValidation.valid) {
    return json({ error: 'Invalid redirect destination' }, 400)
  }

  const consentFlag = reqUrl.searchParams.get('consent') === '1'
  const policyVersion = reqUrl.searchParams.get('policyVersion')?.trim() || CURRENT_POLICY_VERSION

  const state = randomToken()
  const nonce = randomToken()
  const stateHash = await sha256(state)
  const nonceHash = await sha256(nonce)

  await saveAuthFlowState(env.DB, {
    stateHash,
    provider: 'google',
    nonceHash,
    redirectPath: redirectValidation.path,
    consentVersion: consentFlag ? policyVersion.slice(0, 40) : null,
  })

  const origin = resolveAppOrigin(request, env)
  const redirectUri = new URL(GOOGLE_CALLBACK_PATH, origin).toString()

  const authorizeUrl = new URL(GOOGLE_AUTH_ENDPOINT)
  authorizeUrl.searchParams.set('client_id', env.GOOGLE_CLIENT_ID)
  authorizeUrl.searchParams.set('redirect_uri', redirectUri)
  authorizeUrl.searchParams.set('response_type', 'code')
  authorizeUrl.searchParams.set('scope', 'openid email profile')
  authorizeUrl.searchParams.set('state', state)
  authorizeUrl.searchParams.set('nonce', nonce)
  authorizeUrl.searchParams.set('prompt', 'select_account')

  return redirect(authorizeUrl.toString(), [buildOAuthStateCookie(request, state)])
}

export async function handleGoogleOAuthCallback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  const oauthError = url.searchParams.get('error')

  if (oauthError || !code || !state) {
    return json({ error: 'Google authorization was denied or incomplete' }, 400)
  }
  if (!env.DB || !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return json({ error: 'Google sign-in is not configured' }, 503)
  }

  const cookies = parseCookies(request.headers.get('Cookie'))
  const cookieState = readOAuthCookie(cookies)
  if (!cookieState || !constantTimeEqual(cookieState, state)) {
    return json({ error: 'Invalid OAuth state' }, 400)
  }

  const stateHash = await sha256(state)
  const flowRow = await consumeAuthFlowState(env.DB, stateHash, 'google')
  if (!flowRow || isExpiredSqlTimestamp(flowRow.expires_at)) {
    return json({ error: 'OAuth state expired or already consumed' }, 400)
  }

  const redirectCheck = validateRedirectPath(flowRow.redirect_path, '/account')
  if (!redirectCheck.valid) {
    return json({ error: 'Invalid redirect destination' }, 400)
  }

  const origin = resolveAppOrigin(request, env)
  const redirectUri = new URL(GOOGLE_CALLBACK_PATH, origin).toString()

  const tokenBody = new URLSearchParams({
    code,
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
    redirect_uri: redirectUri,
    grant_type: 'authorization_code',
  })

  const tokenResponse = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: tokenBody.toString(),
  })

  if (!tokenResponse.ok) {
    return json({ error: 'Google token exchange failed' }, 401)
  }

  const tokenJson = (await tokenResponse.json().catch(() => ({}))) as {
    id_token?: string
    access_token?: string
  }
  if (!tokenJson.id_token) {
    return json({ error: 'Missing OpenID Connect ID token' }, 401)
  }

  // ID token was received directly from Google's token endpoint over TLS;
  // validate iss, aud, exp, nonce, sub, and email_verified claims strictly.
  const claims = decodeJwtPayload(tokenJson.id_token)
  if (!claims) {
    return json({ error: 'Malformed ID token' }, 401)
  }

  const validIssuer =
    claims.iss === 'https://accounts.google.com' || claims.iss === 'accounts.google.com'
  const validAudience = Array.isArray(claims.aud)
    ? claims.aud.includes(env.GOOGLE_CLIENT_ID)
    : claims.aud === env.GOOGLE_CLIENT_ID
  const nowSeconds = Math.floor(Date.now() / 1000)
  const validExpiry = typeof claims.exp === 'number' && claims.exp > nowSeconds

  if (!validIssuer || !validAudience || !validExpiry) {
    return json({ error: 'Invalid ID token issuer, audience, or expiration' }, 401)
  }

  if (!flowRow.nonce_hash || typeof claims.nonce !== 'string') {
    return json({ error: 'Missing OIDC nonce claim' }, 400)
  }

  const receivedNonceHash = await sha256(claims.nonce)
  if (!constantTimeEqual(receivedNonceHash, flowRow.nonce_hash)) {
    return json({ error: 'Invalid OIDC nonce' }, 400)
  }

  const isEmailVerified = claims.email_verified === true || claims.email_verified === 'true'
  if (
    typeof claims.sub !== 'string' ||
    !claims.sub.trim() ||
    typeof claims.email !== 'string' ||
    !claims.email.trim() ||
    !isEmailVerified
  ) {
    return json({ error: 'A verified Google email address is required' }, 403)
  }

  const cleanEmail = claims.email.trim().toLowerCase()
  const grantAdminRole = verifyAdministratorEmail(cleanEmail, true, env.ADMIN_EMAIL)

  const { user, isNewUser } = await upsertGoogleVerifiedUser(env.DB, {
    googleSubject: claims.sub.trim(),
    email: cleanEmail,
    displayName: typeof claims.name === 'string' && claims.name.trim() ? claims.name.trim() : cleanEmail.split('@')[0],
    avatarUrl: typeof claims.picture === 'string' ? claims.picture : null,
    grantAdminRole,
  })

  if (user.status === 'disabled') {
    return json({ error: 'Account is disabled' }, 403)
  }

  const clientIpHash = await ipHash(request)
  const userAgent = request.headers.get('User-Agent')

  if (flowRow.consent_version || isNewUser) {
    await recordPolicyConsents(env.DB, {
      userId: user.id,
      policyTypes: ['terms_and_conditions', 'privacy_policy'],
      policyVersion: flowRow.consent_version || CURRENT_POLICY_VERSION,
      ipHash: clientIpHash,
      userAgent,
    })
  }

  const rawSession = randomToken()
  const sessionHash = await sha256(rawSession)
  const csrfToken = randomToken()
  const csrfHash = await sha256(csrfToken)

  await createUserSession(env.DB, {
    userId: user.id,
    sessionHash,
    csrfHash,
    authProvider: 'google',
    ipHash: clientIpHash,
    userAgent,
  })

  const finalPath =
    redirectCheck.path === '/admin/dashboard' && !grantAdminRole && user.role !== 'admin'
      ? '/account'
      : redirectCheck.path

  return redirect(`${origin}${finalPath}`, [
    ...buildAuthSessionCookies(request, rawSession, csrfToken),
    clearOAuthStateCookie(request),
  ])
}
