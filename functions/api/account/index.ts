import { requireUserSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import { listUserPolicyConsents, listUserPrivacyRequests } from '../../_lib/database/legal'
import { listActiveUserSessions } from '../../_lib/database/users'
import { json, methodNotAllowed } from '../../_lib/http/response'

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    return methodNotAllowed(['GET', 'HEAD'])
  }
  if (!context.env.DB) return json({ error: 'Database unavailable' }, 503)

  const auth = await requireUserSession(context)
  if (!auth.session) return auth.response!

  const [sessions, consents, privacyRequests] = await Promise.all([
    listActiveUserSessions(context.env.DB, auth.session.userId),
    listUserPolicyConsents(context.env.DB, auth.session.userId),
    listUserPrivacyRequests(context.env.DB, auth.session.userId),
  ])

  const { csrfToken, ...user } = auth.session
  return json({
    user,
    csrfToken,
    sessions: sessions.map((s) => ({
      ...s,
      isCurrent: s.id === auth.session!.sessionId,
    })),
    consents,
    privacyRequests,
  })
}
