import { privacyRequestInputSchema } from '../../../shared/schemas'
import { requireUserSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import { createPrivacyRequest } from '../../_lib/database/legal'
import {
  countRecentSubmissions,
  isSubmissionRateLimited,
  recordSubmission,
} from '../../_lib/database/rateLimit'
import { ipHash, isPayloadTooLarge, resolveAppOrigin } from '../../_lib/http/origin'
import { json, methodNotAllowed } from '../../_lib/http/response'
import { sendPrivacyRequestAlertEmail } from '../../_lib/notifications/email'

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context
  if (request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!env.DB) return json({ error: 'Database unavailable' }, 503)
  if (isPayloadTooLarge(request, 32768)) return json({ error: 'Payload too large' }, 413)

  const body = await request.json().catch(() => null)
  const parsed = privacyRequestInputSchema.safeParse(body)
  if (!parsed.success) {
    return json(
      { error: parsed.error.issues[0]?.message || 'Privacy request validation failed', issues: parsed.error.issues },
      400,
    )
  }
  if (parsed.data.website) {
    return json({ received: true }, 202)
  }

  const clientIp = await ipHash(request)
  const count = await countRecentSubmissions(env.DB, clientIp, 'privacy_request')
  if (isSubmissionRateLimited(count)) {
    return json({ error: 'Too many requests. Please try again later.' }, 429)
  }

  const optionalAuth = await requireUserSession(context).catch(() => ({ session: null }))
  const requestId = await createPrivacyRequest(env.DB, {
    userId: optionalAuth.session?.userId || null,
    name: parsed.data.name,
    email: parsed.data.email,
    requestType: parsed.data.requestType,
    details: parsed.data.details,
    ipHash: clientIp,
  })

  await recordSubmission(env.DB, clientIp, 'privacy_request')

  const emailResult = await sendPrivacyRequestAlertEmail(env, {
    requestId,
    name: parsed.data.name,
    email: parsed.data.email,
    requestType: parsed.data.requestType,
    details: parsed.data.details,
    appOrigin: resolveAppOrigin(request, env),
  })

  return json(
    {
      received: true,
      requestId,
      emailDeliveryStatus: emailResult.status,
    },
    202,
  )
}
