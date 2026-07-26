-- =============================================================================
-- Migration 001: Create audit_log table
-- =============================================================================
-- Records administration actions (user update/delete, config update, etc.)
-- for security auditing and change tracking.
-- =============================================================================

CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  action VARCHAR(64) NOT NULL,
  target VARCHAR(128),
  detail JSONB,
  created_at TIMESTAMP DEFAULT now()
);

-- Index for fast lookups by user
CREATE INDEX idx_audit_log_user_id ON audit_log (user_id);

-- Index for time-range queries
CREATE INDEX idx_audit_log_created_at ON audit_log (created_at);
