-- =====================================================================
-- HYRZO ROW LEVEL SECURITY (RLS) & POLICIES SETUP SCRIPT
-- =====================================================================
-- Run this in the Supabase SQL Editor AFTER the schema is created.
-- =====================================================================

-- 1. Enable Row Level Security (RLS) explicitly for all tables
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

-- 2. Drop existing policies to prevent conflicts if reapplying
-- (Supabase requires DROP POLICY IF EXISTS ... ON table_name)
DROP POLICY IF EXISTS "Users can insert their own job roles" ON public.job_roles;
DROP POLICY IF EXISTS "Users can view their own job roles" ON public.job_roles;
DROP POLICY IF EXISTS "Users can update their own job roles" ON public.job_roles;
DROP POLICY IF EXISTS "Users can delete their own job roles" ON public.job_roles;

DROP POLICY IF EXISTS "Users can insert their own interviews" ON public.interviews;
DROP POLICY IF EXISTS "Users can view their own interviews" ON public.interviews;
DROP POLICY IF EXISTS "Users can update their own interviews" ON public.interviews;
DROP POLICY IF EXISTS "Users can delete their own interviews" ON public.interviews;

DROP POLICY IF EXISTS "Users can insert their own workspaces" ON public.interview_workspaces;
DROP POLICY IF EXISTS "Users can view their own workspaces" ON public.interview_workspaces;
DROP POLICY IF EXISTS "Users can update their own workspaces" ON public.interview_workspaces;
DROP POLICY IF EXISTS "Users can delete their own workspaces" ON public.interview_workspaces;

DROP POLICY IF EXISTS "Users can insert their own written tests" ON public.written_tests;
DROP POLICY IF EXISTS "Users can view their own written tests" ON public.written_tests;
DROP POLICY IF EXISTS "Users can update their own written tests" ON public.written_tests;
DROP POLICY IF EXISTS "Users can delete their own written tests" ON public.written_tests;

DROP POLICY IF EXISTS "Users can insert their own resumes" ON public.resumes_ats;
DROP POLICY IF EXISTS "Users can view their own resumes" ON public.resumes_ats;
DROP POLICY IF EXISTS "Users can update their own resumes" ON public.resumes_ats;
DROP POLICY IF EXISTS "Users can delete their own resumes" ON public.resumes_ats;

DROP POLICY IF EXISTS "Users can insert their own scores" ON public.user_scores;
DROP POLICY IF EXISTS "Users can view their own scores" ON public.user_scores;
DROP POLICY IF EXISTS "Users can update their own scores" ON public.user_scores;
DROP POLICY IF EXISTS "Users can delete their own scores" ON public.user_scores;

DROP POLICY IF EXISTS "Users can insert their own credits" ON public.user_credits;
DROP POLICY IF EXISTS "Users can view their own credits" ON public.user_credits;
DROP POLICY IF EXISTS "Users can update their own credits" ON public.user_credits;
DROP POLICY IF EXISTS "Users can delete their own credits" ON public.user_credits;

DROP POLICY IF EXISTS "Users can insert their own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can view their own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can update their own payments" ON public.payments;
DROP POLICY IF EXISTS "Users can delete their own payments" ON public.payments;

DROP POLICY IF EXISTS "Users can insert their own subscriptions" ON public.subscriptions;
DROP POLICY IF EXISTS "Users can view their own subscriptions" ON public.subscriptions;
DROP POLICY IF EXISTS "Users can update their own subscriptions" ON public.subscriptions;
DROP POLICY IF EXISTS "Users can delete their own subscriptions" ON public.subscriptions;

DROP POLICY IF EXISTS "Users can insert their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can view their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can update their own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can delete their own notifications" ON public.notifications;


-- =====================================================================
-- 3. Policy Definitions
-- =====================================================================

-- job_roles
CREATE POLICY "Users can insert their own job roles" ON public.job_roles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own job roles" ON public.job_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own job roles" ON public.job_roles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own job roles" ON public.job_roles FOR DELETE USING (auth.uid() = user_id);

-- interviews
CREATE POLICY "Users can insert their own interviews" ON public.interviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own interviews" ON public.interviews FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own interviews" ON public.interviews FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own interviews" ON public.interviews FOR DELETE USING (auth.uid() = user_id);

-- interview_workspaces (Linked by interview_id to parent interview user_id)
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

-- written_tests
CREATE POLICY "Users can insert their own written tests" ON public.written_tests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own written tests" ON public.written_tests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own written tests" ON public.written_tests FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own written tests" ON public.written_tests FOR DELETE USING (auth.uid() = user_id);

-- resumes_ats
CREATE POLICY "Users can insert their own resumes" ON public.resumes_ats FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own resumes" ON public.resumes_ats FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own resumes" ON public.resumes_ats FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own resumes" ON public.resumes_ats FOR DELETE USING (auth.uid() = user_id);

-- user_scores
CREATE POLICY "Users can insert their own scores" ON public.user_scores FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own scores" ON public.user_scores FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own scores" ON public.user_scores FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own scores" ON public.user_scores FOR DELETE USING (auth.uid() = user_id);

-- user_credits
CREATE POLICY "Users can insert their own credits" ON public.user_credits FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own credits" ON public.user_credits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own credits" ON public.user_credits FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own credits" ON public.user_credits FOR DELETE USING (auth.uid() = user_id);

-- payments
CREATE POLICY "Users can insert their own payments" ON public.payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own payments" ON public.payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own payments" ON public.payments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own payments" ON public.payments FOR DELETE USING (auth.uid() = user_id);

-- subscriptions
CREATE POLICY "Users can insert their own subscriptions" ON public.subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own subscriptions" ON public.subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own subscriptions" ON public.subscriptions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own subscriptions" ON public.subscriptions FOR DELETE USING (auth.uid() = user_id);

-- notifications
CREATE POLICY "Users can insert their own notifications" ON public.notifications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own notifications" ON public.notifications FOR DELETE USING (auth.uid() = user_id);


-- =====================================================================
-- 4. Storage Bucket RLS Policies (Enhancement for uploads/downloads)
-- =====================================================================

DROP POLICY IF EXISTS "Users can upload their own resumes" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own resumes" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own interview audio" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own interview audio" ON storage.objects;

-- resumes bucket policy
CREATE POLICY "Users can upload their own resumes" ON storage.objects 
  FOR INSERT WITH CHECK (bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own resumes" ON storage.objects 
  FOR SELECT USING (bucket_id = 'resumes' AND auth.uid()::text = (storage.foldername(name))[1]);

-- interview-audio bucket policy
CREATE POLICY "Users can upload their own interview audio" ON storage.objects 
  FOR INSERT WITH CHECK (bucket_id = 'interview-audio' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own interview audio" ON storage.objects 
  FOR SELECT USING (bucket_id = 'interview-audio' AND auth.uid()::text = (storage.foldername(name))[1]);


-- Completed successfully
SELECT 'RLS and policies successfully setup!' as status;
