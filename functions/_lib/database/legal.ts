import type { PolicyConsentRow, PrivacyRequestRow } from './types'
import { revokeAllUserSessions } from './users'

export async function recordPolicyConsents(
  db: D1Database,
  params: {
    userId: string
    policyTypes: Array<'terms_and_conditions' | 'privacy_policy' | 'cookie_policy'>
    policyVersion: string
    ipHash: string | null
    userAgent: string | null
  },
): Promise<void> {
  const statements = params.policyTypes.map((policyType) =>
    db
      .prepare(`
        INSERT INTO policy_consents (id, user_id, policy_type, policy_version, ip_hash, user_agent)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .bind(
        crypto.randomUUID(),
        params.userId,
        policyType,
        params.policyVersion,
        params.ipHash,
        params.userAgent ? params.userAgent.slice(0, 240) : null,
      ),
  )

  if (statements.length > 0) {
    await db.batch(statements)
  }
}

export async function listUserPolicyConsents(
  db: D1Database,
  userId: string,
): Promise<PolicyConsentRow[]> {
  const res = await db
    .prepare(`
      SELECT id, user_id, policy_type, policy_version, accepted_at
      FROM policy_consents
      WHERE user_id = ?
      ORDER BY accepted_at DESC
      LIMIT 50
    `)
    .bind(userId)
    .all<PolicyConsentRow>()
  return res.results || []
}

export async function createPrivacyRequest(
  db: D1Database,
  params: {
    userId: string | null
    name: string
    email: string
    requestType: 'account_deletion' | 'data_access' | 'data_correction' | 'privacy_enquiry'
    details: string
    ipHash: string | null
  },
): Promise<string> {
  const id = crypto.randomUUID()
  await db
    .prepare(`
      INSERT INTO privacy_requests (id, user_id, name, email, request_type, details, status, ip_hash)
      VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)
    `)
    .bind(
      id,
      params.userId,
      params.name.trim(),
      params.email.trim().toLowerCase(),
      params.requestType,
      params.details.trim(),
      params.ipHash,
    )
    .run()
  return id
}

export async function listUserPrivacyRequests(
  db: D1Database,
  userId: string,
): Promise<PrivacyRequestRow[]> {
  const res = await db
    .prepare(`
      SELECT id, user_id, name, email, request_type, details, status, admin_note, created_at, updated_at, resolved_at
      FROM privacy_requests
      WHERE user_id = ?
      ORDER BY created_at DESC
      LIMIT 30
    `)
    .bind(userId)
    .all<PrivacyRequestRow>()
  return res.results || []
}

export async function executeUserAccountDeletion(
  db: D1Database,
  params: {
    userId: string
    name: string
    email: string
    reason: string
    immediateDelete: boolean
    ipHash: string | null
  },
): Promise<{ requestId: string; deletedImmediately: boolean }> {
  const requestId = await createPrivacyRequest(db, {
    userId: params.immediateDelete ? null : params.userId,
    name: params.name,
    email: params.email,
    requestType: 'account_deletion',
    details: params.reason,
    ipHash: params.ipHash,
  })

  if (params.immediateDelete) {
    await revokeAllUserSessions(db, params.userId)
    await db.prepare("DELETE FROM users WHERE id = ? AND role <> 'admin'").bind(params.userId).run()
    await db
      .prepare(
        "UPDATE privacy_requests SET status = 'completed', admin_note = 'Self-service account deletion completed.', resolved_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?",
      )
      .bind(requestId)
      .run()
    return { requestId, deletedImmediately: true }
  }

  await db
    .prepare("UPDATE users SET status = 'deletion_requested', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND role <> 'admin'")
    .bind(params.userId)
    .run()

  return { requestId, deletedImmediately: false }
}

export async function listAdminPrivacyRequests(db: D1Database): Promise<PrivacyRequestRow[]> {
  const res = await db
    .prepare(`
      SELECT id, user_id, name, email, request_type, details, status, admin_note, created_at, updated_at, resolved_at
      FROM privacy_requests
      ORDER BY created_at DESC
      LIMIT 200
    `)
    .all<PrivacyRequestRow>()
  return res.results || []
}

export async function updateAdminPrivacyRequest(
  db: D1Database,
  params: {
    id: string
    status: 'pending' | 'in_progress' | 'completed' | 'rejected'
    adminNote: string
  },
): Promise<void> {
  const existing = await db
    .prepare('SELECT user_id, request_type FROM privacy_requests WHERE id = ?')
    .bind(params.id)
    .first<{ user_id: string | null; request_type: string }>()

  const resolvedClause =
    params.status === 'completed' || params.status === 'rejected'
      ? "strftime('%Y-%m-%dT%H:%M:%SZ', 'now')"
      : 'NULL'

  await db
    .prepare(`
      UPDATE privacy_requests SET
        status = ?,
        admin_note = ?,
        updated_at = CURRENT_TIMESTAMP,
        resolved_at = ${resolvedClause}
      WHERE id = ?
    `)
    .bind(params.status, params.adminNote || null, params.id)
    .run()

  if (
    params.status === 'completed' &&
    existing?.request_type === 'account_deletion' &&
    existing.user_id
  ) {
    await revokeAllUserSessions(db, existing.user_id)
    await db.prepare('UPDATE privacy_requests SET user_id = NULL WHERE id = ?').bind(params.id).run()
    await db
      .prepare("DELETE FROM users WHERE id = ? AND role <> 'admin'")
      .bind(existing.user_id)
      .run()
  }
}
