const requiredForDeploy = [
  ['D1_DATABASE', 'Cloudflare D1 binding named DB (database: sirbon)'],
  ['ADMIN_EMAIL', 'Verified sole administrator email address (liamsirbon887@gmail.com)'],
  ['APP_ORIGIN', 'Canonical deployed origin (https://sirbon.dev)'],
]

const recommendedAuthAndEmail = [
  ['GOOGLE_CLIENT_ID', 'Google OAuth 2.0 / OIDC Web Client ID'],
  ['GOOGLE_CLIENT_SECRET', 'Google OAuth 2.0 / OIDC Web Client Secret'],
  ['RESEND_API_KEY', 'Resend transactional email API key for project briefs and account verification'],
  ['EMAIL_FROM', 'Verified sender address (e.g. Sirbon.dev <notifications@sirbon.dev>)'],
]

const optionalIntegrations = [
  ['GITHUB_APP_CLIENT_ID', 'GitHub OAuth / App client ID'],
  ['GITHUB_APP_CLIENT_SECRET', 'GitHub OAuth / App client secret'],
  ['ADMIN_GITHUB_ACCOUNT_ID', 'Immutable numeric GitHub account ID for GitHub OAuth admin fallback'],
  ['GITHUB_APP_PRIVATE_KEY', 'GitHub App RSA private key PEM for private repository sync'],
  ['GITHUB_APP_INSTALLATION_ID', 'GitHub App installation ID for private repository sync'],
  ['NOTIFICATION_WEBHOOK_URL', 'Webhook endpoint for secondary enquiry notifications'],
]

console.log('Required Cloudflare Workers / Pages configuration:')
let missing = 0
for (const [name, description] of requiredForDeploy) {
  if (!process.env[name]) {
    console.log(`  [missing] ${name}: ${description}`)
    missing++
  } else {
    console.log(`  [set]     ${name}`)
  }
}

console.log('\nAuthentication & transactional email secrets:')
for (const [name, description] of recommendedAuthAndEmail) {
  if (!process.env[name]) {
    console.log(`  [unset]   ${name}: ${description}`)
  } else {
    console.log(`  [set]     ${name}`)
  }
}

console.log('\nOptional GitHub & webhook integrations:')
for (const [name, description] of optionalIntegrations) {
  if (!process.env[name]) {
    console.log(`  [unset]   ${name}: ${description}`)
  } else {
    console.log(`  [set]     ${name}`)
  }
}

if (missing) process.exitCode = 1
