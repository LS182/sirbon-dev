import { recordConsentSchema } from '../../../shared/schemas'
import { requireUserSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import { recordPolicyConsents } from '../../_lib/database/legal'
import { ipHash } from '../../_lib/http/origin'
import { json, methodNotAllowed } from '../../_lib/http/response'

export const onRequest: PagesFunction<Env> = async (context) => {
  // Append-only: PUT, PATCH, and DELETE are deliberately disallowed so consent logs remain immutable.
  if (context.request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!context.env.DB) return json({ error: 'Database unavailable' }, 503)

  const auth = await requireUserSession(context)
  if (!auth.session) return auth.response!

  const body = await context.request.json().catch(() => null)
  const parsed = recordConsentSchema.safeParse(body)
  if (!parsed.success) {
    return json({ error: 'Invalid consent payload' }, 400)
  }

  const clientIp = await ipHash(context.request)
  await recordPolicyConsents(context.env.DB, {
    userId: auth.session.userId,
    policyTypes: parsed.data.policyTypes,
    policyVersion: parsed.data.policyVersion,
    ipHash: clientIp,
    userAgent: context.request.headers.get('User-Agent'),
  })

  return json({ recorded: true }, 201)
}
