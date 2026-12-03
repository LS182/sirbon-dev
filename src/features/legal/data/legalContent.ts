import { CURRENT_POLICY_VERSION } from '../../../../shared/schemas'

export type LegalDocSlug =
  | 'privacy'
  | 'terms'
  | 'cookies'
  | 'data-deletion'
  | 'acceptable-use'
  | 'privacy-enquiries'

export interface LegalSectionItem {
  heading: string
  paragraphs: string[]
  bullets?: string[]
  reviewNote?: string
}

export interface LegalDocumentDefinition {
  slug: LegalDocSlug
  navLabel: string
  eyebrow: string
  title: string
  intro: string
  effectiveDate: string
  version: string
  sections: LegalSectionItem[]
}

export const LEGAL_DOCUMENTS: Record<LegalDocSlug, LegalDocumentDefinition> = {
  privacy: {
    slug: 'privacy',
    navLabel: 'Privacy Policy',
    eyebrow: 'PRIVACY & POPIA COMPLIANCE',
    title: 'Privacy Policy',
    intro:
      'This Privacy Policy explains how personal information is collected, used, stored, and protected on sirbon.dev in accordance with the Protection of Personal Information Act 4 of 2013 (POPIA) of South Africa.',
    effectiveDate: '3 December 2026',
    version: CURRENT_POLICY_VERSION,
    sections: [
      {
        heading: '1. Responsible Party and Contact Details',
        paragraphs: [
          'This website (https://sirbon.dev) is operated by Liam Victor Sirbon in Cape Town, Western Cape, South Africa ("Responsible Party" under POPIA).',
          'For privacy questions, access requests, corrections, or deletion requests, you can submit a request on the Contact and Privacy Enquiries page or email liamsirbon887@gmail.com.',
        ],
        reviewNote:
          'Legal review note: Confirm whether formal Information Officer registration with the South African Information Regulator portal applies once commercial client onboarding begins, and whether a physical or postal service address should be published under ECTA Section 43.',
      },
      {
        heading: '2. Personal Information Collected',
        paragraphs: [
          'We collect only the personal information reasonably needed to operate user accounts, respond to project enquiries, moderate collaborator reviews, and protect the application against abuse:',
        ],
        bullets: [
          'Account registration (email and password): display name, email address, PBKDF2-SHA256 password hash, account creation and sign-in timestamps, and policy consent records.',
          'Google Sign-In (OpenID Connect): when you choose to sign in with Google, we receive your Google subject identifier (sub), verified email address, display name, and profile image URL if provided by Google.',
          'Active session security: SHA-256 hashed session identifier, SHA-256 hashed CSRF token, browser user-agent string, SHA-256 hashed client IP address, and session expiry timestamps.',
          'Project enquiries: your name, email address, optional company and phone number, project brief specifications, supporting links, and preferred contact method.',
          'Collaborator reviews: your name, rating (1 to 5), written review, optional project reference, and moderation status.',
          'Abuse and rate-limit records: one-way SHA-256 hashes of client IP addresses with short-lived timestamps to enforce per-hour submission limits (5 public form submissions per hour).',
        ],
      },
      {
        heading: '3. Why and How Information Is Processed',
        paragraphs: [
          'Personal information is processed on the following lawful grounds under Section 11 of POPIA:',
        ],
        bullets: [
          'To create, authenticate, and secure your sirbon.dev user account at your request.',
          'To evaluate and respond to software project briefs, employment enquiries, or collaboration messages you submit.',
          'To review and display approved collaborator feedback once moderated.',
          'To record affirmative acceptance of website Terms and Privacy notices.',
          'To protect authentication endpoints and public forms against spam, brute-force attacks, and cross-site request forgery.',
        ],
      },
      {
        heading: '4. Third-Party Infrastructure Providers (Operators)',
        paragraphs: [
          'We do not sell personal information or share it with advertising networks. However, operating this web application requires trusted infrastructure providers ("Operators" under POPIA) who process data on our behalf:',
        ],
        bullets: [
          'Cloudflare, Inc.: hosts the Cloudflare Workers runtime, static assets, TLS termination, and Cloudflare D1 SQLite database storing application records.',
          'Google LLC: processes OpenID Connect authentication requests when you voluntarily select "Continue with Google", and serves web font stylesheets.',
          'Resend, Inc.: processes transactional emails for project enquiry notifications, email address verification links, and password reset emails when configured.',
          'GitHub, Inc.: provides public repository metadata synchronized to the portfolio and optional administrator OAuth sign-in.',
        ],
        reviewNote:
          'Legal review note: Because Cloudflare, Google, Resend, and GitHub operate cloud infrastructure outside South Africa, cross-border transfer provisions under Section 72 of POPIA apply. Confirm standard operator terms with a South African legal adviser where required.',
      },
      {
        heading: '5. Data Retention',
        paragraphs: [
          'We retain personal information only for as long as necessary for the purpose for which it was collected:',
        ],
        bullets: [
          'Authentication sessions expire automatically after 12 hours or immediately when you sign out or revoke a session.',
          'OAuth state tokens expire after 10 minutes; password reset tokens expire after 30 minutes; email verification tokens expire after 24 hours.',
          'User accounts remain active until you delete your account from Account Settings or submit a deletion request.',
          'Project enquiries and moderated reviews are retained until resolved, archived, or removed upon a valid deletion request.',
        ],
      },
      {
        heading: '6. Cookies and Local Storage',
        paragraphs: [
          'Sirbon.dev uses strictly necessary HTTP-only session and CSRF security cookies to keep authenticated sessions secure. We do not use third-party advertising or behavioural tracking cookies. Full technical details are set out in our Cookie Policy.',
        ],
      },
      {
        heading: '7. Your Rights Under POPIA',
        paragraphs: [
          'Under Sections 23 to 25 of POPIA, you have the right to:',
        ],
        bullets: [
          'Request confirmation of whether we hold personal information about you and request access to that information.',
          'Update your display name directly in Account Settings or request correction of inaccurate personal information.',
          'Delete your visitor account directly from Account Settings or request deletion of enquiry or review records.',
          'Object to processing where applicable under POPIA or withdraw consent prospectively.',
          'Lodge a complaint with the Information Regulator (South Africa) at inforeg@justice.gov.za or https://inforegulator.org.za if you believe your privacy rights have not been respected.',
        ],
      },
    ],
  },
  terms: {
    slug: 'terms',
    navLabel: 'Terms and Conditions',
    eyebrow: 'TERMS OF USE',
    title: 'Terms and Conditions',
    intro:
      'These Terms and Conditions govern access to and use of https://sirbon.dev, operated by Liam Victor Sirbon from Cape Town, South Africa.',
    effectiveDate: '3 December 2026',
    version: CURRENT_POLICY_VERSION,
    sections: [
      {
        heading: '1. Scope and Acceptance',
        paragraphs: [
          'By browsing sirbon.dev, submitting an enquiry or review, or registering a user account, you agree to use the website in accordance with these Terms and applicable South African law, including the Electronic Communications and Transactions Act 25 of 2002 (ECTA).',
          'Submitting a project enquiry through this website does not by itself create a binding software development contract or client engagement. Any paid development work requires a separate written scope and agreement.',
        ],
      },
      {
        heading: '2. User Accounts and Security Responsibilities',
        paragraphs: [
          'Visitors may register an ordinary user account using email and password or Google Sign-In. When using an account, you agree to provide accurate contact information, keep your credentials confidential, and sign out or revoke sessions if you suspect unauthorized access.',
          'Ordinary accounts do not carry administrative privileges. Attempting to access administrative routes, forge authentication claims, or bypass session controls is strictly prohibited.',
        ],
      },
      {
        heading: '3. Acceptable Conduct',
        paragraphs: [
          'You agree not to submit unlawful, defamatory, fraudulent, or malicious content through the contact or review forms, and not to interfere with the Cloudflare Workers API, database, or rate-limiting mechanisms. Detailed technical rules are set out in our Acceptable Use Policy.',
        ],
      },
      {
        heading: '4. Intellectual Property and Open-Source Code',
        paragraphs: [
          'Unless stated otherwise in an individual GitHub repository license, the portfolio design, original case-study text, custom diagrams, and compilation of sirbon.dev are the intellectual property of Liam Victor Sirbon under the South African Copyright Act 98 of 1978.',
          'Public repositories linked on GitHub remain subject to the specific license (if any) included in each respective repository. Where no open-source license file is present in a public repository, standard copyright reservations apply.',
        ],
      },
      {
        heading: '5. Third-Party Links and External Services',
        paragraphs: [
          'This portfolio links to external platforms such as GitHub, Google authentication endpoints, and live project demonstrations. External websites operate under their own terms and privacy practices, and we are not responsible for third-party availability or changes.',
        ],
      },
      {
        heading: '6. Website Availability and Proportionate Liability',
        paragraphs: [
          'Sirbon.dev is provided as a personal software engineering portfolio and communication platform. While reasonable care is taken to maintain accurate content and secure infrastructure, uninterrupted availability cannot be guaranteed and no system can promise absolute immunity from security incidents.',
          'To the extent permitted by applicable South African law (and without excluding any non-waivable statutory rights under the Consumer Protection Act 68 of 2008 or POPIA where applicable), Liam Victor Sirbon is not liable for indirect or consequential losses arising from temporary downtime or reliance on general portfolio descriptions.',
        ],
        reviewNote:
          'Legal review note: Have a South African legal practitioner review liability wording if paid SaaS features or direct e-commerce transactions are later introduced under ECTA Chapter VII and the Consumer Protection Act.',
      },
      {
        heading: '7. Updates and Governing Law',
        paragraphs: [
          'We may update these Terms when new website features are introduced, updating the version date shown on this page. Material changes affecting registered accounts will prompt renewed policy confirmation.',
          'These Terms are governed by the laws of the Republic of South Africa, subject to any mandatory statutory protections that apply to you.',
        ],
      },
    ],
  },
  cookies: {
    slug: 'cookies',
    navLabel: 'Cookie Policy',
    eyebrow: 'COOKIES & STORAGE',
    title: 'Cookie Policy',
    intro:
      'This Cookie Policy documents every cookie and browser storage key actually used by sirbon.dev.',
    effectiveDate: '3 December 2026',
    version: CURRENT_POLICY_VERSION,
    sections: [
      {
        heading: '1. No Advertising or Analytics Trackers',
        paragraphs: [
          'Sirbon.dev does not load Google Analytics, Meta Pixel, third-party ad networks, cross-site tracking pixels, or behavioural profiling scripts.',
        ],
      },
      {
        heading: '2. Essential Authentication and Security Cookies',
        paragraphs: [
          'Cookies are set only when you initiate sign-in or maintain an authenticated account or administrator session:',
        ],
        bullets: [
          '__Host-sirbon_session (or sirbon_session on local HTTP development): Strictly necessary HTTP-only session cookie storing a random token whose SHA-256 hash maps to your active session. Expires after 12 hours or on sign-out.',
          'sirbon_csrf: Strictly necessary SameSite=Strict cookie paired with the X-CSRF-Token request header to block cross-site request forgery on account and admin mutations. Expires after 12 hours or on sign-out.',
          '__Host-sirbon_oauth (or sirbon_oauth on local HTTP development): Short-lived HTTP-only cookie used during Google or GitHub OAuth redirects to validate state and prevent login CSRF. Expires after 10 minutes or immediately upon callback.',
        ],
      },
      {
        heading: '3. Functional Browser Storage',
        paragraphs: [
          'When you dismiss the cookie transparency notice, your browser stores a single local preference key (sirbon_cookie_notice_v1) in localStorage so the banner does not reappear on every page view. You can reset this preference below at any time.',
        ],
      },
    ],
  },
  'data-deletion': {
    slug: 'data-deletion',
    navLabel: 'Account & Data Deletion',
    eyebrow: 'DATA SUBJECT CONTROLS',
    title: 'Account and Data Deletion Policy',
    intro:
      'How to delete your sirbon.dev user account or request removal of personal information submitted through project enquiries or reviews.',
    effectiveDate: '3 December 2026',
    version: CURRENT_POLICY_VERSION,
    sections: [
      {
        heading: '1. Self-Service Account Deletion',
        paragraphs: [
          'If you registered an account with email/password or Google Sign-In, you can delete it directly without waiting for manual support:',
        ],
        bullets: [
          'Sign in and open Account Settings (/account).',
          'Select "Delete account", confirm your account email address, and keep "Delete my account and active sessions immediately" checked.',
          'Your user record, linked OAuth identity rows, verification tokens, and active session records are deleted immediately via database cascade, and your session cookies are cleared.',
        ],
      },
      {
        heading: '2. Deleting Enquiries, Reviews, or Unverified Records',
        paragraphs: [
          'If you submitted a project enquiry or collaborator review without an account, or cannot sign in to your account, use the request form below (or on the Contact and Privacy Enquiries page) selecting "Account deletion" or "Data correction".',
          'Identity verification may be requested via the email address associated with the record before permanent deletion is completed so third parties cannot maliciously erase someone else’s submissions.',
        ],
      },
      {
        heading: '3. Residual Security Logs',
        paragraphs: [
          'Minimal anonymised or one-way SHA-256 rate-limit hashes contain no readable email or name and expire automatically. Deletion request audit references retain only minimal completion metadata needed to demonstrate POPIA compliance.',
        ],
      },
    ],
  },
  'acceptable-use': {
    slug: 'acceptable-use',
    navLabel: 'Acceptable Use Policy',
    eyebrow: 'PLATFORM INTEGRITY',
    title: 'Acceptable Use Policy',
    intro:
      'Rules protecting the availability, security, and authenticity of sirbon.dev for all visitors.',
    effectiveDate: '3 December 2026',
    version: CURRENT_POLICY_VERSION,
    sections: [
      {
        heading: '1. Prohibited Technical Activities',
        paragraphs: [
          'When interacting with sirbon.dev and its /api/* endpoints, you may not:',
        ],
        bullets: [
          'Attempt brute-force login attacks, credential stuffing, or automated account creation.',
          'Tamper with OAuth state parameters, nonce claims, CSRF headers, or session cookies.',
          'Probe, scan, or attempt unauthorized access to /api/admin/* endpoints or underlying Cloudflare infrastructure.',
          'Flood public endpoints (/api/enquiries, /api/reviews, /api/privacy-requests) beyond documented rate limits.',
        ],
      },
      {
        heading: '2. Authentic Submissions',
        paragraphs: [
          'Collaborator reviews must reflect genuine coursework, team, or project collaboration with Liam Victor Sirbon. Impersonating another person, submitting fabricated testimonials, or sending unsolicited commercial spam via the project enquiry form is prohibited.',
        ],
      },
      {
        heading: '3. Enforcement',
        paragraphs: [
          'Accounts or IP hashes engaging in abusive behaviour may be rate-limited, rejected by moderation, or disabled to protect service availability.',
        ],
      },
    ],
  },
  'privacy-enquiries': {
    slug: 'privacy-enquiries',
    navLabel: 'Privacy Enquiries',
    eyebrow: 'POPIA REQUEST CHANNEL',
    title: 'Contact and Privacy Enquiries',
    intro:
      'Submit a POPIA data access, correction, deletion, or general privacy question directly to the Responsible Party.',
    effectiveDate: '3 December 2026',
    version: CURRENT_POLICY_VERSION,
    sections: [
      {
        heading: '1. Direct Privacy Contact',
        paragraphs: [
          'Responsible Party: Liam Victor Sirbon',
          'Location: Cape Town, Western Cape, South Africa',
          'Direct Email: liamsirbon887@gmail.com',
          'You may also submit a structured POPIA request using the form below. Requests are logged in the privacy request register for timely review and response.',
        ],
      },
    ],
  },
}

export const LEGAL_NAV_LIST: Array<{ slug: LegalDocSlug; label: string }> = [
  { slug: 'privacy', label: 'Privacy Policy' },
  { slug: 'terms', label: 'Terms and Conditions' },
  { slug: 'cookies', label: 'Cookie Policy' },
  { slug: 'data-deletion', label: 'Account & Data Deletion' },
  { slug: 'acceptable-use', label: 'Acceptable Use Policy' },
  { slug: 'privacy-enquiries', label: 'Privacy Enquiries' },
]
