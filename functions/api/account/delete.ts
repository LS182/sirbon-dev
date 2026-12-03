import { accountDeleteRequestSchema } from '../../../shared/schemas'
import { requireUserSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import { executeUserAccountDeletion } from '../../_lib/database/legal'
import { ipHash, resolveAppOrigin } from '../../_lib/http/origin'
import { json, methodNotAllowed } from '../../_lib/http/response'
import { sendPrivacyRequestAlertEmail } from '../../_lib/notifications/email'
import { clearAuthSessionCookies } from '../../_lib/security/cookies'
import { constantTimeEqual } from '../../_lib/security/crypto'

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!context.env.DB) return json({ error: 'Database unavailable' }, 503)

  const auth = await requireUserSession(context)
  if (!auth.session) return auth.response!

  if (auth.session.isAdmin || auth.session.role === 'admin') {
    return json(
      { error: 'The protected administrator account cannot be deleted via self-service.' },
      403,
    )
  }

  const body = await context.request.json().catch(() => null)
  const parsed = accountDeleteRequestSchema.safeParse(body)
  if (!parsed.success) {
    return json(
      { error: parsed.error.issues[0]?.message || 'Invalid deletion confirmation' },
      400,
    )
  }

  if (!constantTimeEqual(parsed.data.confirmEmail, auth.session.email.toLowerCase())) {
    return json({ error: 'Confirmation email did not match your account email.' }, 400)
  }

  const clientIp = await ipHash(context.request)
  const outcome = await executeUserAccountDeletion(context.env.DB, {
    userId: auth.session.userId,
    name: auth.session.displayName,
    email: auth.session.email,
    reason: parsed.data.reason,
    immediateDelete: parsed.data.immediateDelete,
    ipHash: clientIp,
  })

  await sendPrivacyRequestAlertEmail(context.env, {
    requestId: outcome.requestId,
    name: auth.session.displayName,
    email: auth.session.email,
    requestType: 'account_deletion',
    details: `${parsed.data.reason} (Immediate deletion: ${outcome.deletedImmediately ? 'yes' : 'no'})`,
    appOrigin: resolveAppOrigin(context.request, context.env),
  })

  if (outcome.deletedImmediately) {
    const headers = new Headers({
      'Clear-Site-Data': '"cookies", "storage", "cache"',
    })
    for (const cookie of clearAuthSessionCookies(context.request)) {
      headers.append('Set-Cookie', cookie)
    }
    return json({ deleted: true, requestId: outcome.requestId }, 200, headers)
  }

  return json({ deletionRequested: true, requestId: outcome.requestId }, 202)
}
