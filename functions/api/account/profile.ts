import { profileUpdateSchema } from '../../../shared/schemas'
import { requireUserSession } from '../../_lib/auth/session'
import type { Env } from '../../_lib/config/env'
import { updateUserProfileDisplayName } from '../../_lib/database/users'
import { isPayloadTooLarge } from '../../_lib/http/origin'
import { json, methodNotAllowed } from '../../_lib/http/response'

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'PATCH') {
    return methodNotAllowed(['PATCH'])
  }
  if (!context.env.DB) return json({ error: 'Database unavailable' }, 503)
  if (isPayloadTooLarge(context.request, 8192)) return json({ error: 'Payload too large' }, 413)

  const auth = await requireUserSession(context)
  if (!auth.session) return auth.response!

  const body = await context.request.json().catch(() => null)
  const parsed = profileUpdateSchema.safeParse(body)
  if (!parsed.success) {
    return json(
      { error: parsed.error.issues[0]?.message || 'Invalid profile update payload' },
      400,
    )
  }

  await updateUserProfileDisplayName(
    context.env.DB,
    auth.session.userId,
    parsed.data.displayName,
  )

  return json({ updated: true, displayName: parsed.data.displayName })
}
