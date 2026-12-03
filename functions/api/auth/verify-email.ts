import { verifyEmailTokenSchema } from '../../../shared/schemas'
import { isExpiredSqlTimestamp, verifyAdministratorEmail } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import {
  consumeVerificationToken,
  findUserById,
  markUserEmailVerified,
} from '../../_lib/database/users'
import { json, methodNotAllowed } from '../../_lib/http/response'
import { sha256 } from '../../_lib/security/crypto'

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'POST') {
    return methodNotAllowed(['POST'])
  }
  if (!env.DB) return json({ error: 'Database unavailable' }, 503)

  const body = await request.json().catch(() => null)
  const parsed = verifyEmailTokenSchema.safeParse(body)
  if (!parsed.success) {
    return json({ error: 'Invalid verification token' }, 400)
  }

  const tokenHash = await sha256(parsed.data.token)
  const tokenRow = await consumeVerificationToken(env.DB, tokenHash, 'email_verify')
  if (!tokenRow || isExpiredSqlTimestamp(tokenRow.expires_at)) {
    return json({ error: 'Verification link is invalid or has expired.' }, 400)
  }

  const user = await findUserById(env.DB, tokenRow.user_id)
  if (!user) {
    return json({ error: 'Account not found' }, 404)
  }

  const grantAdminRole =
    user.role === 'admin' || verifyAdministratorEmail(user.email, true, env.ADMIN_EMAIL)

  await markUserEmailVerified(env.DB, user.id, grantAdminRole)

  return json({ verified: true })
}
