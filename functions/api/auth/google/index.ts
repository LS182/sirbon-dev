import { initiateGoogleOAuth } from '../../../_lib/auth/googleOidc'
import type { Env } from '../../../_lib/config/env'
import { methodNotAllowed } from '../../../_lib/http/response'

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'GET') {
    return methodNotAllowed(['GET'])
  }
  return initiateGoogleOAuth(request, env)
}
