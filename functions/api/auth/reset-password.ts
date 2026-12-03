import { resetPasswordInputSchema } from '../../../shared/schemas'
import { isExpiredSqlTimestamp } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import {
  consumeVerificationToken,
  findUserById,
  revokeAllUserSessions,
  updateUserPasswordHash,
} from '../../_lib/database/users'
import { isPayloadTooLarge } from '../../_lib/http/origin'
import { json, methodNotAllowed } from '../../_lib/http/response'
import { sha256 } from '../../_lib/security/crypto'
import { hashPassword } from '../../_lib/security/passwords'

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!env.DB) return json({ error: 'Database unavailable' }, 503)
  if (isPayloadTooLarge(request, 8192)) return json({ error: 'Payload too large' }, 413)

  const body = await request.json().catch(() => null)
  const parsed = resetPasswordInputSchema.safeParse(body)
  if (!parsed.success) {
    return json(
      { error: parsed.error.issues[0]?.message || 'Invalid password reset submission' },
      400,
    )
  }

  const tokenHash = await sha256(parsed.data.token)
  const tokenRow = await consumeVerificationToken(env.DB, tokenHash, 'password_reset')
  if (!tokenRow || isExpiredSqlTimestamp(tokenRow.expires_at)) {
    return json({ error: 'Password reset link is invalid or has expired.' }, 400)
  }

  const user = await findUserById(env.DB, tokenRow.user_id)
  if (!user || user.status === 'disabled') {
    return json({ error: 'Account unavailable' }, 403)
  }

  const newHash = await hashPassword(parsed.data.newPassword)
  await updateUserPasswordHash(env.DB, user.id, newHash)
  await revokeAllUserSessions(env.DB, user.id)

  return json({ reset: true })
}
