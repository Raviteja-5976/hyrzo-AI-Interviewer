-- =====================================================================
-- HYRZO DATABASE SCHEMA CREATION SCRIPT (V2)
-- =====================================================================
-- Run this in the Supabase SQL Editor AFTER running the drop script.
-- =====================================================================

-- 1. Core Enumerated Types (ENUM)
CREATE TYPE interview_category AS ENUM ('TECHNICAL', 'HR');
CREATE TYPE interview_status AS ENUM ('scheduled', 'in_progress', 'completed', 'failed');
CREATE TYPE session_mode AS ENUM ('CHALLENGE', 'PREP');
CREATE TYPE workspace_mode AS ENUM ('CODING', 'TEXT_DESIGN');
CREATE TYPE interview_difficulty_mode AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE base_payment_type AS ENUM ('subscription', 'credits_purchase');

-- 2. Job Roles & Context Containers
CREATE TABLE job_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    company_name VARCHAR(255),
    company_website VARCHAR(255),
    location VARCHAR(255),
    expected_salary VARCHAR(100),
    skills_necessary TEXT[],
    job_prep_score NUMERIC(5,2) DEFAULT 0.00, -- Aggregate metric indicating overall readiness
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 3. Core Application & Telemetry Layer
CREATE TABLE interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES job_roles(id) ON DELETE CASCADE, -- Optional (nullable) to support independent interview runs
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    interview_type interview_category NOT NULL,
    mode session_mode DEFAULT 'CHALLENGE' NOT NULL,
    parent_id UUID REFERENCES interviews(id) ON DELETE SET NULL, -- Connects PREP sessions to original CHALLENGE tests
    difficulty_tier interview_difficulty_mode DEFAULT 'easy' NOT NULL,
    status interview_status DEFAULT 'scheduled' NOT NULL,
    interview_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Multi-Dimensional Scoring Metrics (0.00 - 100.00)
    total_score NUMERIC(5,2) DEFAULT 0.00,
    fluency_score NUMERIC(5,2) DEFAULT 0.00,
    accuracy_score NUMERIC(5,2) DEFAULT 0.00,
    confidence_score NUMERIC(5,2) DEFAULT 0.00,
    coding_score NUMERIC(5,2) DEFAULT 0.00,
    text_score NUMERIC(5,2) DEFAULT 0.00,

    -- Dynamic Billing & Speech Telemetry Properties
    vocal_duration_seconds INT DEFAULT 0 NOT NULL, -- Tracks verbal loop ONLY (pauses on code/text screens)
    credits_consumed INT DEFAULT 0 NOT NULL,       -- Running total of deducted credits
    calculated_wpm INT DEFAULT 0,
    filler_word_density NUMERIC(5,2) DEFAULT 0.00,
    awkward_pauses_count INT DEFAULT 0,
    average_enunciation_confidence NUMERIC(4,3),
    
    -- Output Data Storage Artifacts
    interview_transcript JSONB NOT NULL DEFAULT '[]'::jsonb, -- Raw word metadata for precision scoring metrics
    ai_script JSONB NOT NULL DEFAULT '[]'::jsonb,            -- Word arrays + pacing duration for teleprompter flow
    ai_feedback JSONB NOT NULL DEFAULT '{}'::jsonb,          -- Global structured strengths & weaknesses report
    audio_file_path VARCHAR(512),                            -- Target audio blob URL path in private storage bucket
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE interview_workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interview_id UUID REFERENCES interviews(id) ON DELETE CASCADE NOT NULL,
    workspace_type workspace_mode NOT NULL,
    title VARCHAR(512) NOT NULL,
    prompt TEXT NOT NULL,
    programming_language VARCHAR(50),
    boilerplate TEXT,
    test_cases JSONB DEFAULT '[]'::jsonb,
    submitted_content TEXT,
    execution_metadata TEXT,                                  -- Captures compiler errors, console outputs, or logs
    score NUMERIC(5,2) DEFAULT 0.00,                         -- Problem item score scale 
    ai_feedback JSONB NOT NULL DEFAULT '{}'::jsonb,          -- Isolated code review, edge-case bugs, and optimizations
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 4. Supplementary Assessment & Review Models
CREATE TABLE written_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES job_roles(id) ON DELETE CASCADE, -- Optional (nullable) to support independent written test runs
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    category interview_category NOT NULL,
    question TEXT NOT NULL,
    user_answer TEXT,
    ai_evaluation TEXT,
    score NUMERIC(5,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE resumes_ats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES job_roles(id) ON DELETE CASCADE, -- Optional (nullable) to support independent ATS scans
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    file_path VARCHAR(512) NOT NULL,
    ats_score NUMERIC(5,2) DEFAULT 0.00,
    feedback JSONB NOT NULL DEFAULT '[]'::jsonb,
    keywords JSONB NOT NULL DEFAULT '{"matched": [], "missing": []}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- 5. User Cash flow, Credits & Profile Caches
CREATE TABLE user_scores (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    total_interviews INT DEFAULT 0 NOT NULL,
    overall_avg_score NUMERIC(5,2) DEFAULT 0.00,
    avg_fluency_score NUMERIC(5,2) DEFAULT 0.00,
    avg_accuracy_score NUMERIC(5,2) DEFAULT 0.00,
    avg_confidence_score NUMERIC(5,2) DEFAULT 0.00,
    avg_coding_score NUMERIC(5,2) DEFAULT 0.00,
    avg_text_score NUMERIC(5,2) DEFAULT 0.00,
    historical_avg_wpm INT DEFAULT 0,
    historical_filler_density NUMERIC(5,2) DEFAULT 0.00,
    strongest_area VARCHAR(100),
    weakest_area VARCHAR(100),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE user_credits (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    available_credits INT DEFAULT 0 NOT NULL,
    total_credits_purchased INT DEFAULT 0 NOT NULL,
    total_credits_used INT DEFAULT 0 NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    provider VARCHAR(100) NOT NULL, 
    amount NUMERIC(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    payment_type base_payment_type NOT NULL, -- Restricted to 'subscription' or 'credits_purchase'
    credits_added INT DEFAULT 0 NOT NULL,    
    status VARCHAR(50) NOT NULL,
    transaction_id VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    plan_name VARCHAR(100) NOT NULL, -- e.g., 'tier_1_60', 'tier_2_180'
    status VARCHAR(50) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- =====================================================================
-- 6. AUTOMATED USER PROVISIONING TRIGGERS (Best Practice)
-- =====================================================================
-- Automatically creates credit & score profile records on user signup
-- =====================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  -- Insert default starting credits (10 credits)
  INSERT INTO public.user_credits (user_id, available_credits, total_credits_purchased, total_credits_used)
  VALUES (new.id, 10, 10, 0)
  ON CONFLICT (user_id) DO NOTHING;

  -- Insert empty placeholder metrics to prevent frontend query null reference issues
  INSERT INTO public.user_scores (user_id, total_interviews, overall_avg_score, avg_fluency_score, avg_accuracy_score, avg_confidence_score, avg_coding_score, avg_text_score, historical_avg_wpm, historical_filler_density)
  VALUES (new.id, 0, 0.00, 0.00, 0.00, 0.00, 0.00, 0.00, 0, 0.00)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Setup Storage Buckets
INSERT INTO storage.buckets (id, name, public) VALUES ('resumes', 'resumes', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('interview-audio', 'interview-audio', false) ON CONFLICT (id) DO NOTHING;

-- Completed successfully
SELECT 'Schema creation completed successfully!' as status;
