# Cloudflare D1 Database Schema Reference

- **D1 Binding**: `DB`
- **Database Name**: `sirbon`
- **Migrations**:
  1. `0001_initial.sql`: Base `projects` and `posts` tables (applied remotely, unmodified).
  2. `0002_portfolio_application.sql`: Repository metadata on `projects`, plus `repository_sync_history`, `enquiries`, `reviews`, `administrators`, `auth_sessions`, `oauth_states`, `site_settings`, and `submission_limits` (applied remotely, unmodified).
  3. `0003_accounts_legal_and_enquiries.sql`: Additive tables `users`, `oauth_identities`, `user_sessions`, `auth_flow_states`, `verification_tokens`, `policy_consents`, `privacy_requests`, `admin_audit_logs`, and structured project brief + email delivery columns on `enquiries` (ready to apply with `wrangler d1 migrations apply sirbon` after review).

## Tables & Ownership

| Table | Backend Query Module | Purpose |
| :--- | :--- | :--- |
| `projects` | `functions/_lib/database/projects.ts` | Synced GitHub repositories and curated portfolio entries with fail-closed private repo redaction. |
| `repository_sync_history` | `functions/_lib/database/syncHistory.ts` | Audit trail of GitHub synchronization runs. |
| `enquiries` | `functions/_lib/database/enquiries.ts` | Structured software project briefs, duplicate-submission fingerprints, and email delivery status. |
| `reviews` | `functions/_lib/database/reviews.ts` | Public feedback submissions with moderation workflow (`pending`, `approved`, `rejected`, `removed`). |
| `users` | `functions/_lib/database/users.ts` | Registered visitor accounts and the single verified administrator account (`role` enforced server-side). |
| `oauth_identities` | `functions/_lib/database/users.ts` | Linked Google OIDC (and extensible OAuth) provider subjects. |
| `user_sessions` | `functions/_lib/database/users.ts` | SHA-256 hashed user sessions with CSRF hashes, user-agent context, expiry, and revocation. |
| `auth_flow_states` | `functions/_lib/database/users.ts` | Single-use SHA-256 hashed OIDC state and nonce records with validated redirect paths. |
| `verification_tokens` | `functions/_lib/database/users.ts` | Expiring single-use tokens for email verification and password reset. |
| `policy_consents` | `functions/_lib/database/legal.ts` | Append-only audit records of Terms, Privacy Policy, and Cookie Policy acceptance. |
| `privacy_requests` | `functions/_lib/database/legal.ts` | POPIA access, correction, privacy enquiry, and account deletion requests. |
| `admin_audit_logs` | `functions/_lib/database/audit.ts` | Server-side log of administrative mutations. |
| `administrators` | `functions/_lib/database/auth.ts` | Legacy GitHub OAuth administrator records. |
| `auth_sessions` | `functions/_lib/database/auth.ts` | Legacy GitHub OAuth administrator sessions. |
| `oauth_states` | `functions/_lib/database/auth.ts` | Single-use GitHub OAuth state hashes. |
| `submission_limits` | `functions/_lib/database/rateLimit.ts` | Per-IP hashed rate-limiting window across public endpoints. |
| `site_settings` | `functions/_lib/database/settings.ts` | Key-value site configuration managed from the admin dashboard. |
| `posts` | Reserved (`0001_initial.sql`) | Present in the initial schema for future writing support. |
