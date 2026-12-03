export interface Env {
  DB?: D1Database
  GITHUB_APP_CLIENT_ID?: string
  GITHUB_APP_CLIENT_SECRET?: string
  GITHUB_APP_PRIVATE_KEY?: string
  GITHUB_APP_INSTALLATION_ID?: string
  GITHUB_APP_ID?: string
  ADMIN_GITHUB_ACCOUNT_ID?: string
  ADMIN_EMAIL?: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  RESEND_API_KEY?: string
  EMAIL_FROM?: string
  SESSION_SECRET?: string
  APP_ORIGIN?: string
  NOTIFICATION_WEBHOOK_URL?: string
}

export const GITHUB_ORG = 'LS182'
export const DEFAULT_ADMIN_NOTIFICATION_EMAIL = 'liamsirbon887@gmail.com'

export function getConfigStatus(env: Env) {
  const d1Configured = Boolean(env.DB)
  const oauthConfigured = Boolean(env.GITHUB_APP_CLIENT_ID && env.GITHUB_APP_CLIENT_SECRET)
  const googleOAuthConfigured = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET)
  const adminEmailConfigured = Boolean(env.ADMIN_EMAIL?.trim())
  const adminAllowlistConfigured = Boolean(env.ADMIN_EMAIL?.trim() || env.ADMIN_GITHUB_ACCOUNT_ID?.trim())
  const appInstallationConfigured = Boolean(
    env.GITHUB_APP_PRIVATE_KEY &&
      env.GITHUB_APP_INSTALLATION_ID &&
      (env.GITHUB_APP_ID || env.GITHUB_APP_CLIENT_ID),
  )
  const emailDeliveryConfigured = Boolean(env.RESEND_API_KEY?.trim() && env.EMAIL_FROM?.trim())

  return {
    d1Configured,
    oauthConfigured,
    googleOAuthConfigured,
    adminEmailConfigured,
    adminAllowlistConfigured,
    appInstallationConfigured,
    emailDeliveryConfigured,
    notificationWebhookConfigured: Boolean(env.NOTIFICATION_WEBHOOK_URL),
    appOriginConfigured: Boolean(env.APP_ORIGIN),
  }
}
