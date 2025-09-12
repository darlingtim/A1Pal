-- Adaptive Learning Engine Tables
-- Tracks user learning patterns, weaknesses, and personalized recommendations

-- Learning Analytics Table
CREATE TABLE learning_analytics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_area TEXT NOT NULL,
  topic TEXT NOT NULL,
  difficulty_level INTEGER DEFAULT 1 CHECK (difficulty_level BETWEEN 1 AND 5),
  accuracy_rate DECIMAL(5,2) DEFAULT 0.00,
  response_time_avg INTEGER DEFAULT 0, -- in milliseconds
  learning_velocity DECIMAL(5,2) DEFAULT 1.00, -- rate of improvement
  confidence_score DECIMAL(5,2) DEFAULT 0.00,
  last_updated TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Weakness Detection Table
CREATE TABLE detected_weaknesses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  weakness_type TEXT NOT NULL, -- 'concept', 'skill', 'knowledge_gap'
  subject_area TEXT NOT NULL,
  topic TEXT NOT NULL,
  severity_level INTEGER DEFAULT 1 CHECK (severity_level BETWEEN 1 AND 5),
  detection_confidence DECIMAL(5,2) DEFAULT 0.00,
  recommended_actions JSONB DEFAULT '[]',
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'improving', 'resolved')),
  detected_at TIMESTAMP DEFAULT NOW(),
  resolved_at TIMESTAMP
);

-- Learning Style Preferences
CREATE TABLE learning_style_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  visual_preference DECIMAL(3,2) DEFAULT 0.33,
  auditory_preference DECIMAL(3,2) DEFAULT 0.33,
  kinesthetic_preference DECIMAL(3,2) DEFAULT 0.33,
  reading_preference DECIMAL(3,2) DEFAULT 0.33,
  preferred_difficulty_progression TEXT DEFAULT 'gradual' CHECK (preferred_difficulty_progression IN ('gradual', 'aggressive', 'adaptive')),
  optimal_session_length INTEGER DEFAULT 25, -- in minutes
  best_study_times JSONB DEFAULT '[]', -- array of hour ranges
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Adaptive Recommendations
CREATE TABLE adaptive_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  recommendation_type TEXT NOT NULL, -- 'study_plan', 'difficulty_adjustment', 'content_suggestion'
  title TEXT NOT NULL,
  description TEXT,
  priority_level INTEGER DEFAULT 3 CHECK (priority_level BETWEEN 1 AND 5),
  recommendation_data JSONB DEFAULT '{}',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'dismissed', 'completed')),
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Performance Predictions
CREATE TABLE performance_predictions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  study_set_id UUID REFERENCES study_sets(id) ON DELETE CASCADE,
  predicted_score DECIMAL(5,2),
  confidence_interval DECIMAL(5,2),
  prediction_factors JSONB DEFAULT '{}',
  actual_score DECIMAL(5,2),
  prediction_accuracy DECIMAL(5,2),
  created_at TIMESTAMP DEFAULT NOW(),
  validated_at TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_learning_analytics_user_subject ON learning_analytics(user_id, subject_area);
CREATE INDEX idx_detected_weaknesses_user_status ON detected_weaknesses(user_id, status);
CREATE INDEX idx_adaptive_recommendations_user_status ON adaptive_recommendations(user_id, status);
CREATE INDEX idx_performance_predictions_user ON performance_predictions(user_id);

-- Row Level Security
ALTER TABLE learning_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE detected_weaknesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_style_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE adaptive_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_predictions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own learning analytics" ON learning_analytics FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own learning analytics" ON learning_analytics FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own weaknesses" ON detected_weaknesses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own weaknesses" ON detected_weaknesses FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own learning style" ON learning_style_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own learning style" ON learning_style_profiles FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own recommendations" ON adaptive_recommendations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own recommendations" ON adaptive_recommendations FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own predictions" ON performance_predictions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own predictions" ON performance_predictions FOR ALL USING (auth.uid() = user_id);
