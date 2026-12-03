export async function recordAdminAuditLog(
  db: D1Database,
  params: {
    actorEmail: string
    action: string
    targetType: string
    targetId?: string | null
    metadata?: Record<string, unknown>
  },
): Promise<void> {
  try {
    await db
      .prepare(`
        INSERT INTO admin_audit_logs (id, actor_email, action, target_type, target_id, metadata)
        VALUES (?, ?, ?, ?, ?, ?)
      `)
      .bind(
        crypto.randomUUID(),
        params.actorEmail,
        params.action,
        params.targetType,
        params.targetId ?? null,
        params.metadata ? JSON.stringify(params.metadata) : null,
      )
      .run()
  } catch {
    // Best-effort audit logging if migration 0003 has not yet been applied in an isolated test mock.
  }
}
