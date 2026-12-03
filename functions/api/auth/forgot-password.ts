import { forgotPasswordInputSchema } from '../../../shared/schemas'
import type { Env } from '../../_lib/config/env'
import {
  countRecentSubmissions,
  isSubmissionRateLimited,
  recordSubmission,
} from '../../_lib/database/rateLimit'
import { createVerificationToken, findUserByEmail } from '../../_lib/database/users'
import { ipHash, isPayloadTooLarge, resolveAppOrigin } from '../../_lib/http/origin'
import { json, methodNotAllowed } from '../../_lib/http/response'
import { sendPasswordResetEmail } from '../../_lib/notifications/email'
import { randomToken, sha256 } from '../../_lib/security/crypto'

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!env.DB) return json({ error: 'Database unavailable' }, 503)
  if (isPayloadTooLarge(request, 8192)) return json({ error: 'Payload too large' }, 413)

  const body = await request.json().catch(() => null)
  const parsed = forgotPasswordInputSchema.safeParse(body)
  if (!parsed.success) {
    return json({ error: 'Please enter a valid email address.' }, 400)
  }
  if (parsed.data.website) {
    return json({ accepted: true }, 202)
  }

  const clientIp = await ipHash(request)
  const recent = await countRecentSubmissions(env.DB, clientIp, 'auth_forgot_password')
  if (isSubmissionRateLimited(recent)) {
    return json({ error: 'Too many recovery attempts. Please try again later.' }, 429)
  }
  await recordSubmission(env.DB, clientIp, 'auth_forgot_password')

  const emailConfigured = Boolean(env.RESEND_API_KEY?.trim() && env.EMAIL_FROM?.trim())
  const user = await findUserByEmail(env.DB, parsed.data.email)

  if (user && user.status === 'active') {
    const rawToken = randomToken()
    const tokenHash = await sha256(rawToken)
    await createVerificationToken(env.DB, {
      userId: user.id,
      tokenHash,
      purpose: 'password_reset',
      expiryModifier: '+30 minutes',
    })

    const origin = resolveAppOrigin(request, env)
    const resetUrl = `${origin}/auth?reset=${encodeURIComponent(rawToken)}`
    await sendPasswordResetEmail(env, {
      toEmail: user.email,
      resetUrl,
    })
  }

  // Return uniform response to prevent account enumeration while honestly noting email configuration
  return json({
    accepted: true,
    emailDeliveryConfigured: emailConfigured,
  })
}
