import type { UserRow, UserSessionWithUserRow } from './types'

export async function findUserByEmail(db: D1Database, email: string): Promise<UserRow | null> {
  return db
    .prepare('SELECT * FROM users WHERE email = ?')
    .bind(email.trim().toLowerCase())
    .first<UserRow>()
}

export async function findUserById(db: D1Database, id: string): Promise<UserRow | null> {
  return db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first<UserRow>()
}

export async function createPasswordUser(
  db: D1Database,
  params: {
    id: string
    email: string
    passwordHash: string
    displayName: string
  },
): Promise<UserRow> {
  const cleanEmail = params.email.trim().toLowerCase()
  await db
    .prepare(`
      INSERT INTO users (id, email, email_verified, password_hash, display_name, role, status)
      VALUES (?, ?, 0, ?, ?, 'user', 'active')
    `)
    .bind(params.id, cleanEmail, params.passwordHash, params.displayName.trim())
    .run()

  const created = await findUserById(db, params.id)
  if (!created) throw new Error('Unable to create user record')
  return created
}

export async function upsertGoogleVerifiedUser(
  db: D1Database,
  params: {
    googleSubject: string
    email: string
    displayName: string
    avatarUrl: string | null
    grantAdminRole: boolean
  },
): Promise<{ user: UserRow; isNewUser: boolean }> {
  const cleanEmail = params.email.trim().toLowerCase()

  // 1. Check existing linked Google identity by immutable subject
  const identity = await db
    .prepare(
      "SELECT user_id FROM oauth_identities WHERE provider = 'google' AND provider_subject = ?",
    )
    .bind(params.googleSubject)
    .first<{ user_id: string }>()

  if (identity) {
    const existingUser = await findUserById(db, identity.user_id)
    if (existingUser) {
      // Never downgrade an existing admin role; promote only if server verified ADMIN_EMAIL
      const nextRole: 'user' | 'admin' =
        existingUser.role === 'admin' || params.grantAdminRole ? 'admin' : 'user'

      await db
        .prepare(`
          UPDATE users SET
            email_verified = 1,
            avatar_url = COALESCE(?, avatar_url),
            role = ?,
            last_login_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now'),
            updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `)
        .bind(params.avatarUrl, nextRole, existingUser.id)
        .run()

      await db
        .prepare(`
          UPDATE oauth_identities SET
            provider_email = ?,
            email_verified = 1,
            updated_at = CURRENT_TIMESTAMP
          WHERE provider = 'google' AND provider_subject = ?
        `)
        .bind(cleanEmail, params.googleSubject)
        .run()

      const updated = await findUserById(db, existingUser.id)
      return { user: updated || existingUser, isNewUser: false }
    }
  }

  // 2. Check if an account with this verified email already exists
  const byEmail = await findUserByEmail(db, cleanEmail)
  if (byEmail) {
    // Pre-account takeover defense: if an unverified password registration squatted on this email,
    // clear its unverified password_hash before linking the verified email owner's Google account.
    const wasEmailVerified = byEmail.email_verified === 1 || byEmail.email_verified === true
    const safePasswordHash = wasEmailVerified ? byEmail.password_hash : null
    const nextRole: 'user' | 'admin' =
      byEmail.role === 'admin' || params.grantAdminRole ? 'admin' : 'user'

    await db
      .prepare(`
        UPDATE users SET
          email_verified = 1,
          password_hash = ?,
          avatar_url = COALESCE(?, avatar_url),
          role = ?,
          last_login_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now'),
          updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `)
      .bind(safePasswordHash, params.avatarUrl, nextRole, byEmail.id)
      .run()

    await db
      .prepare(`
        INSERT INTO oauth_identities (id, user_id, provider, provider_subject, provider_email, email_verified)
        VALUES (?, ?, 'google', ?, ?, 1)
        ON CONFLICT(provider, provider_subject) DO UPDATE SET
          provider_email = excluded.provider_email,
          email_verified = 1,
          updated_at = CURRENT_TIMESTAMP
      `)
      .bind(crypto.randomUUID(), byEmail.id, params.googleSubject, cleanEmail)
      .run()

    const updated = await findUserById(db, byEmail.id)
    return { user: updated || byEmail, isNewUser: false }
  }

  // 3. Create brand-new verified user + Google OIDC link
  const newUserId = crypto.randomUUID()
  const initialRole: 'user' | 'admin' = params.grantAdminRole ? 'admin' : 'user'

  await db
    .prepare(`
      INSERT INTO users (
        id, email, email_verified, password_hash, display_name, avatar_url, role, status, last_login_at
      ) VALUES (?, ?, 1, NULL, ?, ?, ?, 'active', strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
    `)
    .bind(newUserId, cleanEmail, params.displayName.trim() || cleanEmail.split('@')[0], params.avatarUrl, initialRole)
    .run()

  await db
    .prepare(`
      INSERT INTO oauth_identities (id, user_id, provider, provider_subject, provider_email, email_verified)
      VALUES (?, ?, 'google', ?, ?, 1)
    `)
    .bind(crypto.randomUUID(), newUserId, params.googleSubject, cleanEmail)
    .run()

  const created = await findUserById(db, newUserId)
  if (!created) throw new Error('Unable to create Google user')
  return { user: created, isNewUser: true }
}

export async function createUserSession(
  db: D1Database,
  params: {
    userId: string
    sessionHash: string
    csrfHash: string
    authProvider: string
    ipHash: string | null
    userAgent: string | null
  },
): Promise<string> {
  const sessionId = crypto.randomUUID()
  await db
    .prepare(`
      INSERT INTO user_sessions (
        id, user_id, session_hash, csrf_hash, auth_provider, ip_hash, user_agent, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '+12 hours'))
    `)
    .bind(
      sessionId,
      params.userId,
      params.sessionHash,
      params.csrfHash,
      params.authProvider,
      params.ipHash,
      params.userAgent ? params.userAgent.slice(0, 240) : null,
    )
    .run()

  await db
    .prepare(`
      UPDATE users SET last_login_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?
    `)
    .bind(params.userId)
    .run()

  await db
    .prepare(
      "DELETE FROM user_sessions WHERE expires_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now')",
    )
    .run()

  return sessionId
}

export async function findActiveUserSessionByHash(
  db: D1Database,
  sessionHash: string,
): Promise<UserSessionWithUserRow | null> {
  return db
    .prepare(`
      SELECT
        s.id AS session_id,
        s.session_hash,
        s.csrf_hash,
        s.auth_provider,
        s.user_agent,
        s.created_at,
        s.last_seen_at,
        s.expires_at,
        s.revoked_at,
        u.id AS user_id,
        u.email,
        u.email_verified,
        u.password_hash,
        u.display_name,
        u.avatar_url,
        u.role,
        u.status
      FROM user_sessions s
      INNER JOIN users u ON u.id = s.user_id
      WHERE s.session_hash = ? AND s.revoked_at IS NULL
    `)
    .bind(sessionHash)
    .first<UserSessionWithUserRow>()
}

export async function revokeUserSessionByHash(db: D1Database, sessionHash: string): Promise<void> {
  await db
    .prepare(
      "UPDATE user_sessions SET revoked_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE session_hash = ?",
    )
    .bind(sessionHash)
    .run()
}

export async function revokeUserSessionByIdForUser(
  db: D1Database,
  userId: string,
  sessionId: string,
): Promise<void> {
  await db
    .prepare(
      "UPDATE user_sessions SET revoked_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ? AND user_id = ?",
    )
    .bind(sessionId, userId)
    .run()
}

export async function revokeOtherUserSessions(
  db: D1Database,
  userId: string,
  keepSessionId: string,
): Promise<void> {
  await db
    .prepare(
      "UPDATE user_sessions SET revoked_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE user_id = ? AND id <> ? AND revoked_at IS NULL",
    )
    .bind(userId, keepSessionId)
    .run()
}

export async function revokeAllUserSessions(db: D1Database, userId: string): Promise<void> {
  await db
    .prepare(
      "UPDATE user_sessions SET revoked_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE user_id = ? AND revoked_at IS NULL",
    )
    .bind(userId)
    .run()
}

export async function listActiveUserSessions(db: D1Database, userId: string) {
  const res = await db
    .prepare(`
      SELECT id, auth_provider, user_agent, created_at, last_seen_at, expires_at
      FROM user_sessions
      WHERE user_id = ?
        AND revoked_at IS NULL
        AND expires_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
      ORDER BY created_at DESC
      LIMIT 20
    `)
    .bind(userId)
    .all<{
      id: string
      auth_provider: string
      user_agent: string | null
      created_at: string
      last_seen_at: string
      expires_at: string
    }>()
  return res.results || []
}

export async function saveAuthFlowState(
  db: D1Database,
  params: {
    stateHash: string
    provider: string
    nonceHash: string | null
    redirectPath: string
    consentVersion: string | null
  },
): Promise<void> {
  await db
    .prepare(`
      INSERT INTO auth_flow_states (state_hash, provider, nonce_hash, redirect_path, consent_version, expires_at)
      VALUES (?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '+10 minutes'))
    `)
    .bind(
      params.stateHash,
      params.provider,
      params.nonceHash,
      params.redirectPath,
      params.consentVersion,
    )
    .run()

  await db
    .prepare(
      "DELETE FROM auth_flow_states WHERE expires_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now')",
    )
    .run()
}

export async function consumeAuthFlowState(
  db: D1Database,
  stateHash: string,
  provider: string,
): Promise<{
  nonce_hash: string | null
  redirect_path: string
  consent_version: string | null
  expires_at: string
} | null> {
  const row = await db
    .prepare(
      'SELECT nonce_hash, redirect_path, consent_version, expires_at FROM auth_flow_states WHERE state_hash = ? AND provider = ?',
    )
    .bind(stateHash, provider)
    .first<{
      nonce_hash: string | null
      redirect_path: string
      consent_version: string | null
      expires_at: string
    }>()
  await db.prepare('DELETE FROM auth_flow_states WHERE state_hash = ?').bind(stateHash).run()
  return row
}

export async function createVerificationToken(
  db: D1Database,
  params: {
    userId: string
    tokenHash: string
    purpose: 'email_verify' | 'password_reset'
    expiryModifier: '+24 hours' | '+30 minutes'
  },
): Promise<void> {
  await db
    .prepare(
      'DELETE FROM verification_tokens WHERE user_id = ? AND purpose = ? AND consumed_at IS NULL',
    )
    .bind(params.userId, params.purpose)
    .run()

  await db
    .prepare(`
      INSERT INTO verification_tokens (id, user_id, token_hash, purpose, expires_at)
      VALUES (?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '${params.expiryModifier}'))
    `)
    .bind(crypto.randomUUID(), params.userId, params.tokenHash, params.purpose)
    .run()
}

export async function consumeVerificationToken(
  db: D1Database,
  tokenHash: string,
  purpose: 'email_verify' | 'password_reset',
): Promise<{ user_id: string; expires_at: string; consumed_at: string | null } | null> {
  const row = await db
    .prepare(
      'SELECT user_id, expires_at, consumed_at FROM verification_tokens WHERE token_hash = ? AND purpose = ?',
    )
    .bind(tokenHash, purpose)
    .first<{ user_id: string; expires_at: string; consumed_at: string | null }>()

  if (!row || row.consumed_at) return null

  await db
    .prepare(
      "UPDATE verification_tokens SET consumed_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE token_hash = ?",
    )
    .bind(tokenHash)
    .run()

  return row
}

export async function markUserEmailVerified(
  db: D1Database,
  userId: string,
  grantAdminRole: boolean,
): Promise<void> {
  if (grantAdminRole) {
    await db
      .prepare(
        "UPDATE users SET email_verified = 1, role = 'admin', updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      )
      .bind(userId)
      .run()
  } else {
    await db
      .prepare('UPDATE users SET email_verified = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .bind(userId)
      .run()
  }
}

export async function updateUserProfileDisplayName(
  db: D1Database,
  userId: string,
  displayName: string,
): Promise<void> {
  // Explicitly updates display_name ONLY; role and email_verified are never modified here.
  await db
    .prepare('UPDATE users SET display_name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(displayName.trim(), userId)
    .run()
}

export async function updateUserPasswordHash(
  db: D1Database,
  userId: string,
  newPasswordHash: string,
): Promise<void> {
  await db
    .prepare('UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .bind(newPasswordHash, userId)
    .run()
}

export async function listAdminUsers(db: D1Database) {
  const res = await db
    .prepare(`
      SELECT id, email, email_verified, display_name, role, status, created_at, last_login_at
      FROM users
      ORDER BY created_at DESC
      LIMIT 200
    `)
    .all<{
      id: string
      email: string
      email_verified: number | boolean
      display_name: string
      role: 'user' | 'admin'
      status: 'active' | 'deletion_requested' | 'disabled'
      created_at: string
      last_login_at: string | null
    }>()
  return res.results || []
}

export async function updateNonAdminUserStatus(
  db: D1Database,
  userId: string,
  status: 'active' | 'disabled',
): Promise<boolean> {
  const target = await findUserById(db, userId)
  if (!target || target.role === 'admin') return false
  await db
    .prepare('UPDATE users SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND role <> ?')
    .bind(status, userId, 'admin')
    .run()
  if (status === 'disabled') {
    await revokeAllUserSessions(db, userId)
  }
  return true
}
