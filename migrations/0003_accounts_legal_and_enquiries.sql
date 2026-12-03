-- Additive migration 0003: User accounts, Google OIDC, policy consents,
-- POPIA privacy requests, admin audit logs, and structured project enquiries.
-- Preserves all tables and rows from 0001_initial.sql and 0002_portfolio_application.sql.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  email_verified INTEGER NOT NULL DEFAULT 0,
  password_hash TEXT,
  display_name TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'deletion_requested', 'disabled')),
  marketing_opt_in INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_login_at TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_idx ON users(email);

CREATE TABLE IF NOT EXISTS oauth_identities (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider TEXT NOT NULL CHECK (provider IN ('google', 'github')),
  provider_subject TEXT NOT NULL,
  provider_email TEXT,
  email_verified INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(provider, provider_subject)
);

CREATE INDEX IF NOT EXISTS oauth_identities_user_idx ON oauth_identities(user_id);

CREATE TABLE IF NOT EXISTS user_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_hash TEXT NOT NULL UNIQUE,
  csrf_hash TEXT NOT NULL,
  auth_provider TEXT NOT NULL DEFAULT 'password',
  ip_hash TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT NOT NULL,
  revoked_at TEXT
);

CREATE INDEX IF NOT EXISTS user_sessions_user_idx ON user_sessions(user_id, revoked_at);
CREATE INDEX IF NOT EXISTS user_sessions_expiry_idx ON user_sessions(expires_at);

CREATE TABLE IF NOT EXISTS auth_flow_states (
  state_hash TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  nonce_hash TEXT,
  redirect_path TEXT NOT NULL DEFAULT '/account',
  consent_version TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS auth_flow_states_expiry_idx ON auth_flow_states(expires_at);

CREATE TABLE IF NOT EXISTS verification_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  purpose TEXT NOT NULL CHECK (purpose IN ('email_verify', 'password_reset')),
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS verification_tokens_user_idx ON verification_tokens(user_id, purpose);

CREATE TABLE IF NOT EXISTS policy_consents (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  policy_type TEXT NOT NULL CHECK (policy_type IN ('terms_and_conditions', 'privacy_policy', 'cookie_policy')),
  policy_version TEXT NOT NULL,
  accepted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ip_hash TEXT,
  user_agent TEXT
);

CREATE INDEX IF NOT EXISTS policy_consents_user_idx ON policy_consents(user_id, accepted_at DESC);

CREATE TABLE IF NOT EXISTS privacy_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  request_type TEXT NOT NULL CHECK (request_type IN ('account_deletion', 'data_access', 'data_correction', 'privacy_enquiry')),
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'rejected')),
  admin_note TEXT,
  ip_hash TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT
);

CREATE INDEX IF NOT EXISTS privacy_requests_status_idx ON privacy_requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS privacy_requests_user_idx ON privacy_requests(user_id);

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id TEXT PRIMARY KEY,
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS admin_audit_logs_created_idx ON admin_audit_logs(created_at DESC);

-- Additive columns on enquiries for structured project briefs & email delivery tracking
ALTER TABLE enquiries ADD COLUMN project_title TEXT;
ALTER TABLE enquiries ADD COLUMN platform TEXT;
ALTER TABLE enquiries ADD COLUMN deliverable_format TEXT;
ALTER TABLE enquiries ADD COLUMN timeline TEXT;
ALTER TABLE enquiries ADD COLUMN supporting_links TEXT;
ALTER TABLE enquiries ADD COLUMN additional_requirements TEXT;
ALTER TABLE enquiries ADD COLUMN reference_code TEXT;
ALTER TABLE enquiries ADD COLUMN submission_fingerprint TEXT;
ALTER TABLE enquiries ADD COLUMN email_delivery_status TEXT NOT NULL DEFAULT 'not_configured';
ALTER TABLE enquiries ADD COLUMN email_provider TEXT;
ALTER TABLE enquiries ADD COLUMN email_delivered_at TEXT;
ALTER TABLE enquiries ADD COLUMN email_error TEXT;
ALTER TABLE enquiries ADD COLUMN user_id TEXT;

CREATE INDEX IF NOT EXISTS enquiries_fingerprint_idx ON enquiries(submission_fingerprint, created_at DESC);
