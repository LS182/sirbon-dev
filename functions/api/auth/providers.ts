import { CURRENT_POLICY_VERSION } from '../../../shared/schemas'
import { getConfigStatus, type Env } from '../../_lib/config/env'
import { json, methodNotAllowed } from '../../_lib/http/response'

export const onRequest: PagesFunction<Env> = async ({ request, env }) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return methodNotAllowed(['GET', 'HEAD'])
  }

  const status = getConfigStatus(env)
  return json({
    emailPasswordEnabled: true,
    googleOAuthEnabled: status.googleOAuthConfigured,
    githubAdminOAuthEnabled: status.oauthConfigured,
    emailDeliveryConfigured: status.emailDeliveryConfigured,
    currentPolicyVersion: CURRENT_POLICY_VERSION,
  })
}
