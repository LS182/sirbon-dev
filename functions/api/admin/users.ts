import { adminUserStatusUpdateSchema } from '../../../shared/schemas'
import { requireSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import { recordAdminAuditLog } from '../../_lib/database/audit'
import { listAdminUsers, updateNonAdminUserStatus } from '../../_lib/database/users'
import { json, methodNotAllowed } from '../../_lib/http/response'

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request, env } = context
  if (request.method !== 'GET' && request.method !== 'HEAD' && request.method !== 'PATCH') {
    return methodNotAllowed(['GET', 'HEAD', 'PATCH'])
  }

  const auth = await requireSession(context)
  if (!auth.session) return auth.response!
  if (!env.DB) return json({ error: 'Database unavailable' }, 503)

  if (request.method === 'GET' || request.method === 'HEAD') {
    const users = await listAdminUsers(env.DB)
    return json({ users })
  }

  const body = await request.json().catch(() => null)
  const parsed = adminUserStatusUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return json({ error: 'Invalid user status update payload' }, 400)
  }

  const updated = await updateNonAdminUserStatus(
    env.DB,
    parsed.data.userId,
    parsed.data.status,
  )
  if (!updated) {
    return json(
      { error: 'Target account was not found or is a protected administrator account.' },
      400,
    )
  }

  await recordAdminAuditLog(env.DB, {
    actorEmail: auth.session.adminEmail || auth.session.githubLogin,
    action: `user.status.${parsed.data.status}`,
    targetType: 'user',
    targetId: parsed.data.userId,
  })

  return json({ updated: true })
}
