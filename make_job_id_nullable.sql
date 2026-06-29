-- Make job_id optional so that independent interviews, written tests, and ATS scores can exist
ALTER TABLE interviews ALTER COLUMN job_id DROP NOT NULL;
ALTER TABLE written_tests ALTER COLUMN job_id DROP NOT NULL;
ALTER TABLE resumes_ats ALTER COLUMN job_id DROP NOT NULL;
