-- Transparency & case analysis extension

CREATE TABLE IF NOT EXISTS procedure_facts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bundesland TEXT NOT NULL,
  duration_months INT,
  contact_break BOOLEAN NOT NULL DEFAULT false,
  child_heard BOOLEAN NOT NULL DEFAULT false,
  expert_report BOOLEAN NOT NULL DEFAULT false,
  decision_changed BOOLEAN NOT NULL DEFAULT false,
  appeal_successful BOOLEAN NOT NULL DEFAULT false,
  days_to_first_hearing INT,
  days_to_first_contact INT,
  source TEXT NOT NULL DEFAULT 'seed',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS procedure_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  bundesland TEXT NOT NULL,
  child_heard BOOLEAN NOT NULL DEFAULT false,
  both_parents_heard BOOLEAN NOT NULL DEFAULT false,
  expert_report BOOLEAN NOT NULL DEFAULT false,
  both_sides_docs BOOLEAN NOT NULL DEFAULT false,
  documented_violence BOOLEAN NOT NULL DEFAULT false,
  contact_break_months INT NOT NULL DEFAULT 0,
  decision_changed BOOLEAN NOT NULL DEFAULT false,
  open_deadlines BOOLEAN NOT NULL DEFAULT false,
  legal_representation BOOLEAN NOT NULL DEFAULT false,
  transparency_score INT NOT NULL,
  score_breakdown JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public_case_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  bundesland TEXT NOT NULL,
  topic TEXT NOT NULL,
  duration_months INT,
  outcome TEXT,
  child_heard BOOLEAN NOT NULL DEFAULT false,
  decision_changed BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'pending',
  facts JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public_case_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  case_profile_id UUID REFERENCES public_case_profiles(id) ON DELETE CASCADE,
  occurred_at TIMESTAMPTZ NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS published_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  private_document_id UUID REFERENCES documents(id),
  case_profile_id UUID REFERENCES public_case_profiles(id),
  title TEXT NOT NULL,
  redacted_cid TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  anchor_status TEXT NOT NULL DEFAULT 'pending',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS redaction_manifests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id),
  published_document_id UUID REFERENCES published_documents(id),
  pii_types JSONB NOT NULL DEFAULT '[]',
  match_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS anonymous_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bundesland TEXT NOT NULL,
  problem_type TEXT NOT NULL,
  duration_months INT,
  child_heard BOOLEAN,
  contact_break BOOLEAN,
  expert_report BOOLEAN,
  decision_corrected BOOLEAN,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_procedure_facts_bundesland ON procedure_facts(bundesland);
CREATE INDEX IF NOT EXISTS idx_public_cases_bundesland ON public_case_profiles(bundesland);
CREATE INDEX IF NOT EXISTS idx_public_cases_topic ON public_case_profiles(topic);
CREATE INDEX IF NOT EXISTS idx_public_cases_status ON public_case_profiles(status);
CREATE INDEX IF NOT EXISTS idx_anonymous_reports_bundesland ON anonymous_reports(bundesland);
