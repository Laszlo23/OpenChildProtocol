-- Unified case memos: short observations with mood scale & integrity hash
CREATE TABLE IF NOT EXISTS case_memos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  mood_score SMALLINT CHECK (mood_score IS NULL OR (mood_score >= -2 AND mood_score <= 2)),
  author_id UUID REFERENCES users(id),
  author_role TEXT NOT NULL,
  author_name TEXT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  content_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_case_memos_case ON case_memos(case_id);
CREATE INDEX IF NOT EXISTS idx_case_memos_occurred ON case_memos(case_id, occurred_at DESC);
