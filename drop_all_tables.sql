-- WARNING: This will permanently delete all data in these tables.
-- Execute this script to clean up the existing schema before applying the new one.

-- Drop Tables (in reverse order of dependencies to avoid foreign key conflicts)
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS resumes CASCADE;
DROP TABLE IF EXISTS user_scores CASCADE;
DROP TABLE IF EXISTS subscriptions CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS user_credits CASCADE;
DROP TABLE IF EXISTS interview_workspaces CASCADE;
DROP TABLE IF EXISTS interviews CASCADE;

-- Also drop any new tables from the v2 schema if they exist to make this script idempotent
DROP TABLE IF EXISTS written_tests CASCADE;
DROP TABLE IF EXISTS resumes_ats CASCADE;
DROP TABLE IF EXISTS job_roles CASCADE;

-- Drop Custom Types
DROP TYPE IF EXISTS interview_category CASCADE;
DROP TYPE IF EXISTS interview_status CASCADE;
DROP TYPE IF EXISTS session_mode CASCADE;
DROP TYPE IF EXISTS workspace_mode CASCADE;
DROP TYPE IF EXISTS interview_difficulty_mode CASCADE;
DROP TYPE IF EXISTS base_payment_type CASCADE;
