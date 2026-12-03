export interface EnquirySubmissionPayload {
  name: string
  email: string
  company: string
  projectTitle: string
  projectType: string
  platform: string
  deliverableFormat: string
  budget: string
  timeline: string
  description: string
  additionalRequirements: string
  supportingLinks: string
  preferredContact: string
  phone: string
  website: string
}

export interface EnquirySubmissionResponse {
  received: boolean
  enquiryId?: string
  referenceCode?: string
  emailDelivered?: boolean
  emailDeliveryStatus?: 'sent' | 'not_configured' | 'failed'
  emailDeliveryNote?: string
}
