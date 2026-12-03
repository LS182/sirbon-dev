import { privacyRequestModerationSchema } from '../../../shared/schemas'
import { requireSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import { recordAdminAuditLog } from '../../_lib/database/audit'
import { listAdminPrivacyRequests, updateAdminPrivacyRequest } from '../../_lib/database/legal'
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
    const requests = await listAdminPrivacyRequests(env.DB)
    return json({ requests })
  }

  const body = await request.json().catch(() => null)
  const parsed = privacyRequestModerationSchema.safeParse(body)
  if (!parsed.success) {
    return json({ error: 'Invalid privacy request update payload' }, 400)
  }

  await updateAdminPrivacyRequest(env.DB, {
    id: parsed.data.id,
    status: parsed.data.status,
    adminNote: parsed.data.adminNote,
  })

  await recordAdminAuditLog(env.DB, {
    actorEmail: auth.session.adminEmail || auth.session.githubLogin,
    action: `privacy_request.${parsed.data.status}`,
    targetType: 'privacy_request',
    targetId: parsed.data.id,
  })

  return json({ updated: true })
}
