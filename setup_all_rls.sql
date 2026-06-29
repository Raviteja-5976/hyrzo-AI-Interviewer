-- Enable Row Level Security explicitly for all tables
ALTER TABLE job_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE written_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE resumes_ats ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- job_roles policies
CREATE POLICY "Users can insert their own job roles" ON job_roles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own job roles" ON job_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own job roles" ON job_roles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own job roles" ON job_roles FOR DELETE USING (auth.uid() = user_id);

-- interviews policies
CREATE POLICY "Users can insert their own interviews" ON interviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own interviews" ON interviews FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own interviews" ON interviews FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own interviews" ON interviews FOR DELETE USING (auth.uid() = user_id);

-- interview_workspaces policies
CREATE POLICY "Users can insert their own workspaces" ON interview_workspaces FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM interviews WHERE interviews.id = interview_workspaces.interview_id AND interviews.user_id = auth.uid())
);
CREATE POLICY "Users can view their own workspaces" ON interview_workspaces FOR SELECT USING (
  EXISTS (SELECT 1 FROM interviews WHERE interviews.id = interview_workspaces.interview_id AND interviews.user_id = auth.uid())
);
CREATE POLICY "Users can update their own workspaces" ON interview_workspaces FOR UPDATE USING (
  EXISTS (SELECT 1 FROM interviews WHERE interviews.id = interview_workspaces.interview_id AND interviews.user_id = auth.uid())
);
CREATE POLICY "Users can delete their own workspaces" ON interview_workspaces FOR DELETE USING (
  EXISTS (SELECT 1 FROM interviews WHERE interviews.id = interview_workspaces.interview_id AND interviews.user_id = auth.uid())
);

-- written_tests policies
CREATE POLICY "Users can insert their own written tests" ON written_tests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own written tests" ON written_tests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own written tests" ON written_tests FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own written tests" ON written_tests FOR DELETE USING (auth.uid() = user_id);

-- resumes_ats policies
CREATE POLICY "Users can insert their own resumes" ON resumes_ats FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own resumes" ON resumes_ats FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own resumes" ON resumes_ats FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own resumes" ON resumes_ats FOR DELETE USING (auth.uid() = user_id);

-- user_scores policies
CREATE POLICY "Users can insert their own scores" ON user_scores FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own scores" ON user_scores FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own scores" ON user_scores FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own scores" ON user_scores FOR DELETE USING (auth.uid() = user_id);

-- user_credits policies
CREATE POLICY "Users can insert their own credits" ON user_credits FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own credits" ON user_credits FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own credits" ON user_credits FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own credits" ON user_credits FOR DELETE USING (auth.uid() = user_id);

-- payments policies
CREATE POLICY "Users can insert their own payments" ON payments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own payments" ON payments FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own payments" ON payments FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own payments" ON payments FOR DELETE USING (auth.uid() = user_id);

-- subscriptions policies
CREATE POLICY "Users can insert their own subscriptions" ON subscriptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own subscriptions" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own subscriptions" ON subscriptions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own subscriptions" ON subscriptions FOR DELETE USING (auth.uid() = user_id);

-- notifications policies
CREATE POLICY "Users can insert their own notifications" ON notifications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view their own notifications" ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own notifications" ON notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own notifications" ON notifications FOR DELETE USING (auth.uid() = user_id);
