-- Exam Simulation System
-- Realistic exam practice with Nigerian exam formats and conditions

-- Exam Templates (JAMB, WAEC, NECO, etc.)
CREATE TABLE exam_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_name TEXT NOT NULL, -- 'JAMB', 'WAEC', 'NECO', 'Common Entrance'
  exam_type TEXT NOT NULL, -- 'utme', 'ssce', 'entrance'
  subject TEXT NOT NULL,
  total_questions INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL,
  passing_score INTEGER DEFAULT 50,
  question_distribution JSONB DEFAULT '{}', -- difficulty levels, topics
  exam_format JSONB DEFAULT '{}', -- multiple choice, essay, etc.
  instructions TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Simulated Exams (user instances)
CREATE TABLE simulated_exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  exam_template_id UUID REFERENCES exam_templates(id) ON DELETE CASCADE,
  exam_title TEXT NOT NULL,
  status TEXT DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'paused', 'completed', 'abandoned')),
  start_time TIMESTAMP,
  end_time TIMESTAMP,
  time_remaining INTEGER, -- in seconds
  current_question INTEGER DEFAULT 1,
  total_score DECIMAL(5,2) DEFAULT 0,
  percentage_score DECIMAL(5,2) DEFAULT 0,
  questions_data JSONB DEFAULT '[]', -- shuffled questions with user answers
  exam_conditions JSONB DEFAULT '{}', -- strict timing, no navigation back, etc.
  performance_data JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Exam Questions Pool
CREATE TABLE exam_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_template_id UUID REFERENCES exam_templates(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type TEXT DEFAULT 'multiple_choice' CHECK (question_type IN ('multiple_choice', 'true_false', 'essay', 'fill_blank')),
  options JSONB DEFAULT '[]', -- for multiple choice
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  difficulty_level INTEGER DEFAULT 3 CHECK (difficulty_level BETWEEN 1 AND 5),
  topic TEXT,
  subtopic TEXT,
  year INTEGER, -- past question year
  marks INTEGER DEFAULT 1,
  time_allocation INTEGER DEFAULT 60, -- seconds per question
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User Exam Attempts
CREATE TABLE exam_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  simulated_exam_id UUID REFERENCES simulated_exams(id) ON DELETE CASCADE,
  attempt_number INTEGER DEFAULT 1,
  started_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,
  time_taken INTEGER, -- in seconds
  score DECIMAL(5,2) DEFAULT 0,
  percentage DECIMAL(5,2) DEFAULT 0,
  correct_answers INTEGER DEFAULT 0,
  wrong_answers INTEGER DEFAULT 0,
  unanswered INTEGER DEFAULT 0,
  subject_scores JSONB DEFAULT '{}', -- breakdown by subject/topic
  question_analysis JSONB DEFAULT '{}', -- per question performance
  rank_percentile DECIMAL(5,2), -- compared to other users
  improvement_suggestions JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Exam Performance Analytics
CREATE TABLE exam_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  exam_type TEXT NOT NULL,
  subject TEXT NOT NULL,
  total_attempts INTEGER DEFAULT 0,
  best_score DECIMAL(5,2) DEFAULT 0,
  average_score DECIMAL(5,2) DEFAULT 0,
  latest_score DECIMAL(5,2) DEFAULT 0,
  improvement_rate DECIMAL(5,2) DEFAULT 0,
  weak_topics JSONB DEFAULT '[]',
  strong_topics JSONB DEFAULT '[]',
  time_management_score DECIMAL(5,2) DEFAULT 0,
  accuracy_trend JSONB DEFAULT '[]',
  predicted_exam_score DECIMAL(5,2),
  readiness_level TEXT DEFAULT 'beginner' CHECK (readiness_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  last_updated TIMESTAMP DEFAULT NOW()
);

-- Exam Preparation Plans
CREATE TABLE exam_prep_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  exam_type TEXT NOT NULL,
  target_exam_date DATE,
  target_score INTEGER DEFAULT 80,
  current_readiness DECIMAL(5,2) DEFAULT 0,
  study_schedule JSONB DEFAULT '{}',
  milestone_targets JSONB DEFAULT '[]',
  recommended_actions JSONB DEFAULT '[]',
  progress_tracking JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Mock Exam Sessions (timed group exams)
CREATE TABLE mock_exam_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_name TEXT NOT NULL,
  exam_template_id UUID REFERENCES exam_templates(id) ON DELETE CASCADE,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  scheduled_start TIMESTAMP NOT NULL,
  duration_minutes INTEGER NOT NULL,
  max_participants INTEGER DEFAULT 100,
  current_participants INTEGER DEFAULT 0,
  session_code TEXT UNIQUE,
  is_public BOOLEAN DEFAULT true,
  instructions TEXT,
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'active', 'completed', 'cancelled')),
  results_published BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Mock Exam Participants
CREATE TABLE mock_exam_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES mock_exam_sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  simulated_exam_id UUID REFERENCES simulated_exams(id),
  joined_at TIMESTAMP DEFAULT NOW(),
  started_exam_at TIMESTAMP,
  completed_exam_at TIMESTAMP,
  final_score DECIMAL(5,2),
  rank INTEGER,
  UNIQUE(session_id, user_id)
);

-- Seed Nigerian Exam Templates
INSERT INTO exam_templates (exam_name, exam_type, subject, total_questions, duration_minutes, passing_score, question_distribution, exam_format, instructions) VALUES
-- JAMB UTME
('JAMB', 'utme', 'Mathematics', 60, 120, 50, '{"easy": 20, "medium": 25, "hard": 15}', '{"type": "multiple_choice", "options": 4}', 'Choose the correct answer from the options A-D. Each question carries 1 mark.'),
('JAMB', 'utme', 'English Language', 60, 120, 50, '{"easy": 25, "medium": 25, "hard": 10}', '{"type": "multiple_choice", "options": 4}', 'Choose the correct answer from the options A-D. Each question carries 1 mark.'),
('JAMB', 'utme', 'Physics', 60, 120, 50, '{"easy": 15, "medium": 30, "hard": 15}', '{"type": "multiple_choice", "options": 4}', 'Choose the correct answer from the options A-D. Each question carries 1 mark.'),
('JAMB', 'utme', 'Chemistry', 60, 120, 50, '{"easy": 15, "medium": 30, "hard": 15}', '{"type": "multiple_choice", "options": 4}', 'Choose the correct answer from the options A-D. Each question carries 1 mark.'),
('JAMB', 'utme', 'Biology', 60, 120, 50, '{"easy": 20, "medium": 25, "hard": 15}', '{"type": "multiple_choice", "options": 4}', 'Choose the correct answer from the options A-D. Each question carries 1 mark.'),

-- WAEC SSCE
('WAEC', 'ssce', 'Mathematics', 50, 180, 50, '{"easy": 15, "medium": 25, "hard": 10}', '{"type": "mixed", "sections": ["objective", "theory"]}', 'Answer all questions in Section A (Objective) and any 10 questions in Section B (Theory).'),
('WAEC', 'ssce', 'English Language', 50, 180, 50, '{"easy": 20, "medium": 20, "hard": 10}', '{"type": "mixed", "sections": ["objective", "essay", "comprehension"]}', 'Answer all sections: Objective, Essay Writing, and Comprehension.'),
('WAEC', 'ssce', 'Physics', 50, 180, 50, '{"easy": 12, "medium": 25, "hard": 13}', '{"type": "mixed", "sections": ["objective", "theory"]}', 'Answer all questions in Section A and any 6 questions in Section B.'),

-- NECO SSCE
('NECO', 'ssce', 'Mathematics', 60, 180, 50, '{"easy": 20, "medium": 25, "hard": 15}', '{"type": "mixed", "sections": ["objective", "theory"]}', 'Answer all questions in Section A and any 10 questions in Section B.'),
('NECO', 'ssce', 'English Language', 60, 180, 50, '{"easy": 25, "medium": 25, "hard": 10}', '{"type": "mixed", "sections": ["objective", "essay"]}', 'Answer all questions in both sections.'),

-- Common Entrance
('Common Entrance', 'entrance', 'Mathematics', 50, 90, 60, '{"easy": 25, "medium": 20, "hard": 5}', '{"type": "multiple_choice", "options": 4}', 'Choose the correct answer from options A-D. Each question carries 2 marks.'),
('Common Entrance', 'entrance', 'English Language', 50, 90, 60, '{"easy": 30, "medium": 15, "hard": 5}', '{"type": "multiple_choice", "options": 4}', 'Choose the correct answer from options A-D. Each question carries 2 marks.'),
('Common Entrance', 'entrance', 'General Knowledge', 50, 90, 60, '{"easy": 30, "medium": 15, "hard": 5}', '{"type": "multiple_choice", "options": 4}', 'Choose the correct answer from options A-D. Each question carries 2 marks.');

-- Generate unique session codes
CREATE OR REPLACE FUNCTION generate_session_code() RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..8 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Trigger to generate session code
CREATE OR REPLACE FUNCTION set_session_code() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.session_code IS NULL THEN
    NEW.session_code := generate_session_code();
    -- Ensure uniqueness
    WHILE EXISTS (SELECT 1 FROM mock_exam_sessions WHERE session_code = NEW.session_code) LOOP
      NEW.session_code := generate_session_code();
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_session_code
  BEFORE INSERT ON mock_exam_sessions
  FOR EACH ROW
  EXECUTE FUNCTION set_session_code();

-- Indexes for performance
CREATE INDEX idx_exam_templates_type_subject ON exam_templates(exam_type, subject);
CREATE INDEX idx_simulated_exams_user_status ON simulated_exams(user_id, status);
CREATE INDEX idx_exam_questions_template_difficulty ON exam_questions(exam_template_id, difficulty_level);
CREATE INDEX idx_exam_attempts_user_exam ON exam_attempts(user_id, simulated_exam_id);
CREATE INDEX idx_exam_analytics_user_type ON exam_analytics(user_id, exam_type);
CREATE INDEX idx_mock_exam_sessions_scheduled ON mock_exam_sessions(scheduled_start, status);

-- Row Level Security
ALTER TABLE exam_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulated_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_prep_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_exam_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_exam_participants ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view exam templates" ON exam_templates FOR SELECT USING (is_active = true);

CREATE POLICY "Users can view own simulated exams" ON simulated_exams FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own simulated exams" ON simulated_exams FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view active exam questions" ON exam_questions FOR SELECT USING (is_active = true);

CREATE POLICY "Users can view own exam attempts" ON exam_attempts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own exam attempts" ON exam_attempts FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own exam analytics" ON exam_analytics FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own exam analytics" ON exam_analytics FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own prep plans" ON exam_prep_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own prep plans" ON exam_prep_plans FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view public mock sessions" ON mock_exam_sessions FOR SELECT USING (is_public = true OR auth.uid() = created_by);
CREATE POLICY "Users can create mock sessions" ON mock_exam_sessions FOR INSERT USING (auth.uid() = created_by);
CREATE POLICY "Creators can manage mock sessions" ON mock_exam_sessions FOR ALL USING (auth.uid() = created_by);

CREATE POLICY "Users can view own participation" ON mock_exam_participants FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own participation" ON mock_exam_participants FOR ALL USING (auth.uid() = user_id);
