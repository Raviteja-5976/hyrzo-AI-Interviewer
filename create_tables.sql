-- 1. user_scores
CREATE TABLE public.user_scores (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    total_interviews INTEGER DEFAULT 0,
    total_score INTEGER DEFAULT 0,
    fluency_score INTEGER DEFAULT 0,
    accuracy_score INTEGER DEFAULT 0,
    confidence_score INTEGER DEFAULT 0,
    coding_score INTEGER DEFAULT 0,
    text_score INTEGER DEFAULT 0,
    strongest_area TEXT,
    weakest_area TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 2. interviews
CREATE TABLE public.interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    interview_type TEXT,
    role TEXT,
    difficulty TEXT,
    duration_minutes INTEGER,
    job_description TEXT,
    required_skills JSONB,
    interview_config JSONB,
    status TEXT,
    total_score INTEGER,
    fluency_score INTEGER,
    accuracy_score INTEGER,
    confidence_score INTEGER,
    coding_score INTEGER,
    text_score INTEGER,
    interview_transcript JSONB,
    coding_data JSONB,
    text_answers JSONB,
    interview_analysis JSONB,
    ai_feedback JSONB,
    audio_file_path TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 3. resumes
CREATE TABLE public.resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT,
    role TEXT,
    job_description TEXT,
    file_path TEXT,
    parsed_text TEXT,
    ats_score INTEGER,
    matched_keywords JSONB,
    missing_keywords JSONB,
    improvement_suggestions JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 4. subscriptions
CREATE TABLE public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    plan_name TEXT,
    status TEXT,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 5. user_credits
CREATE TABLE public.user_credits (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    available_credits INTEGER DEFAULT 0,
    total_credits_purchased INTEGER DEFAULT 0,
    total_credits_used INTEGER DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 6. payments
CREATE TABLE public.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    provider TEXT,
    amount DECIMAL,
    currency TEXT,
    payment_type TEXT, -- e.g., 'subscription', 'single_interview', 'credit_pack'
    credits_added INTEGER,
    status TEXT,
    transaction_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- 7. notifications
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT,
    message TEXT,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Setup Storage Buckets
-- Note: It is usually recommended to create these via the Supabase Dashboard, 
-- but you can run these inserts in the SQL editor to create them programmatically.
INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('resumes', 'resumes', false) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('interview-audio', 'interview-audio', false) ON CONFLICT (id) DO NOTHING;

-- Enable Row Level Security (Optional but Recommended)
ALTER TABLE public.user_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
