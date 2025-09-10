-- Advanced Analytics Tables
-- Detailed study session tracking
CREATE TABLE study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  study_set_id UUID REFERENCES study_sets(id) ON DELETE CASCADE,
  session_type TEXT NOT NULL CHECK (session_type IN ('flashcards', 'quiz', 'summary', 'bible_study')),
  start_time TIMESTAMP NOT NULL DEFAULT NOW(),
  end_time TIMESTAMP,
  duration_minutes INTEGER,
  cards_reviewed INTEGER DEFAULT 0,
  correct_answers INTEGER DEFAULT 0,
  total_questions INTEGER DEFAULT 0,
  accuracy_percentage DECIMAL(5,2),
  difficulty_level TEXT CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  focus_score INTEGER CHECK (focus_score >= 1 AND focus_score <= 10),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Learning velocity tracking
CREATE TABLE learning_velocity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id),
  topic_name TEXT NOT NULL,
  mastery_level DECIMAL(3,2) DEFAULT 0.0 CHECK (mastery_level >= 0 AND mastery_level <= 1),
  time_to_mastery_hours DECIMAL(6,2),
  retention_rate DECIMAL(3,2) DEFAULT 0.0,
  last_reviewed TIMESTAMP,
  review_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Performance patterns
CREATE TABLE performance_patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  pattern_type TEXT NOT NULL CHECK (pattern_type IN ('time_of_day', 'day_of_week', 'session_length', 'break_frequency')),
  pattern_value TEXT NOT NULL,
  performance_score DECIMAL(5,2) NOT NULL,
  session_count INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, pattern_type, pattern_value)
);

-- Knowledge gaps tracking
CREATE TABLE knowledge_gaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id),
  topic_name TEXT NOT NULL,
  gap_type TEXT NOT NULL CHECK (gap_type IN ('concept', 'application', 'analysis', 'synthesis')),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  identified_at TIMESTAMP DEFAULT NOW(),
  addressed_at TIMESTAMP,
  improvement_rate DECIMAL(3,2),
  recommended_actions JSONB,
  is_resolved BOOLEAN DEFAULT false
);

-- Predictive analytics
CREATE TABLE performance_predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  prediction_type TEXT NOT NULL CHECK (prediction_type IN ('exam_readiness', 'retention_forecast', 'optimal_review_time')),
  subject_id UUID REFERENCES subjects(id),
  predicted_score DECIMAL(5,2),
  confidence_level DECIMAL(3,2),
  prediction_date TIMESTAMP DEFAULT NOW(),
  target_date TIMESTAMP,
  factors JSONB,
  actual_outcome DECIMAL(5,2),
  accuracy_score DECIMAL(3,2)
);

-- Study recommendations
CREATE TABLE study_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  recommendation_type TEXT NOT NULL CHECK (recommendation_type IN ('topic_focus', 'study_method', 'schedule_optimization', 'difficulty_adjustment')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  reasoning JSONB,
  is_accepted BOOLEAN,
  is_dismissed BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP
);

-- Enable RLS
ALTER TABLE study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_velocity ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_patterns ENABLE ROW LEVEL SECURITY;
ALTER TABLE knowledge_gaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_recommendations ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can manage their own study sessions" ON study_sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own learning velocity" ON learning_velocity FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own performance patterns" ON performance_patterns FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own knowledge gaps" ON knowledge_gaps FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own predictions" ON performance_predictions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage their own recommendations" ON study_recommendations FOR ALL USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX idx_study_sessions_user_date ON study_sessions(user_id, start_time);
CREATE INDEX idx_learning_velocity_user_subject ON learning_velocity(user_id, subject_id);
CREATE INDEX idx_performance_patterns_user_type ON performance_patterns(user_id, pattern_type);
CREATE INDEX idx_knowledge_gaps_user_severity ON knowledge_gaps(user_id, severity);
CREATE INDEX idx_recommendations_user_priority ON study_recommendations(user_id, priority, created_at);
