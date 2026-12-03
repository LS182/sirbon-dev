import { buildProjectBriefPdf } from '../../../../../shared/projectBriefPdf'
import { requireSession } from '../../../../_lib/auth/session'
import type { Env } from '../../../../_lib/config/env'
import { findEnquiryById } from '../../../../_lib/database/enquiries'
import { json, methodNotAllowed, securityHeaders } from '../../../../_lib/http/response'

export const onRequest: PagesFunction<Env> = async (context) => {
  if (context.request.method !== 'GET' && context.request.method !== 'HEAD') {
    return methodNotAllowed(['GET', 'HEAD'])
  }
  const auth = await requireSession(context)
  if (!auth.session) return auth.response!
  if (!context.env.DB) return json({ error: 'Database unavailable' }, 503)

  const id = String(context.params.id || '').trim()
  if (!id) return json({ error: 'Not found' }, 404)

  const enquiry = await findEnquiryById(context.env.DB, id)
  if (!enquiry) return json({ error: 'Enquiry not found' }, 404)

  const referenceCode = enquiry.reference_code || enquiry.id.slice(0, 8).toUpperCase()
  const pdfBytes = buildProjectBriefPdf({
    referenceCode,
    submittedAt: enquiry.created_at,
    name: enquiry.name,
    email: enquiry.email,
    company: enquiry.company || undefined,
    preferredContact: enquiry.preferred_contact,
    projectTitle: enquiry.project_title || undefined,
    projectType: enquiry.project_type,
    platform: enquiry.platform || undefined,
    deliverableFormat: enquiry.deliverable_format || undefined,
    budget: enquiry.budget || undefined,
    timeline: enquiry.timeline || undefined,
    description: enquiry.description,
    additionalRequirements: enquiry.additional_requirements || undefined,
    supportingLinks: enquiry.supporting_links || undefined,
  })

  const safeFilename = `project-brief-${referenceCode.replace(/[^a-zA-Z0-9_-]/g, '')}.pdf`
  const bodyBuffer = new Uint8Array(pdfBytes.byteLength)
  bodyBuffer.set(pdfBytes)

  return new Response(bodyBuffer, {
    status: 200,
    headers: {
      ...securityHeaders,
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${safeFilename}"`,
      'Cache-Control': 'no-store',
    },
  })
}
