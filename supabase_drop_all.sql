-- =====================================================================
-- HYRZO DATABASE RESET SCRIPT
-- =====================================================================
-- WARNING: This will permanently delete all data in the database.
-- Run this in the Supabase SQL Editor to start with a clean slate.
-- =====================================================================

-- 1. Disable triggers to prevent foreign key or operational conflicts during drop
SET session_replication_role = 'replica';

-- 2. Drop Tables (in reverse dependency order to avoid foreign key issues)
DROP TABLE IF EXISTS public.notifications CASCADE;
DROP TABLE IF EXISTS public.subscriptions CASCADE;
DROP TABLE IF EXISTS public.payments CASCADE;
DROP TABLE IF EXISTS public.user_credits CASCADE;
DROP TABLE IF EXISTS public.user_scores CASCADE;
DROP TABLE IF EXISTS public.resumes_ats CASCADE;
DROP TABLE IF EXISTS public.resumes CASCADE; -- Deprecated V1 resume table
DROP TABLE IF EXISTS public.written_tests CASCADE;
DROP TABLE IF EXISTS public.interview_workspaces CASCADE;
DROP TABLE IF EXISTS public.interviews CASCADE;
DROP TABLE IF EXISTS public.job_roles CASCADE;

-- 3. Drop Custom ENUM Types
DROP TYPE IF EXISTS public.interview_category CASCADE;
DROP TYPE IF EXISTS public.interview_status CASCADE;
DROP TYPE IF EXISTS public.session_mode CASCADE;
DROP TYPE IF EXISTS public.workspace_mode CASCADE;
DROP TYPE IF EXISTS public.interview_difficulty_mode CASCADE;
DROP TYPE IF EXISTS public.base_payment_type CASCADE;

-- 4. Drop trigger functions
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

-- 5. Restore standard trigger state
SET session_replication_role = 'origin';

-- Completed successfully
SELECT 'Database successfully cleared!' as status;
