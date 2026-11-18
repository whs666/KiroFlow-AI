/*
# Create kiro_sessions table (single-tenant, no auth)

1. New Tables
- `kiro_sessions`
  - `id` (uuid, primary key)
  - `spec_name` (text, name of the spec that was run)
  - `status` (text: pending | running | completed | failed)
  - `steps_total` (int, number of pipeline steps)
  - `steps_done` (int, number completed)
  - `artifacts` (int, count of generated files)
  - `tests_passed` (int)
  - `duration_ms` (int, run duration)
  - `created_at` (timestamptz)

2. Security
- Enable RLS on `kiro_sessions`.
- Grant CRUD to `anon` + `authenticated` (no-auth demo app, data intentionally shared).
- Allow anon + authenticated full CRUD.
*/

CREATE TABLE IF NOT EXISTS kiro_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  spec_name text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  steps_total int NOT NULL DEFAULT 0,
  steps_done int NOT NULL DEFAULT 0,
  artifacts int NOT NULL DEFAULT 0,
  tests_passed int NOT NULL DEFAULT 0,
  duration_ms int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE kiro_sessions ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON kiro_sessions TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_sessions" ON kiro_sessions;
CREATE POLICY "anon_select_sessions" ON kiro_sessions FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_sessions" ON kiro_sessions;
CREATE POLICY "anon_insert_sessions" ON kiro_sessions FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_sessions" ON kiro_sessions;
CREATE POLICY "anon_update_sessions" ON kiro_sessions FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_sessions" ON kiro_sessions;
CREATE POLICY "anon_delete_sessions" ON kiro_sessions FOR DELETE
  TO anon, authenticated USING (true);
