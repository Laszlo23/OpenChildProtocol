-- Trusted supporters: lawyers, family, friends with case access

CREATE TABLE IF NOT EXISTS case_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL,
  invited_by UUID REFERENCES users(id),
  invite_token TEXT UNIQUE NOT NULL,
  personal_message TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  accepted_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_case_invites_token ON case_invites(invite_token);
CREATE INDEX IF NOT EXISTS idx_case_invites_case ON case_invites(case_id);
CREATE INDEX IF NOT EXISTS idx_case_invites_email ON case_invites(email);
