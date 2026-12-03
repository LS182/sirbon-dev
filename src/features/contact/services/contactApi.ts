import { apiRequest } from '../../../shared/api/client'
import type { EnquirySubmissionPayload, EnquirySubmissionResponse } from '../types/contact'

export function submitEnquiry(
  payload: EnquirySubmissionPayload,
): Promise<EnquirySubmissionResponse> {
  return apiRequest<EnquirySubmissionResponse>('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}
