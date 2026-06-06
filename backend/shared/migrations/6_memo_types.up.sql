-- Memo types: photo proof, official meetings, judicial concerns + witnesses
ALTER TABLE case_memos ADD COLUMN IF NOT EXISTS memo_type TEXT NOT NULL DEFAULT 'general';
ALTER TABLE case_memos ADD COLUMN IF NOT EXISTS witnesses TEXT[] DEFAULT '{}';
ALTER TABLE case_memos ADD COLUMN IF NOT EXISTS meta JSONB DEFAULT '{}';

CREATE INDEX IF NOT EXISTS idx_case_memos_type ON case_memos(case_id, memo_type);
