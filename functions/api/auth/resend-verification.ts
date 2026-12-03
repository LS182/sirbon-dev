import { requireUserSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import {
  countRecentSubmissions,
  isSubmissionRateLimited,
  recordSubmission,
} from '../../_lib/database/rateLimit'
import { createVerificationToken } from '../../_lib/database/users'
import { ipHash, resolveAppOrigin } from '../../_lib/http/origin'
import { json, methodNotAllowed } from '../../_lib/http/response'
import { sendVerificationEmail } from '../../_lib/notifications/email'
import { randomToken, sha256 } from '../../_lib/security/crypto'

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!context.env.DB) return json({ error: 'Database unavailable' }, 503)

  const auth = await requireUserSession(context)
  if (!auth.session) return auth.response!

  if (auth.session.emailVerified) {
    return json({ sent: false, alreadyVerified: true })
  }

  const clientIp = await ipHash(context.request)
  const recent = await countRecentSubmissions(context.env.DB, clientIp, 'auth_resend_verify')
  if (isSubmissionRateLimited(recent)) {
    return json({ error: 'Too many verification requests. Please try again later.' }, 429)
  }

  const rawToken = randomToken()
  const tokenHash = await sha256(rawToken)
  await createVerificationToken(context.env.DB, {
    userId: auth.session.userId,
    tokenHash,
    purpose: 'email_verify',
    expiryModifier: '+24 hours',
  })

  const origin = resolveAppOrigin(context.request, context.env)
  const verifyUrl = `${origin}/auth?verify=${encodeURIComponent(rawToken)}`
  const result = await sendVerificationEmail(context.env, {
    toEmail: auth.session.email,
    displayName: auth.session.displayName,
    verifyUrl,
  })

  await recordSubmission(context.env.DB, clientIp, 'auth_resend_verify')

  return json({
    sent: result.delivered,
    deliveryStatus: result.status,
    ...(result.delivered ? {} : { warning: result.error }),
  })
}
