-- Advanced features for spaced repetition and analytics
-- Add tables for tracking individual card performance and spaced repetition

-- Card performance tracking for spaced repetition
CREATE TABLE IF NOT EXISTS public.card_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  flashcard_id UUID NOT NULL REFERENCES public.flashcards(id) ON DELETE CASCADE,
  ease_factor DECIMAL(3,2) DEFAULT 2.5, -- Spaced repetition ease factor
  interval_days INTEGER DEFAULT 1, -- Days until next review
  repetitions INTEGER DEFAULT 0, -- Number of successful repetitions
  next_review_date DATE DEFAULT CURRENT_DATE,
  last_reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, flashcard_id)
);

-- Enable RLS on card_performance
ALTER TABLE public.card_performance ENABLE ROW LEVEL SECURITY;

-- RLS policies for card_performance
CREATE POLICY "card_performance_select_own" ON public.card_performance FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "card_performance_insert_own" ON public.card_performance FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "card_performance_update_own" ON public.card_performance FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "card_performance_delete_own" ON public.card_performance FOR DELETE USING (auth.uid() = user_id);

-- Study streaks and goals
CREATE TABLE IF NOT EXISTS public.study_streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_study_date DATE,
  daily_goal INTEGER DEFAULT 10, -- cards per day
  weekly_goal INTEGER DEFAULT 70, -- cards per week
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Enable RLS on study_streaks
ALTER TABLE public.study_streaks ENABLE ROW LEVEL SECURITY;

-- RLS policies for study_streaks
CREATE POLICY "study_streaks_select_own" ON public.study_streaks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "study_streaks_insert_own" ON public.study_streaks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "study_streaks_update_own" ON public.study_streaks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "study_streaks_delete_own" ON public.study_streaks FOR DELETE USING (auth.uid() = user_id);

-- Exam preparation tracking
CREATE TABLE IF NOT EXISTS public.exam_prep (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exam_name TEXT NOT NULL,
  exam_date DATE,
  study_sets UUID[] DEFAULT '{}', -- Array of study set IDs
  target_score INTEGER,
  current_readiness INTEGER DEFAULT 0, -- 0-100 percentage
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on exam_prep
ALTER TABLE public.exam_prep ENABLE ROW LEVEL SECURITY;

-- RLS policies for exam_prep
CREATE POLICY "exam_prep_select_own" ON public.exam_prep FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "exam_prep_insert_own" ON public.exam_prep FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "exam_prep_update_own" ON public.exam_prep FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "exam_prep_delete_own" ON public.exam_prep FOR DELETE USING (auth.uid() = user_id);

-- Study analytics aggregation view
CREATE OR REPLACE VIEW public.user_study_analytics AS
SELECT 
  u.id as user_id,
  COUNT(DISTINCT ss.id) as total_study_sets,
  COUNT(DISTINCT f.id) as total_flashcards,
  COUNT(DISTINCT qr.id) as total_quizzes_taken,
  COALESCE(AVG(qr.score::DECIMAL / qr.total_questions * 100), 0) as avg_quiz_score,
  COUNT(DISTINCT DATE(sess.started_at)) as days_studied,
  COALESCE(SUM(sess.session_duration), 0) as total_study_time_seconds,
  COALESCE(st.current_streak, 0) as current_streak,
  COALESCE(st.longest_streak, 0) as longest_streak
FROM auth.users u
LEFT JOIN public.study_sets ss ON u.id = ss.user_id
LEFT JOIN public.flashcards f ON ss.id = f.study_set_id
LEFT JOIN public.quiz_results qr ON u.id = qr.user_id
LEFT JOIN public.study_sessions sess ON u.id = sess.user_id
LEFT JOIN public.study_streaks st ON u.id = st.user_id
GROUP BY u.id, st.current_streak, st.longest_streak;
