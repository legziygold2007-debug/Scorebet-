-- SCOREBET initial PostgreSQL model. Review and migrate through versioned migrations.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE jurisdictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  regulator_name TEXT,
  status TEXT NOT NULL CHECK (status IN ('PLANNING','REVIEW_REQUIRED','APPROVED','SUSPENDED')),
  legal_reviewed_at TIMESTAMPTZ,
  approved_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING_VERIFICATION','ACTIVE','SUSPENDED','CLOSED')),
  date_of_birth DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  verification_type TEXT NOT NULL CHECK (verification_type IN ('PHONE_OTP','EMAIL_OTP','AGE_IDENTITY','ADDRESS','KYC')),
  provider_reference TEXT,
  status TEXT NOT NULL CHECK (status IN ('PENDING','PASSED','FAILED','EXPIRED')),
  checked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE user_jurisdiction_status (
  user_id UUID NOT NULL REFERENCES users(id),
  jurisdiction_id UUID NOT NULL REFERENCES jurisdictions(id),
  access_status TEXT NOT NULL CHECK (access_status IN ('BLOCKED','REVIEW','ALLOWED')),
  reason_code TEXT,
  reviewed_at TIMESTAMPTZ,
  PRIMARY KEY (user_id, jurisdiction_id)
);

CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id),
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  status TEXT NOT NULL CHECK (status IN ('OPEN','FROZEN','CLOSED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Append-only double-entry ledger. A transaction must balance to zero across entries.
CREATE TABLE ledger_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference TEXT NOT NULL UNIQUE,
  transaction_type TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING','POSTED','REVERSED','REJECTED')),
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  posted_at TIMESTAMPTZ
);

CREATE TABLE ledger_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES ledger_transactions(id),
  wallet_id UUID REFERENCES wallets(id),
  account_code TEXT NOT NULL,
  direction TEXT NOT NULL CHECK (direction IN ('DEBIT','CREDIT')),
  amount_minor BIGINT NOT NULL CHECK (amount_minor > 0),
  currency CHAR(3) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ledger_entries_wallet_idx ON ledger_entries(wallet_id, created_at);

CREATE TABLE sports_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  sport TEXT NOT NULL,
  competition TEXT,
  home_name TEXT NOT NULL,
  away_name TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL,
  UNIQUE(provider, provider_event_id)
);

CREATE TABLE markets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES sports_events(id),
  market_key TEXT NOT NULL,
  market_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('OPEN','SUSPENDED','CLOSED','SETTLED'))
);

CREATE TABLE selections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id UUID NOT NULL REFERENCES markets(id),
  selection_key TEXT NOT NULL,
  selection_name TEXT NOT NULL
);

CREATE TABLE odds_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  selection_id UUID NOT NULL REFERENCES selections(id),
  decimal_odds NUMERIC(12,4) NOT NULL CHECK (decimal_odds > 1),
  source_reference TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('CURRENT','SUPERSEDED','SUSPENDED')),
  quoted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE bets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  jurisdiction_id UUID NOT NULL REFERENCES jurisdictions(id),
  bet_reference TEXT NOT NULL UNIQUE,
  bet_type TEXT NOT NULL CHECK (bet_type IN ('SINGLE','MULTIPLE')),
  stake_minor BIGINT NOT NULL CHECK (stake_minor > 0),
  currency CHAR(3) NOT NULL DEFAULT 'NGN',
  combined_odds NUMERIC(14,4) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('PENDING','ACCEPTED','REJECTED','WON','LOST','VOID','CASHED_OUT')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE bet_legs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bet_id UUID NOT NULL REFERENCES bets(id),
  selection_id UUID NOT NULL REFERENCES selections(id),
  odds_quote_id UUID NOT NULL REFERENCES odds_quotes(id),
  accepted_odds NUMERIC(12,4) NOT NULL,
  result TEXT CHECK (result IN ('PENDING','WON','LOST','VOID'))
);

CREATE TABLE responsible_gambling_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  limit_type TEXT NOT NULL CHECK (limit_type IN ('DEPOSIT','STAKE','LOSS','SESSION_TIME')),
  amount_minor BIGINT,
  period TEXT NOT NULL CHECK (period IN ('DAILY','WEEKLY','MONTHLY')),
  effective_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE self_exclusions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_hash TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX audit_logs_target_idx ON audit_logs(target_type, target_id, created_at);

-- Production controls still required:
-- * enforce ledger balance in a transaction/deferred constraint trigger
-- * prohibit UPDATE/DELETE on posted ledger entries and audit logs
-- * row-level security and least-privilege DB roles
-- * migration ownership and encrypted backups
-- * jurisdiction access must fail closed unless compliance has approved it
