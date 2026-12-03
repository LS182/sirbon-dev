import { loginInputSchema } from '../../../shared/schemas'
import { verifyAdministratorEmail } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import {
  countRecentSubmissions,
  isSubmissionRateLimited,
  recordSubmission,
} from '../../_lib/database/rateLimit'
import { createUserSession, findUserByEmail } from '../../_lib/database/users'
import { ipHash, isPayloadTooLarge } from '../../_lib/http/origin'
import { json, methodNotAllowed } from '../../_lib/http/response'
import { buildAuthSessionCookies } from '../../_lib/security/cookies'
import { randomToken, sha256 } from '../../_lib/security/crypto'
import { verifyPassword } from '../../_lib/security/passwords'

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!env.DB) return json({ error: 'Database unavailable' }, 503)
  if (isPayloadTooLarge(request, 16384)) return json({ error: 'Payload too large' }, 413)

  const body = await request.json().catch(() => null)
  const parsed = loginInputSchema.safeParse(body)
  if (!parsed.success) {
    return json({ error: 'Please provide a valid email address and password.' }, 400)
  }
  if (parsed.data.website) {
    return json({ error: 'Invalid credentials' }, 401)
  }

  const clientIp = await ipHash(request)
  const recentFailures = await countRecentSubmissions(env.DB, clientIp, 'auth_login')
  if (isSubmissionRateLimited(recentFailures)) {
    return json({ error: 'Too many sign-in attempts. Please wait before trying again.' }, 429)
  }

  const user = await findUserByEmail(env.DB, parsed.data.email)
  const passwordValid = user ? await verifyPassword(parsed.data.password, user.password_hash) : false

  if (!user || !passwordValid) {
    await recordSubmission(env.DB, clientIp, 'auth_login')
    return json({ error: 'Invalid email address or password.' }, 401)
  }

  if (user.status === 'disabled') {
    return json({ error: 'This account has been disabled.' }, 403)
  }

  const emailVerified = user.email_verified === 1 || user.email_verified === true
  const isAdmin =
    user.status === 'active' &&
    user.role === 'admin' &&
    verifyAdministratorEmail(user.email, emailVerified, env.ADMIN_EMAIL)

  const rawSession = randomToken()
  const sessionHash = await sha256(rawSession)
  const csrfToken = randomToken()
  const csrfHash = await sha256(csrfToken)

  await createUserSession(env.DB, {
    userId: user.id,
    sessionHash,
    csrfHash,
    authProvider: 'password',
    ipHash: clientIp,
    userAgent: request.headers.get('User-Agent'),
  })

  const headers = new Headers()
  for (const cookie of buildAuthSessionCookies(request, rawSession, csrfToken)) {
    headers.append('Set-Cookie', cookie)
  }

  return json(
    {
      authenticated: true,
      user: {
        id: user.id,
        email: user.email,
        emailVerified,
        displayName: user.display_name,
        role: isAdmin ? 'admin' : 'user',
        isAdmin,
      },
      csrfToken,
    },
    200,
    headers,
  )
}
