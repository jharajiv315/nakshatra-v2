-- Proposed MVP Database Schema (PostgreSQL 16+ with pgvector)
-- Separate from static Next.js demo; blueprint for production persistence.

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS vector;

-- Minimal user table (DPDP data minimization: no unnecessary PII).
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    external_auth_id TEXT UNIQUE NOT NULL,
    preferred_language TEXT NOT NULL DEFAULT 'en',
    is_adult_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- DPDP Act consent ledger (explicit purpose-bound consent & withdrawal).
CREATE TABLE IF NOT EXISTS dpdp_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose TEXT NOT NULL, -- e.g. 'chart_storage', 'qa_history_consistency', 'analytics'
    granted BOOLEAN NOT NULL,
    policy_version TEXT NOT NULL,
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    withdrawn_at TIMESTAMPTZ NULL
);
CREATE INDEX IF NOT EXISTS idx_dpdp_consents_user ON dpdp_consents (user_id, purpose);

-- DPDP Act right-to-erasure / deletion requests & completion proof.
CREATE TABLE IF NOT EXISTS dpdp_deletion_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    reason TEXT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'in_progress', 'completed', 'rejected')),
    requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ NULL
);

-- Computed natal/compatibility charts stored as immutable JSONB snapshots
-- together with the exact pinned EphemerisConfig used to compute them.
CREATE TABLE IF NOT EXISTS charts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    birth_utc TIMESTAMPTZ NOT NULL,
    iana_timezone TEXT NOT NULL,
    birth_time_known BOOLEAN NOT NULL DEFAULT TRUE,
    is_partial BOOLEAN NOT NULL DEFAULT FALSE,
    ephemeris_config JSONB NOT NULL,
    chart_payload JSONB NOT NULL,
    chart_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_charts_user_created ON charts (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_charts_payload_gin ON charts USING GIN (chart_payload);

-- Classical rule store with pgvector embedding and mandatory astrologer gate.
-- CRITICAL GATE: Queries for user Q&A MUST filter WHERE astrologer_approved = TRUE.
CREATE TABLE IF NOT EXISTS approved_rules (
    id TEXT PRIMARY KEY,
    area TEXT NOT NULL CHECK (area IN ('marriage', 'career', 'money')),
    book TEXT NOT NULL,
    edition TEXT NOT NULL,
    verse TEXT NOT NULL,
    if_condition TEXT NOT NULL,
    then_effect TEXT NOT NULL,
    result_category TEXT NOT NULL CHECK (result_category IN ('Good', 'Neutral', 'Difficult', 'Mixed')),
    use_in_app TEXT NOT NULL CHECK (use_in_app IN ('Yes', 'Careful')),
    evidence_grade TEXT NOT NULL CHECK (evidence_grade IN ('Sanskrit read', 'Secondary', 'Lead only', 'Disputed')),
    exception_note TEXT NULL,
    disagreement_note TEXT NULL,
    astrologer_approved BOOLEAN NOT NULL DEFAULT FALSE,
    approved_by TEXT NULL,
    approved_at TIMESTAMPTZ NULL,
    embedding VECTOR(1536) NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_approved_metadata CHECK (
        (astrologer_approved = FALSE) OR (approved_by IS NOT NULL AND approved_at IS NOT NULL)
    )
);
CREATE INDEX IF NOT EXISTS idx_approved_rules_gate ON approved_rules (astrologer_approved, area);
CREATE INDEX IF NOT EXISTS idx_approved_rules_embedding
    ON approved_rules USING hnsw (embedding vector_cosine_ops);

-- Saved Q&A history used for cross-turn consistency checks on the same chart.
CREATE TABLE IF NOT EXISTS qa_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    chart_id UUID NOT NULL REFERENCES charts(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    answer_text TEXT NOT NULL,
    cited_rule_ids TEXT[] NOT NULL DEFAULT '{}',
    confidence_label TEXT NOT NULL,
    consistency_status TEXT NOT NULL CHECK (consistency_status IN ('consistent', 'flagged_conflict', 'first_turn')),
    verifier_passed BOOLEAN NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_qa_history_chart ON qa_history (chart_id, created_at DESC);

-- Transparent price-first & user spending-cap guard (INR paise).
CREATE TABLE IF NOT EXISTS spending_caps (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    monthly_cap_paise INTEGER NOT NULL CHECK (monthly_cap_paise >= 0),
    current_month_spend_paise INTEGER NOT NULL DEFAULT 0 CHECK (current_month_spend_paise >= 0),
    period_yyyymm TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Append-only compliance & AI verification audit log.
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id TEXT NOT NULL,
    user_id UUID NULL REFERENCES users(id) ON DELETE SET NULL,
    chart_id UUID NULL REFERENCES charts(id) ON DELETE SET NULL,
    action_type TEXT NOT NULL,
    rule_ids_used TEXT[] NOT NULL DEFAULT '{}',
    model_vendor TEXT NULL,
    model_tier TEXT NULL,
    verifier_passed BOOLEAN NULL,
    guardrail_action TEXT NULL,
    charge_paise INTEGER NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_request ON audit_logs (request_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs (created_at DESC);
