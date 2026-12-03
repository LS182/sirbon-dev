import { registerInputSchema } from '../../../shared/schemas'
import type { Env } from '../../_lib/config/env'
import { recordPolicyConsents } from '../../_lib/database/legal'
import {
  countRecentSubmissions,
  isSubmissionRateLimited,
  recordSubmission,
} from '../../_lib/database/rateLimit'
import {
  createPasswordUser,
  createUserSession,
  createVerificationToken,
  findUserByEmail,
} from '../../_lib/database/users'
import { ipHash, isPayloadTooLarge, resolveAppOrigin } from '../../_lib/http/origin'
import { json, methodNotAllowed } from '../../_lib/http/response'
import { sendVerificationEmail } from '../../_lib/notifications/email'
import { buildAuthSessionCookies } from '../../_lib/security/cookies'
import { randomToken, sha256 } from '../../_lib/security/crypto'
import { hashPassword } from '../../_lib/security/passwords'

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!env.DB) return json({ error: 'Database unavailable' }, 503)
  if (isPayloadTooLarge(request, 16384)) return json({ error: 'Payload too large' }, 413)

  const body = await request.json().catch(() => null)
  const parsed = registerInputSchema.safeParse(body)
  if (!parsed.success) {
    return json(
      { error: parsed.error.issues[0]?.message || 'Registration validation failed', issues: parsed.error.issues },
      400,
    )
  }

  if (parsed.data.website) {
    return json({ registered: true }, 202)
  }

  const clientIp = await ipHash(request)
  const recentCount = await countRecentSubmissions(env.DB, clientIp, 'auth_register')
  if (isSubmissionRateLimited(recentCount)) {
    return json({ error: 'Too many registration attempts. Please try again later.' }, 429)
  }

  const existing = await findUserByEmail(env.DB, parsed.data.email)
  if (existing) {
    await recordSubmission(env.DB, clientIp, 'auth_register')
    return json({ error: 'An account with this email address already exists.' }, 409)
  }

  const userId = crypto.randomUUID()
  const passwordHash = await hashPassword(parsed.data.password)

  // Public registration ALWAYS creates a standard 'user' role with email_verified = 0.
  const user = await createPasswordUser(env.DB, {
    id: userId,
    email: parsed.data.email,
    passwordHash,
    displayName: parsed.data.displayName,
  })

  const userAgent = request.headers.get('User-Agent')
  await recordPolicyConsents(env.DB, {
    userId: user.id,
    policyTypes: ['terms_and_conditions', 'privacy_policy'],
    policyVersion: parsed.data.policyVersion,
    ipHash: clientIp,
    userAgent,
  })

  const verifyRawToken = randomToken()
  const verifyTokenHash = await sha256(verifyRawToken)
  await createVerificationToken(env.DB, {
    userId: user.id,
    tokenHash: verifyTokenHash,
    purpose: 'email_verify',
    expiryModifier: '+24 hours',
  })

  const origin = resolveAppOrigin(request, env)
  const verifyUrl = `${origin}/auth?verify=${encodeURIComponent(verifyRawToken)}`
  const emailResult = await sendVerificationEmail(env, {
    toEmail: user.email,
    displayName: user.display_name,
    verifyUrl,
  })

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
    userAgent,
  })

  await recordSubmission(env.DB, clientIp, 'auth_register')

  const headers = new Headers()
  for (const cookie of buildAuthSessionCookies(request, rawSession, csrfToken)) {
    headers.append('Set-Cookie', cookie)
  }

  return json(
    {
      registered: true,
      verificationEmailStatus: emailResult.status,
      user: {
        id: user.id,
        email: user.email,
        emailVerified: false,
        displayName: user.display_name,
        role: 'user',
        isAdmin: false,
      },
      csrfToken,
    },
    201,
    headers,
  )
}
