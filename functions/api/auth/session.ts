import { requireUserSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import { json, methodNotAllowed } from '../../_lib/http/response'

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    return methodNotAllowed(['GET', 'HEAD'])
  }

  const auth = await requireUserSession(context)
  if (!auth.session) {
    return json({ authenticated: false, user: null, csrfToken: '' })
  }

  const { csrfToken, ...user } = auth.session
  return json({
    authenticated: true,
    user,
    csrfToken,
  })
}
