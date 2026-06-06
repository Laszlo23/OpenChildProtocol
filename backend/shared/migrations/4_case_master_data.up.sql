-- Stammdaten für Gerichtsschreiben (pro Fall, privat)

ALTER TABLE cases ADD COLUMN IF NOT EXISTS child_full_name TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS child_birth_date DATE;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS guardian_full_name TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS guardian_address TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS guardian_postal_code TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS guardian_city TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS guardian_phone TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS case_number TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS court_name TEXT;
ALTER TABLE cases ADD COLUMN IF NOT EXISTS court_address TEXT;
