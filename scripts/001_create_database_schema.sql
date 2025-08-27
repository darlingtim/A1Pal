-- A1Pal Database Schema
-- Create tables for study sets, flashcards, quiz results, and user profiles

-- User profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS policies for profiles
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- Study sets table
CREATE TABLE IF NOT EXISTS public.study_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  source_content TEXT, -- Original text/content used to generate the set
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on study_sets
ALTER TABLE public.study_sets ENABLE ROW LEVEL SECURITY;

-- RLS policies for study_sets
CREATE POLICY "study_sets_select_own" ON public.study_sets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "study_sets_insert_own" ON public.study_sets FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "study_sets_update_own" ON public.study_sets FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "study_sets_delete_own" ON public.study_sets FOR DELETE USING (auth.uid() = user_id);

-- Flashcards table
CREATE TABLE IF NOT EXISTS public.flashcards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  study_set_id UUID NOT NULL REFERENCES public.study_sets(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  difficulty INTEGER DEFAULT 1 CHECK (difficulty >= 1 AND difficulty <= 5),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on flashcards
ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;

-- RLS policies for flashcards (access through study_sets ownership)
CREATE POLICY "flashcards_select_own" ON public.flashcards FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM public.study_sets 
    WHERE study_sets.id = flashcards.study_set_id 
    AND study_sets.user_id = auth.uid()
  ));

CREATE POLICY "flashcards_insert_own" ON public.flashcards FOR INSERT 
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.study_sets 
    WHERE study_sets.id = flashcards.study_set_id 
    AND study_sets.user_id = auth.uid()
  ));

CREATE POLICY "flashcards_update_own" ON public.flashcards FOR UPDATE 
  USING (EXISTS (
    SELECT 1 FROM public.study_sets 
    WHERE study_sets.id = flashcards.study_set_id 
    AND study_sets.user_id = auth.uid()
  ));

CREATE POLICY "flashcards_delete_own" ON public.flashcards FOR DELETE 
  USING (EXISTS (
    SELECT 1 FROM public.study_sets 
    WHERE study_sets.id = flashcards.study_set_id 
    AND study_sets.user_id = auth.uid()
  ));

-- Quiz results table
CREATE TABLE IF NOT EXISTS public.quiz_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  study_set_id UUID NOT NULL REFERENCES public.study_sets(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  time_taken INTEGER, -- in seconds
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on quiz_results
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;

-- RLS policies for quiz_results
CREATE POLICY "quiz_results_select_own" ON public.quiz_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "quiz_results_insert_own" ON public.quiz_results FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "quiz_results_update_own" ON public.quiz_results FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "quiz_results_delete_own" ON public.quiz_results FOR DELETE USING (auth.uid() = user_id);

-- Study sessions table (for tracking study time and progress)
CREATE TABLE IF NOT EXISTS public.study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  study_set_id UUID NOT NULL REFERENCES public.study_sets(id) ON DELETE CASCADE,
  cards_studied INTEGER DEFAULT 0,
  session_duration INTEGER, -- in seconds
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS on study_sessions
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;

-- RLS policies for study_sessions
CREATE POLICY "study_sessions_select_own" ON public.study_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "study_sessions_insert_own" ON public.study_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "study_sessions_update_own" ON public.study_sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "study_sessions_delete_own" ON public.study_sessions FOR DELETE USING (auth.uid() = user_id);
