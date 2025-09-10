-- Nigerian Education System Database Schema
-- Supports WAEC, NECO, JAMB, Common Entrance and all educational levels

-- Educational Levels (Nursery, Primary, Secondary)
CREATE TABLE educational_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, -- 'Nursery', 'Primary', 'Secondary'
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Classes within each level (Nursery 1-2, Primary 1-6, JSS 1-3, SSS 1-3)
CREATE TABLE classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  level_id UUID REFERENCES educational_levels(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- 'Nursery 1', 'Primary 1', 'JSS 1', 'SSS 1'
  code TEXT NOT NULL, -- 'N1', 'P1', 'JSS1', 'SSS1'
  created_at TIMESTAMP DEFAULT NOW()
);

-- Subjects for each class
CREATE TABLE subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, -- 'Mathematics', 'English Language', 'Biology'
  code TEXT NOT NULL, -- 'MATH', 'ENG', 'BIO'
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Class-Subject mapping (which subjects are taught in which classes)
CREATE TABLE class_subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  is_compulsory BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(class_id, subject_id)
);

-- Nigerian Examination Bodies
CREATE TABLE exam_bodies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, -- 'WAEC', 'NECO', 'JAMB', 'Common Entrance'
  full_name TEXT NOT NULL, -- 'West African Examinations Council'
  description TEXT,
  website_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Specific Examinations
CREATE TABLE examinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_body_id UUID REFERENCES exam_bodies(id) ON DELETE CASCADE,
  name TEXT NOT NULL, -- 'WASSCE', 'SSCE', 'UTME', 'Common Entrance'
  full_name TEXT, -- 'West African Senior School Certificate Examination'
  target_classes UUID[], -- Array of class IDs this exam targets
  duration_minutes INTEGER, -- Total exam duration
  passing_score INTEGER,
  max_score INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Curriculum Topics for each subject and class
CREATE TABLE curriculum_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  learning_objectives TEXT[],
  week_number INTEGER, -- Which week in the term
  term_number INTEGER, -- 1st, 2nd, or 3rd term
  difficulty_level INTEGER DEFAULT 1, -- 1-5 scale
  created_at TIMESTAMP DEFAULT NOW()
);

-- Subtopics within each curriculum topic
CREATE TABLE curriculum_subtopics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID REFERENCES curriculum_topics(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT,
  examples TEXT[],
  key_points TEXT[],
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Past Questions for examinations
CREATE TABLE past_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  examination_id UUID REFERENCES examinations(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  year INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT DEFAULT 'multiple_choice', -- 'multiple_choice', 'essay', 'theory'
  options JSONB, -- For multiple choice: {"A": "option1", "B": "option2", ...}
  correct_answer TEXT,
  explanation TEXT,
  topic_tags TEXT[],
  difficulty_level INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User Progress on Nigerian Curriculum
CREATE TABLE user_curriculum_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
  topic_id UUID REFERENCES curriculum_topics(id) ON DELETE CASCADE,
  completion_percentage INTEGER DEFAULT 0,
  mastery_level INTEGER DEFAULT 1, -- 1-5 scale
  last_studied_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, topic_id)
);

-- User Exam Preparation
CREATE TABLE user_exam_prep (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  examination_id UUID REFERENCES examinations(id) ON DELETE CASCADE,
  target_subjects UUID[], -- Array of subject IDs
  exam_date DATE,
  preparation_start_date DATE DEFAULT CURRENT_DATE,
  daily_study_goal INTEGER DEFAULT 30, -- minutes
  current_readiness INTEGER DEFAULT 0, -- 0-100 percentage
  mock_exam_scores JSONB, -- Store mock exam results
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enhanced study sets with Nigerian curriculum mapping
ALTER TABLE study_sets ADD COLUMN IF NOT EXISTS curriculum_topic_id UUID REFERENCES curriculum_topics(id);
ALTER TABLE study_sets ADD COLUMN IF NOT EXISTS subject_id UUID REFERENCES subjects(id);
ALTER TABLE study_sets ADD COLUMN IF NOT EXISTS class_id UUID REFERENCES classes(id);
ALTER TABLE study_sets ADD COLUMN IF NOT EXISTS examination_id UUID REFERENCES examinations(id);
ALTER TABLE study_sets ADD COLUMN IF NOT EXISTS study_type TEXT DEFAULT 'general'; -- 'curriculum', 'exam_prep', 'bible', 'general'

-- Row Level Security Policies
ALTER TABLE educational_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE exam_bodies ENABLE ROW LEVEL SECURITY;
ALTER TABLE examinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculum_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE curriculum_subtopics ENABLE ROW LEVEL SECURITY;
ALTER TABLE past_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_curriculum_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_exam_prep ENABLE ROW LEVEL SECURITY;

-- Public read access for curriculum data (everyone can see the curriculum)
CREATE POLICY "Public read access for educational_levels" ON educational_levels FOR SELECT USING (true);
CREATE POLICY "Public read access for classes" ON classes FOR SELECT USING (true);
CREATE POLICY "Public read access for subjects" ON subjects FOR SELECT USING (true);
CREATE POLICY "Public read access for class_subjects" ON class_subjects FOR SELECT USING (true);
CREATE POLICY "Public read access for exam_bodies" ON exam_bodies FOR SELECT USING (true);
CREATE POLICY "Public read access for examinations" ON examinations FOR SELECT USING (true);
CREATE POLICY "Public read access for curriculum_topics" ON curriculum_topics FOR SELECT USING (true);
CREATE POLICY "Public read access for curriculum_subtopics" ON curriculum_subtopics FOR SELECT USING (true);
CREATE POLICY "Public read access for past_questions" ON past_questions FOR SELECT USING (true);

-- User-specific access for progress and exam prep
CREATE POLICY "Users can manage their curriculum progress" ON user_curriculum_progress 
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their exam prep" ON user_exam_prep 
  FOR ALL USING (auth.uid() = user_id);
