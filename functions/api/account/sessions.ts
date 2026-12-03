import { revokeSessionSchema } from '../../../shared/schemas'
import { requireUserSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import {
  revokeOtherUserSessions,
  revokeUserSessionByIdForUser,
} from '../../_lib/database/users'
import { json, methodNotAllowed } from '../../_lib/http/response'

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!context.env.DB) return json({ error: 'Database unavailable' }, 503)

  const auth = await requireUserSession(context)
  if (!auth.session) return auth.response!

  const body = await context.request.json().catch(() => null)
  const parsed = revokeSessionSchema.safeParse(body)
  if (!parsed.success) {
    return json({ error: 'Invalid session revocation request' }, 400)
  }

  if (parsed.data.revokeAllOthers) {
    await revokeOtherUserSessions(
      context.env.DB,
      auth.session.userId,
      auth.session.sessionId,
    )
    return json({ revoked: true })
  }

  if (!parsed.data.sessionId) {
    return json({ error: 'Session identifier required' }, 400)
  }

  await revokeUserSessionByIdForUser(
    context.env.DB,
    auth.session.userId,
    parsed.data.sessionId,
  )
  return json({ revoked: true })
}
