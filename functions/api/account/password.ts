import { changePasswordSchema } from '../../../shared/schemas'
import { requireUserSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import {
  findUserById,
  revokeOtherUserSessions,
  updateUserPasswordHash,
} from '../../_lib/database/users'
import { isPayloadTooLarge } from '../../_lib/http/origin'
import { json, methodNotAllowed } from '../../_lib/http/response'
import { hashPassword, verifyPassword } from '../../_lib/security/passwords'

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!context.env.DB) return json({ error: 'Database unavailable' }, 503)
  if (isPayloadTooLarge(context.request, 8192)) return json({ error: 'Payload too large' }, 413)

  const auth = await requireUserSession(context)
  if (!auth.session) return auth.response!

  const body = await context.request.json().catch(() => null)
  const parsed = changePasswordSchema.safeParse(body)
  if (!parsed.success) {
    return json(
      { error: parsed.error.issues[0]?.message || 'Password validation failed' },
      400,
    )
  }

  const user = await findUserById(context.env.DB, auth.session.userId)
  if (!user) return json({ error: 'Account not found' }, 404)

  if (user.password_hash) {
    const validCurrent = await verifyPassword(parsed.data.currentPassword, user.password_hash)
    if (!validCurrent) {
      return json({ error: 'Current password is incorrect.' }, 401)
    }
  }

  const nextHash = await hashPassword(parsed.data.newPassword)
  await updateUserPasswordHash(context.env.DB, user.id, nextHash)
  await revokeOtherUserSessions(context.env.DB, user.id, auth.session.sessionId)

  return json({ updated: true })
}
