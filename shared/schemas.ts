import { z } from 'zod'

export const CURRENT_POLICY_VERSION = '2026-12-03'

export const projectSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1).max(120),
  summary: z.string().max(500),
  description: z.string().max(5000).optional(),
  repositoryUrl: z.string().url().optional(),
  demoUrl: z.string().url().optional(),
  technologies: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  updatedAt: z.string().datetime().optional(),
})

export const projectInputSchema = projectSchema.omit({
  id: true,
  updatedAt: true,
})

export const postSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(1).max(200),
  excerpt: z.string().max(500),
  content: z.string().max(20000),
  published: z.boolean().default(false),
  publishedAt: z.string().datetime().optional(),
})

export type Project = z.infer<typeof projectSchema>
export type ProjectInput = z.infer<typeof projectInputSchema>
export type Post = z.infer<typeof postSchema>

export const projectCategoryValues = [
  'web-app',
  'android-app',
  'api',
  'database-system',
  'automation',
  'consulting',
  'other',
] as const

export const platformValues = [
  'web',
  'android',
  'cross-platform',
  'backend-api',
  'database',
  'not-sure',
] as const

export const deliverableValues = [
  'deployed-application',
  'source-repository',
  'rest-api-service',
  'database-schema',
  'technical-consultation',
  'employment-opportunity',
  'other',
] as const

export const timelineValues = [
  'immediate',
  '1-to-4-weeks',
  '1-to-3-months',
  '3-plus-months',
  'flexible',
] as const

export const budgetValues = [
  'under-5k',
  '5k-10k',
  '10k-25k',
  '25k-plus',
  'not-sure',
] as const

export const enquiryInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254),
  company: z.string().trim().max(160).optional().default(''),
  projectTitle: z.string().trim().max(160).optional().default(''),
  projectType: z.enum(projectCategoryValues),
  platform: z.enum(platformValues).optional().default('web'),
  deliverableFormat: z.enum(deliverableValues).optional().default('deployed-application'),
  budget: z.enum(budgetValues).optional(),
  timeline: z.enum(timelineValues).optional().default('flexible'),
  description: z.string().trim().min(20).max(5000),
  additionalRequirements: z.string().trim().max(2500).optional().default(''),
  supportingLinks: z.string().trim().max(1000).optional().default(''),
  preferredContact: z.enum(['email', 'phone']),
  phone: z.string().trim().max(40).optional().default(''),
  website: z.string().trim().max(200).optional().default(''),
})

export const reviewInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  rating: z.number().int().min(1).max(5),
  review: z.string().trim().min(10).max(2000),
  projectReference: z.string().trim().max(160).optional().default(''),
  website: z.string().trim().max(200).optional().default(''),
})

export type EnquiryInput = z.infer<typeof enquiryInputSchema>
export type ReviewInput = z.infer<typeof reviewInputSchema>

export const projectUpdateSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  summary: z.string().trim().max(500).optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  publicSummary: z.string().trim().max(500).nullable().optional(),
  publicDescription: z.string().trim().max(5000).nullable().optional(),
  publicName: z.string().trim().max(120).nullable().optional().transform((val) => val || null),
  demoUrl: z.union([z.string().url(), z.literal('')]).nullable().optional().transform((val) => val || null),
  technologies: z.array(z.string().trim().min(1).max(80)).max(30).optional(),
  featured: z.boolean(),
  published: z.boolean(),
  excluded: z.boolean(),
  sortOrder: z.number().int().min(-1000).max(100000),
})

export type ProjectUpdate = z.infer<typeof projectUpdateSchema>

export const enquiryStatusUpdateSchema = z.object({
  id: z.string().trim().min(1).max(120),
  status: z.enum(['new', 'read', 'archived']),
})

export const reviewModerationSchema = z.object({
  id: z.string().trim().min(1).max(120),
  status: z.enum(['approved', 'rejected', 'removed']),
})

export type EnquiryStatusUpdate = z.infer<typeof enquiryStatusUpdateSchema>
export type ReviewModerationUpdate = z.infer<typeof reviewModerationSchema>

/* Authentication, Account Management & POPIA Legal Schemas */

export const passwordValueSchema = z
  .string()
  .min(10, 'Password must be at least 10 characters.')
  .max(128, 'Password must be 128 characters or fewer.')
  .refine((val) => /[a-zA-Z]/.test(val) && /\d/.test(val), {
    message: 'Password must contain at least one letter and one number.',
  })

export const registerInputSchema = z.object({
  email: z.email().max(254).transform((val) => val.trim().toLowerCase()),
  password: passwordValueSchema,
  displayName: z.string().trim().min(2).max(100),
  acceptTerms: z.literal(true, {
    error: 'You must accept the Terms and Conditions to create an account.',
  }),
  acceptPrivacy: z.literal(true, {
    error: 'You must acknowledge the Privacy Policy to create an account.',
  }),
  policyVersion: z.string().trim().min(1).max(40).default(CURRENT_POLICY_VERSION),
  website: z.string().trim().max(200).optional().default(''),
})

export const loginInputSchema = z.object({
  email: z.email().max(254).transform((val) => val.trim().toLowerCase()),
  password: z.string().min(1).max(128),
  website: z.string().trim().max(200).optional().default(''),
})

export const verifyEmailTokenSchema = z.object({
  token: z.string().trim().min(32).max(200),
})

export const forgotPasswordInputSchema = z.object({
  email: z.email().max(254).transform((val) => val.trim().toLowerCase()),
  website: z.string().trim().max(200).optional().default(''),
})

export const resetPasswordInputSchema = z.object({
  token: z.string().trim().min(32).max(200),
  newPassword: passwordValueSchema,
})

// Strict schema: ordinary users may ONLY update displayName. Any attempt to pass `role` or `emailVerified` fails validation.
export const profileUpdateSchema = z
  .object({
    displayName: z.string().trim().min(2).max(100),
  })
  .strict()

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().max(128).optional().default(''),
    newPassword: passwordValueSchema,
  })
  .strict()

export const revokeSessionSchema = z
  .object({
    sessionId: z.string().trim().min(1).max(120).optional(),
    revokeAllOthers: z.boolean().optional().default(false),
  })
  .strict()

export const recordConsentSchema = z
  .object({
    policyTypes: z
      .array(z.enum(['terms_and_conditions', 'privacy_policy', 'cookie_policy']))
      .min(1)
      .max(3),
    policyVersion: z.string().trim().min(1).max(40).default(CURRENT_POLICY_VERSION),
  })
  .strict()

export const accountDeleteRequestSchema = z
  .object({
    reason: z.string().trim().max(1000).optional().default('User requested account deletion from account settings.'),
    immediateDelete: z.boolean().optional().default(false),
    confirmEmail: z.email().max(254).transform((val) => val.trim().toLowerCase()),
  })
  .strict()

export const privacyRequestInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254).transform((val) => val.trim().toLowerCase()),
  requestType: z.enum(['account_deletion', 'data_access', 'data_correction', 'privacy_enquiry']),
  details: z.string().trim().min(10).max(3000),
  website: z.string().trim().max(200).optional().default(''),
})

export const privacyRequestModerationSchema = z
  .object({
    id: z.string().trim().min(1).max(120),
    status: z.enum(['pending', 'in_progress', 'completed', 'rejected']),
    adminNote: z.string().trim().max(1000).optional().default(''),
  })
  .strict()

export const adminUserStatusUpdateSchema = z
  .object({
    userId: z.string().trim().min(1).max(120),
    status: z.enum(['active', 'disabled']),
  })
  .strict()

export type RegisterInput = z.infer<typeof registerInputSchema>
export type LoginInput = z.infer<typeof loginInputSchema>
export type PrivacyRequestInput = z.infer<typeof privacyRequestInputSchema>
