-- =====================================================================
-- HYRZO DATABASE COMPLETE MASTER INITIALIZATION SCRIPT (V2)
-- =====================================================================
-- Purpose: Complete all-in-one setup. Drops all existing structures,
-- creates the database schema, registers default storage buckets,
-- configures auth-triggers for auto-credits/scores, enables Row Level 
-- Security (RLS), and registers precise user isolation policies.
-- 
-- Run: Simply copy and run this entire file in your Supabase SQL Editor.
-- =====================================================================

-- =====================================================================
-- STEP 1: SAFE RESET (DROP PREVIOUS DEFINITIONS)
-- =====================================================================

-- Disable triggers during setup/reset
SET session_replication_role = 'replica';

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

DROP TYPE IF EXISTS public.interview_category CASCADE;
DROP TYPE IF EXISTS public.interview_status CASCADE;
DROP TYPE IF EXISTS public.session_mode CASCADE;
DROP TYPE IF EXISTS public.workspace_mode CASCADE;
DROP TYPE IF EXISTS public.interview_difficulty_mode CASCADE;
DROP TYPE IF EXISTS public.base_payment_type CASCADE;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;

-- Restore standard triggers
SET session_replication_role = 'origin';


-- =====================================================================
-- STEP 2: SCHEMA CREATION
-- =====================================================================

-- Custom Enumerated Types
CREATE TYPE interview_category AS ENUM ('TECHNICAL', 'HR');
CREATE TYPE interview_status AS ENUM ('scheduled', 'in_progress', 'completed', 'failed');
CREATE TYPE session_mode AS ENUM ('CHALLENGE', 'PREP');
CREATE TYPE workspace_mode AS ENUM ('CODING', 'TEXT_DESIGN');
CREATE TYPE interview_difficulty_mode AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE base_payment_type AS ENUM ('subscription', 'credits_purchase');

-- Job Roles & Context Containers
CREATE TABLE public.job_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    company_name VARCHAR(255),
    company_website VARCHAR(255),
    location VARCHAR(255),
    expected_salary VARCHAR(100),
    skills_necessary TEXT[],
    job_prep_score NUMERIC(5,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Core Application & Telemetry Layer
CREATE TABLE public.interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES public.job_roles(id) ON DELETE CASCADE, -- Optional (nullable) to support independent interview runs
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    interview_type interview_category NOT NULL,
    mode session_mode DEFAULT 'CHALLENGE' NOT NULL,
    parent_id UUID REFERENCES public.interviews(id) ON DELETE SET NULL,
    difficulty_tier interview_difficulty_mode DEFAULT 'easy' NOT NULL,
    status interview_status DEFAULT 'scheduled' NOT NULL,
    interview_config JSONB NOT NULL DEFAULT '{}'::jsonb,
    
    -- Scoring Metrics (0.00 - 100.00)
    total_score NUMERIC(5,2) DEFAULT 0.00,
    fluency_score NUMERIC(5,2) DEFAULT 0.00,
    accuracy_score NUMERIC(5,2) DEFAULT 0.00,
    confidence_score NUMERIC(5,2) DEFAULT 0.00,
    coding_score NUMERIC(5,2) DEFAULT 0.00,
    text_score NUMERIC(5,2) DEFAULT 0.00,

    -- Dynamic Billing & Speech Telemetry
    vocal_duration_seconds INT DEFAULT 0 NOT NULL,
    credits_consumed INT DEFAULT 0 NOT NULL,
    calculated_wpm INT DEFAULT 0,
    filler_word_density NUMERIC(5,2) DEFAULT 0.00,
    awkward_pauses_count INT DEFAULT 0,
    average_enunciation_confidence NUMERIC(4,3),
    
    -- Outputs
    interview_transcript JSONB NOT NULL DEFAULT '[]'::jsonb,
    ai_script JSONB NOT NULL DEFAULT '[]'::jsonb,
    ai_feedback JSONB NOT NULL DEFAULT '{}'::jsonb,
    audio_file_path VARCHAR(512),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.interview_workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interview_id UUID REFERENCES public.interviews(id) ON DELETE CASCADE NOT NULL,
    workspace_type workspace_mode NOT NULL,
    title VARCHAR(512) NOT NULL,
    prompt TEXT NOT NULL,
    programming_language VARCHAR(50),
    boilerplate TEXT,
    test_cases JSONB DEFAULT '[]'::jsonb,
    submitted_content TEXT,
    execution_metadata TEXT,
    score NUMERIC(5,2) DEFAULT 0.00,
    ai_feedback JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Supplementary Assessment & Review Models
CREATE TABLE public.written_tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES public.job_roles(id) ON DELETE CASCADE, -- Optional (nullable) to support independent written test runs
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    category interview_category NOT NULL,
    question TEXT NOT NULL,
    user_answer TEXT,
    ai_evaluation TEXT,
    score NUMERIC(5,2) DEFAULT 0.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.resumes_ats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    job_id UUID REFERENCES public.job_roles(id) ON DELETE CASCADE, -- Optional (nullable) to support independent ATS scans
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    file_path VARCHAR(512) NOT NULL,
    ats_score NUMERIC(5,2) DEFAULT 0.00,
    feedback JSONB NOT NULL DEFAULT '[]'::jsonb,
    keywords JSONB NOT NULL DEFAULT '{"matched": [], "missing": []}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- User Profile Cache & Credits
CREATE TABLE public.user_scores (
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

CREATE TABLE public.user_credits (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    available_credits INT DEFAULT 0 NOT NULL,
    total_credits_purchased INT DEFAULT 0 NOT NULL,
    total_credits_used INT DEFAULT 0 NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    provider VARCHAR(100) NOT NULL, 
    amount NUMERIC(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    payment_type base_payment_type NOT NULL,
    credits_added INT DEFAULT 0 NOT NULL,    
    status VARCHAR(50) NOT NULL,
    transaction_id VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    plan_name VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);


-- =====================================================================
-- STEP 3: AUTOMATED USER PROVISIONING TRIGGERS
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


-- =====================================================================
-- STEP 4: STORAGE BUCKETS SETUP
-- =====================================================================
INSERT INTO storage.buckets (id, name, public) VALUES ('resumes', 'resumes', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('interview-audio', 'interview-audio', false) ON CONFLICT (id) DO NOTHING;


-- =====================================================================
-- STEP 5: ROW LEVEL SECURITY & POLICY REGISTRATION
-- =====================================================================

ALTER TABLE public.job_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.written_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes_ats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- job_roles policies
CREATE POLICY "Users can insert their own job roles" ON public.job_roles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own job roles" ON public.job_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own job roles" ON public.job_roles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own job roles" ON public.job_roles FOR DELETE USING (auth.uid() = user_id);

-- interviews policies
CREATE POLICY "Users can insert their own interviews" ON public.interviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own interviews" ON public.interviews FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own interviews" ON public.interviews FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own interviews" ON public.interviews FOR DELETE USING (auth.uid() = user_id);

-- interview_workspaces policies (Checks if parent interview belongs to user)
CREATE POLICY "Users can insert their own workspaces" ON public.interview_workspaces FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.interviews WHERE interviews.id = interview_workspaces.interview_id AND interviews.user_id = auth.uid())
);
CREATE POLICY "Users can view their own workspaces" ON public.interview_workspaces FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.interviews WHERE interviews.id = interview_workspaces.interview_id AND interviews.user_id = auth.uid())
);
CREATE POLICY "Users can update their own workspaces" ON public.interview_workspaces FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.interviews WHERE interviews.id = interview_workspaces.interview_id AND interviews.user_id = auth.uid())
);
CREATE POLICY "Users can delete their own workspaces" ON public.interview_workspaces FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.interviews WHERE interviews.id = interview_workspaces.interview_id AND interviews.user_id = auth.uid())
);

-- written_tests policies
CREATE POLICY "Users can insert their own written tests" ON public.written_tests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own written tests" ON public.written_tests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own written tests" ON public.written_tests FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own written tests" ON public.written_tests FOR DELETE USING (auth.uid() = user_id);

-- resumes_ats policies
CREATE POLICY "Users can insert their own resumes" ON public.resumes_ats FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own resumes" ON public.resumes_ats FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own resumes" ON public.resumes_ats FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own resumes" ON public.resumes_ats FOR DELETE USING (auth.uid() = user_id);

-- user_scores policies
CREATE POLICY "Users can insert their own scores" ON public.user_scores FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own scores" ON public.user_scores FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own scores" ON public.user_scores FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own scores" ON public.user_scores FOR DELETE USING (auth.uid() = user_id);

-- user_credits policies
CREATE POLICY "Users can insert their own credits" ON public.user_credits FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own credits" ON public.user_credits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own credits" ON public.user_credits FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own credits" ON public.user_credits FOR DELETE USING (auth.uid() = user_id);

-- payments policies
CREATE POLICY "Users can insert their own payments" ON public.payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own payments" ON public.payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own payments" ON public.payments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own payments" ON public.payments FOR DELETE USING (auth.uid() = user_id);

-- subscriptions policies
CREATE POLICY "Users can insert their own subscriptions" ON public.subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own subscriptions" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own subscriptions" ON public.subscriptions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own subscriptions" ON public.subscriptions FOR DELETE USING (auth.uid() = user_id);

-- notifications policies
CREATE POLICY "Users can insert their own notifications" ON public.notifications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own notifications" ON public.notifications FOR DELETE USING (auth.uid() = user_id);

-- Storage Bucket Policies
CREATE POLICY "Users can upload their own resumes" ON storage.objects 
  FOR INSERT WITH CHECK (bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own resumes" ON storage.objects 
  FOR SELECT USING (bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own interview audio" ON storage.objects 
  FOR INSERT WITH CHECK (bucket_id = 'interview-audio' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own interview audio" ON storage.objects 
  FOR SELECT USING (bucket_id = 'interview-audio' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Setup complete!
SELECT 'Supabase Complete Setup Successful!' as status;
