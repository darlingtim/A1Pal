-- Exam Simulation Tables
-- Exam templates for different Nigerian examinations
CREATE TABLE exam_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  exam_type TEXT NOT NULL CHECK (exam_type IN ('WAEC', 'NECO', 'JAMB', 'COMMON_ENTRANCE', 'POST_UTME', 'CUSTOM')),
  subject_id UUID REFERENCES subjects(id),
  duration_minutes INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  passing_score INTEGER NOT NULL,
  question_types JSONB NOT NULL, -- {"multiple_choice": 40, "theory": 10, "practical": 5}
  instructions TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Simulated exams taken by users
CREATE TABLE exam_simulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  exam_template_id UUID REFERENCES exam_templates(id),
  title TEXT NOT NULL,
  start_time TIMESTAMP NOT NULL DEFAULT NOW(),
  end_time TIMESTAMP,
  duration_minutes INTEGER,
  total_questions INTEGER NOT NULL,
  questions_answered INTEGER DEFAULT 0,
  correct_answers INTEGER DEFAULT 0,
  score_percentage DECIMAL(5,2),
  is_completed BOOLEAN DEFAULT false,
  is_timed BOOLEAN DEFAULT true,
  exam_conditions JSONB, -- {"calculator_allowed": false, "reference_materials": false}
  created_at TIMESTAMP DEFAULT NOW()
);

-- Individual questions in exam simulations
CREATE TABLE exam_simulation_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_simulation_id UUID REFERENCES exam_simulations(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL CHECK (question_type IN ('multiple_choice', 'true_false', 'short_answer', 'essay', 'fill_blank')),
  options JSONB, -- For multiple choice: {"A": "option1", "B": "option2", ...}
  correct_answer TEXT NOT NULL,
  user_answer TEXT,
  is_correct BOOLEAN,
  time_spent_seconds INTEGER DEFAULT 0,
  difficulty_level TEXT CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  topic_tags TEXT[],
  explanation TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Exam performance analytics
CREATE TABLE exam_performance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  exam_simulation_id UUID REFERENCES exam_simulations(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id),
  topic_name TEXT,
  questions_attempted INTEGER DEFAULT 0,
  questions_correct INTEGER DEFAULT 0,
  accuracy_percentage DECIMAL(5,2),
  average_time_per_question DECIMAL(6,2),
  difficulty_performance JSONB, -- {"easy": 0.9, "medium": 0.7, "hard": 0.5}
  weak_areas TEXT[],
  strong_areas TEXT[],
  created_at TIMESTAMP DEFAULT NOW()
);

-- Exam readiness predictions
CREATE TABLE exam_readiness (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  exam_type TEXT NOT NULL,
  subject_id UUID REFERENCES subjects(id),
  predicted_score DECIMAL(5,2),
  confidence_level DECIMAL(3,2),
  readiness_percentage DECIMAL(5,2),
  areas_to_improve TEXT[],
  estimated_study_hours INTEGER,
  target_exam_date DATE,
  last_updated TIMESTAMP DEFAULT NOW()
);

-- Insert default exam templates
INSERT INTO exam_templates (name, exam_type, duration_minutes, total_questions, passing_score, question_types, instructions) VALUES
('WAEC Mathematics', 'WAEC', 180, 50, 50, '{"multiple_choice": 50}', 'Answer all questions. Each question carries equal marks.'),
('WAEC English Language', 'WAEC', 180, 60, 50, '{"multiple_choice": 50, "essay": 1}', 'Section A: Objective questions. Section B: Essay writing.'),
('JAMB Use of English', 'JAMB', 120, 60, 50, '{"multiple_choice": 60}', 'Choose the most appropriate option for each question.'),
('JAMB Mathematics', 'JAMB', 120, 60, 50, '{"multiple_choice": 60}', 'Choose the most appropriate option for each question.'),
('NECO Mathematics', 'NECO', 150, 50, 50, '{"multiple_choice": 50}', 'Answer all questions in this section.'),
('Common Entrance Mathematics', 'COMMON_ENTRANCE', 90, 40, 60, '{"multiple_choice": 40}', 'Choose the correct answer from the options provided.');

-- Enable RLS
ALTER TABLE exam_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_simulations ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_simulation_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_readiness ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Exam templates are viewable by everyone" ON exam_templates FOR SELECT USING (true);

CREATE POLICY "Users can manage their own exam simulations" ON exam_simulations FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own exam questions" ON exam_simulation_questions 
  FOR ALL USING (auth.uid() IN (SELECT user_id FROM exam_simulations WHERE id = exam_simulation_id));
CREATE POLICY "Users can manage their own exam performance" ON exam_performance FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own exam readiness" ON exam_readiness FOR ALL USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX idx_exam_simulations_user_date ON exam_simulations(user_id, start_time);
CREATE INDEX idx_exam_questions_simulation ON exam_simulation_questions(exam_simulation_id, question_number);
CREATE INDEX idx_exam_performance_user_subject ON exam_performance(user_id, subject_id);
CREATE INDEX idx_exam_readiness_user_type ON exam_readiness(user_id, exam_type);
