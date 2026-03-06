-- Verification queries: run after applying 01-01-MIGRATION.sql
-- All three queries must return expected results before marking Task 1 complete

-- 1. Confirm table exists with correct columns
-- Expected: 5 rows — id, name, email, contact_consent, created_at
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'run_club_signups'
ORDER BY ordinal_position;

-- 2. Confirm RLS is enabled
-- Expected: relrowsecurity = true
SELECT relname, relrowsecurity
FROM pg_class
WHERE relname = 'run_club_signups';

-- 3. Confirm policy exists
-- Expected: policyname = allow_anon_insert, cmd = INSERT, roles = {anon}, with_check = true
SELECT policyname, cmd, roles, with_check
FROM pg_policies
WHERE tablename = 'run_club_signups';

-- 4. Smoke-test INSERT (should succeed, returns no rows)
INSERT INTO public.run_club_signups (name, email, contact_consent)
VALUES ('Test Runner', 'test-infra@example.com', false);

-- 5. Verify the row landed (runs as service role in SQL editor — will return 1 row)
SELECT id, name, email, contact_consent, created_at
FROM public.run_club_signups
WHERE email = 'test-infra@example.com';

-- 6. Clean up test row
DELETE FROM public.run_club_signups WHERE email = 'test-infra@example.com';
