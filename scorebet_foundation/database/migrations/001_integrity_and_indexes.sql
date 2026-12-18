-- SCOREBET migration 001: basic operational integrity protections.
-- Apply once after schema.sql using a database owner account.

CREATE INDEX IF NOT EXISTS users_status_created_idx ON users(status, created_at DESC);
CREATE INDEX IF NOT EXISTS verifications_user_status_idx ON user_verifications(user_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS bets_user_created_idx ON bets(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS sports_events_start_status_idx ON sports_events(starts_at, status);
CREATE INDEX IF NOT EXISTS odds_quotes_selection_current_idx ON odds_quotes(selection_id, quoted_at DESC) WHERE status = 'CURRENT';

CREATE OR REPLACE FUNCTION scorebet_set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS users_set_updated_at ON users;
CREATE TRIGGER users_set_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION scorebet_set_updated_at();

-- Audit history is append-only. Use a dedicated migration/maintenance role to
-- manage schema; application roles should receive INSERT and SELECT only.
CREATE OR REPLACE FUNCTION scorebet_reject_audit_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only';
END;
$$;
DROP TRIGGER IF EXISTS audit_logs_no_update ON audit_logs;
DROP TRIGGER IF EXISTS audit_logs_no_delete ON audit_logs;
CREATE TRIGGER audit_logs_no_update BEFORE UPDATE ON audit_logs
FOR EACH ROW EXECUTE FUNCTION scorebet_reject_audit_mutation();
CREATE TRIGGER audit_logs_no_delete BEFORE DELETE ON audit_logs
FOR EACH ROW EXECUTE FUNCTION scorebet_reject_audit_mutation();

-- Do not enable real-money betting until a deferred ledger-balancing trigger,
-- least-privilege DB roles, KYC/age checks and jurisdiction controls are tested.
