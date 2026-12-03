import type { EnquiryInput } from '../../../shared/schemas'
import { sha256 } from '../security/crypto'
import type { EnquiryRow } from './types'

export function generateEnquiryReferenceCode(): string {
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, '')
  const suffix = Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) =>
    b.toString(16).padStart(2, '0'),
  )
    .join('')
    .toUpperCase()
  return `SRB-${stamp}-${suffix}`
}

export async function computeEnquiryFingerprint(data: EnquiryInput): Promise<string> {
  const canonical = [
    data.email.trim().toLowerCase(),
    (data.projectTitle || '').trim().toLowerCase(),
    data.projectType,
    data.description.trim().toLowerCase(),
  ].join('|')
  return sha256(canonical)
}

export async function hasRecentDuplicateEnquiry(
  db: D1Database,
  fingerprint: string,
): Promise<boolean> {
  try {
    const match = await db
      .prepare(
        "SELECT id FROM enquiries WHERE submission_fingerprint = ? AND created_at > datetime('now', '-15 minutes') LIMIT 1",
      )
      .bind(fingerprint)
      .first<{ id: string }>()
    return Boolean(match?.id)
  } catch {
    return false
  }
}

export async function createEnquiry(
  db: D1Database,
  data: EnquiryInput,
  ipHashValue: string,
  options?: {
    referenceCode?: string
    fingerprint?: string
    userId?: string | null
  },
): Promise<{ id: string; referenceCode: string }> {
  const id = crypto.randomUUID()
  const referenceCode = options?.referenceCode || generateEnquiryReferenceCode()
  const descriptionWithPhone = data.phone
    ? `${data.description}\n\n[Contact Phone: ${data.phone}]`
    : data.description

  try {
    await db
      .prepare(`
        INSERT INTO enquiries (
          id, name, email, company, project_title, project_type, platform,
          deliverable_format, budget, timeline, description, additional_requirements,
          supporting_links, preferred_contact, reference_code, submission_fingerprint,
          email_delivery_status, user_id, ip_hash
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
      `)
      .bind(
        id,
        data.name,
        data.email.trim().toLowerCase(),
        data.company || null,
        data.projectTitle || null,
        data.projectType,
        data.platform || 'web',
        data.deliverableFormat || 'deployed-application',
        data.budget || null,
        data.timeline || 'flexible',
        descriptionWithPhone,
        data.additionalRequirements || null,
        data.supportingLinks || null,
        data.preferredContact,
        referenceCode,
        options?.fingerprint || null,
        options?.userId || null,
        ipHashValue,
      )
      .run()
  } catch {
    // Backwards-compatible fallback if running before migration 0003 is applied
    await db
      .prepare(`
        INSERT INTO enquiries (
          id, name, email, company, project_type, budget, description, preferred_contact, ip_hash
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(
        id,
        data.name,
        data.email.trim().toLowerCase(),
        data.company || null,
        data.projectType,
        data.budget || null,
        descriptionWithPhone,
        data.preferredContact,
        ipHashValue,
      )
      .run()
  }

  return { id, referenceCode }
}

export async function updateEnquiryEmailDelivery(
  db: D1Database,
  id: string,
  result: {
    status: 'sent' | 'not_configured' | 'failed'
    provider: string | null
    error?: string
  },
): Promise<void> {
  try {
    await db
      .prepare(`
        UPDATE enquiries SET
          email_delivery_status = ?,
          email_provider = ?,
          email_delivered_at = CASE WHEN ? = 'sent' THEN strftime('%Y-%m-%dT%H:%M:%SZ', 'now') ELSE NULL END,
          email_error = ?
        WHERE id = ?
      `)
      .bind(result.status, result.provider, result.status, result.error || null, id)
      .run()
  } catch {
    // Ignore if optional columns not yet migrated
  }
}

export async function findEnquiryById(db: D1Database, id: string): Promise<EnquiryRow | null> {
  return db.prepare('SELECT * FROM enquiries WHERE id = ?').bind(id).first<EnquiryRow>()
}

export async function listAdminEnquiries(db: D1Database) {
  const result = await db
    .prepare('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 200')
    .all<EnquiryRow>()
  return result.results || []
}

export async function updateEnquiryStatus(
  db: D1Database,
  id: string,
  status: 'new' | 'read' | 'archived',
): Promise<void> {
  await db.prepare('UPDATE enquiries SET status = ? WHERE id = ?').bind(status, id).run()
}
