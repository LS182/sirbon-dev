import { enquiryInputSchema } from '../../../shared/schemas'
import { requireUserSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import {
  computeEnquiryFingerprint,
  createEnquiry,
  hasRecentDuplicateEnquiry,
  updateEnquiryEmailDelivery,
} from '../../_lib/database/enquiries'
import {
  countRecentSubmissions,
  isSubmissionRateLimited,
  recordSubmission,
} from '../../_lib/database/rateLimit'
import { ipHash, isPayloadTooLarge, resolveAppOrigin } from '../../_lib/http/origin'
import { json, methodNotAllowed } from '../../_lib/http/response'
import { sendProjectBriefEmail } from '../../_lib/notifications/email'
import { sendEnquiryNotification } from '../../_lib/notifications/webhook'

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context
  if (request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!env.DB) return json({ error: 'Database unavailable' }, 503)
  if (isPayloadTooLarge(request, 65536)) return json({ error: 'Payload too large' }, 413)

  const body = await request.json().catch(() => null)
  const parsed = enquiryInputSchema.safeParse(body)
  if (!parsed.success) {
    return json(
      { error: parsed.error.issues[0]?.message || 'Enquiry validation failed', issues: parsed.error.issues },
      400,
    )
  }
  if (parsed.data.website) return json({ received: true }, 202)

  const enquiryIp = await ipHash(request)
  const count = await countRecentSubmissions(env.DB, enquiryIp, 'enquiry')
  if (isSubmissionRateLimited(count)) {
    return json({ error: 'Too many submissions. Please try again later.' }, 429)
  }

  const fingerprint = await computeEnquiryFingerprint(parsed.data)
  const duplicate = await hasRecentDuplicateEnquiry(env.DB, fingerprint)
  if (duplicate) {
    return json(
      { error: 'This project enquiry was already submitted recently.' },
      409,
    )
  }

  const optionalUser = await requireUserSession(context).catch(() => ({ session: null }))
  const created = await createEnquiry(env.DB, parsed.data, enquiryIp, {
    fingerprint,
    userId: optionalUser.session?.userId || null,
  })
  await recordSubmission(env.DB, enquiryIp, 'enquiry')

  const emailResult = await sendProjectBriefEmail(env, {
    enquiryId: created.id,
    referenceCode: created.referenceCode,
    appOrigin: resolveAppOrigin(request, env),
    data: parsed.data,
  })

  await updateEnquiryEmailDelivery(env.DB, created.id, {
    status: emailResult.status,
    provider: emailResult.provider,
    error: emailResult.error,
  })

  await sendEnquiryNotification(env, {
    name: parsed.data.name,
    email: parsed.data.email,
    projectType: parsed.data.projectType,
  })

  return json(
    {
      received: true,
      enquiryId: created.id,
      referenceCode: created.referenceCode,
      emailDelivered: emailResult.delivered,
      emailDeliveryStatus: emailResult.status,
      ...(emailResult.delivered ? {} : { emailDeliveryNote: emailResult.error }),
    },
    202,
  )
}
