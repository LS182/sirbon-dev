import type { EnquiryInput } from '../../../shared/schemas'
import { DEFAULT_ADMIN_NOTIFICATION_EMAIL, type Env } from '../config/env'

export interface EmailDeliveryResult {
  delivered: boolean
  status: 'sent' | 'not_configured' | 'failed'
  provider: 'resend' | null
  messageId?: string
  error?: string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

async function sendViaResend(
  env: Env,
  params: {
    to: string
    replyTo?: string
    subject: string
    html: string
    text: string
  },
): Promise<EmailDeliveryResult> {
  const apiKey = env.RESEND_API_KEY?.trim()
  const from = env.EMAIL_FROM?.trim()

  if (!apiKey || !from) {
    return {
      delivered: false,
      status: 'not_configured',
      provider: null,
      error: 'Transactional email provider (RESEND_API_KEY / EMAIL_FROM) is not configured.',
    }
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [params.to],
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    })

    if (!response.ok) {
      const errorBody = (await response.json().catch(() => ({}))) as { message?: string }
      return {
        delivered: false,
        status: 'failed',
        provider: 'resend',
        error: errorBody.message || `Email provider returned HTTP ${response.status}`,
      }
    }

    const result = (await response.json().catch(() => ({}))) as { id?: string }
    return {
      delivered: true,
      status: 'sent',
      provider: 'resend',
      messageId: result.id,
    }
  } catch (issue) {
    return {
      delivered: false,
      status: 'failed',
      provider: 'resend',
      error: issue instanceof Error ? issue.message : 'Network error sending email',
    }
  }
}

export async function sendProjectBriefEmail(
  env: Env,
  params: {
    enquiryId: string
    referenceCode: string
    appOrigin: string
    data: EnquiryInput
  },
): Promise<EmailDeliveryResult> {
  const recipient = env.ADMIN_EMAIL?.trim().toLowerCase() || DEFAULT_ADMIN_NOTIFICATION_EMAIL
  const { data, enquiryId, referenceCode, appOrigin } = params
  const dashboardUrl = `${appOrigin}/admin/dashboard?section=enquiries&enquiry=${encodeURIComponent(enquiryId)}`
  const pdfUrl = `${appOrigin}/api/admin/enquiries/${encodeURIComponent(enquiryId)}/pdf`
  const titleLabel = data.projectTitle?.trim() || `${data.projectType} enquiry`

  const rows: Array<[string, string]> = [
    ['Reference', referenceCode],
    ['Client Name', data.name],
    ['Client Email', data.email],
    ['Organisation', data.company || 'Not specified'],
    ['Phone', data.phone || 'Not specified'],
    ['Preferred Contact', data.preferredContact],
    ['Project Title', titleLabel],
    ['Category', data.projectType],
    ['Target Platform', data.platform || 'web'],
    ['Deliverable Format', data.deliverableFormat || 'deployed-application'],
    ['Budget Range', data.budget || 'not-sure'],
    ['Expected Timeline', data.timeline || 'flexible'],
  ]

  const tableHtml = rows
    .map(
      ([label, val]) =>
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #222b25;color:#8fa396;font-weight:600;width:180px;">${escapeHtml(label)}</td><td style="padding:8px 12px;border-bottom:1px solid #222b25;color:#edf1ec;">${escapeHtml(val)}</td></tr>`,
    )
    .join('')

  const html = `
    <div style="background:#0B0E0C;color:#EDF1EC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:28px;line-height:1.6;">
      <div style="max-width:640px;margin:0 auto;background:#111613;border:1px solid #2b3a2e;border-top:3px solid #4E794E;border-radius:8px;padding:24px;">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#7F926A;font-weight:700;">SIRBON.DEV PROJECT ENQUIRY</p>
        <h1 style="margin:0 0 18px;font-size:22px;color:#EDF1EC;">${escapeHtml(titleLabel)}</h1>
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;font-size:14px;">${tableHtml}</table>
        <h2 style="font-size:15px;color:#7F926A;margin:18px 0 8px;">Project Description</h2>
        <div style="background:#070908;border:1px solid #222b25;border-radius:6px;padding:14px;white-space:pre-wrap;font-size:14px;color:#EDF1EC;">${escapeHtml(data.description)}</div>
        ${
          data.additionalRequirements?.trim()
            ? `<h2 style="font-size:15px;color:#7F926A;margin:18px 0 8px;">Additional Requirements</h2><div style="background:#070908;border:1px solid #222b25;border-radius:6px;padding:14px;white-space:pre-wrap;font-size:14px;color:#EDF1EC;">${escapeHtml(data.additionalRequirements)}</div>`
            : ''
        }
        ${
          data.supportingLinks?.trim()
            ? `<h2 style="font-size:15px;color:#7F926A;margin:18px 0 8px;">Supporting Links</h2><div style="background:#070908;border:1px solid #222b25;border-radius:6px;padding:14px;white-space:pre-wrap;font-size:14px;color:#EDF1EC;">${escapeHtml(data.supportingLinks)}</div>`
            : ''
        }
        <div style="margin-top:24px;">
          <a href="${escapeHtml(dashboardUrl)}" style="display:inline-block;background:#4E794E;color:#F4F7F2;text-decoration:none;padding:10px 18px;border-radius:5px;font-weight:600;font-size:14px;margin-right:10px;">Open in Admin Dashboard</a>
          <a href="${escapeHtml(pdfUrl)}" style="display:inline-block;background:#161D19;color:#EDF1EC;border:1px solid #6A9286;text-decoration:none;padding:10px 18px;border-radius:5px;font-weight:600;font-size:14px;">Download PDF Brief</a>
        </div>
      </div>
    </div>
  `

  const text = [
    `SIRBON.DEV PROJECT ENQUIRY (${referenceCode})`,
    ...rows.map(([k, v]) => `${k}: ${v}`),
    '',
    'Project Description:',
    data.description,
    data.additionalRequirements?.trim() ? `\nAdditional Requirements:\n${data.additionalRequirements}` : '',
    data.supportingLinks?.trim() ? `\nSupporting Links:\n${data.supportingLinks}` : '',
    '',
    `Open in Admin Dashboard: ${dashboardUrl}`,
    `Download PDF Brief: ${pdfUrl}`,
  ]
    .filter(Boolean)
    .join('\n')

  return sendViaResend(env, {
    to: recipient,
    replyTo: data.email,
    subject: `[sirbon.dev] Project Brief ${referenceCode}: ${titleLabel}`,
    html,
    text,
  })
}

export async function sendVerificationEmail(
  env: Env,
  params: { toEmail: string; displayName: string; verifyUrl: string },
): Promise<EmailDeliveryResult> {
  const html = `
    <div style="background:#0B0E0C;color:#EDF1EC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:28px;line-height:1.6;">
      <div style="max-width:560px;margin:0 auto;background:#111613;border:1px solid #2b3a2e;border-top:3px solid #4E794E;border-radius:8px;padding:24px;">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#7F926A;font-weight:700;">SIRBON.DEV ACCOUNT VERIFICATION</p>
        <h1 style="margin:0 0 14px;font-size:20px;color:#EDF1EC;">Confirm your email address</h1>
        <p style="margin:0 0 18px;font-size:14px;color:#d6ded4;">Hello ${escapeHtml(params.displayName)}, please confirm your email address for your sirbon.dev account. This verification link expires in 24 hours.</p>
        <a href="${escapeHtml(params.verifyUrl)}" style="display:inline-block;background:#4E794E;color:#F4F7F2;text-decoration:none;padding:10px 18px;border-radius:5px;font-weight:600;font-size:14px;">Verify Email Address</a>
        <p style="margin:18px 0 0;font-size:12px;color:#8fa396;">If you did not create an account on sirbon.dev, you can safely ignore this email.</p>
      </div>
    </div>
  `
  const text = `Hello ${params.displayName},\n\nConfirm your email address for sirbon.dev (expires in 24 hours):\n${params.verifyUrl}\n\nIf you did not create an account, ignore this email.`

  return sendViaResend(env, {
    to: params.toEmail,
    subject: 'Verify your sirbon.dev email address',
    html,
    text,
  })
}

export async function sendPasswordResetEmail(
  env: Env,
  params: { toEmail: string; resetUrl: string },
): Promise<EmailDeliveryResult> {
  const html = `
    <div style="background:#0B0E0C;color:#EDF1EC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:28px;line-height:1.6;">
      <div style="max-width:560px;margin:0 auto;background:#111613;border:1px solid #2b3a2e;border-top:3px solid #4E794E;border-radius:8px;padding:24px;">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#7F926A;font-weight:700;">SIRBON.DEV ACCOUNT RECOVERY</p>
        <h1 style="margin:0 0 14px;font-size:20px;color:#EDF1EC;">Reset your password</h1>
        <p style="margin:0 0 18px;font-size:14px;color:#d6ded4;">A password reset was requested for your sirbon.dev account. Use the link below within 30 minutes to choose a new password.</p>
        <a href="${escapeHtml(params.resetUrl)}" style="display:inline-block;background:#4E794E;color:#F4F7F2;text-decoration:none;padding:10px 18px;border-radius:5px;font-weight:600;font-size:14px;">Reset Password</a>
        <p style="margin:18px 0 0;font-size:12px;color:#8fa396;">If you did not request a password reset, no changes have been made to your account.</p>
      </div>
    </div>
  `
  const text = `Reset your sirbon.dev password (expires in 30 minutes):\n${params.resetUrl}\n\nIf you did not request this, ignore this email.`

  return sendViaResend(env, {
    to: params.toEmail,
    subject: 'Reset your sirbon.dev password',
    html,
    text,
  })
}

export async function sendPrivacyRequestAlertEmail(
  env: Env,
  params: {
    requestId: string
    name: string
    email: string
    requestType: string
    details: string
    appOrigin: string
  },
): Promise<EmailDeliveryResult> {
  const recipient = env.ADMIN_EMAIL?.trim().toLowerCase() || DEFAULT_ADMIN_NOTIFICATION_EMAIL
  const dashboardUrl = `${params.appOrigin}/admin/dashboard?section=privacy`
  const html = `
    <div style="background:#0B0E0C;color:#EDF1EC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:24px;">
      <div style="max-width:600px;margin:0 auto;background:#111613;border:1px solid #2b3a2e;border-top:3px solid #6A9286;border-radius:8px;padding:22px;">
        <p style="margin:0 0 6px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#6A9286;font-weight:700;">POPIA &amp; PRIVACY REQUEST</p>
        <h1 style="margin:0 0 12px;font-size:19px;">${escapeHtml(params.requestType)} from ${escapeHtml(params.name)}</h1>
        <p style="font-size:14px;color:#d6ded4;">Email: ${escapeHtml(params.email)}<br/>Request ID: ${escapeHtml(params.requestId)}</p>
        <div style="background:#070908;border:1px solid #222b25;border-radius:6px;padding:12px;white-space:pre-wrap;font-size:14px;">${escapeHtml(params.details)}</div>
        <p style="margin-top:16px;"><a href="${escapeHtml(dashboardUrl)}" style="color:#7F926A;font-weight:600;">Review in Admin Dashboard</a></p>
      </div>
    </div>
  `
  const text = `POPIA / Privacy Request (${params.requestType})\nFrom: ${params.name} <${params.email}>\nID: ${params.requestId}\n\n${params.details}\n\nReview: ${dashboardUrl}`

  return sendViaResend(env, {
    to: recipient,
    replyTo: params.email,
    subject: `[sirbon.dev] Privacy Request (${params.requestType})`,
    html,
    text,
  })
}
