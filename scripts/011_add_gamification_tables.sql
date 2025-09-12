-- Gamification System Tables
-- Achievements, leaderboards, challenges, and user progress tracking

-- User Progress and XP System
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  total_xp INTEGER DEFAULT 0,
  current_level INTEGER DEFAULT 1,
  xp_to_next_level INTEGER DEFAULT 100,
  study_streak_days INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  total_study_time INTEGER DEFAULT 0, -- in minutes
  cards_reviewed INTEGER DEFAULT 0,
  quizzes_completed INTEGER DEFAULT 0,
  perfect_scores INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Achievement System
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  category TEXT NOT NULL, -- 'study', 'streak', 'performance', 'social', 'milestone'
  icon TEXT NOT NULL,
  xp_reward INTEGER DEFAULT 0,
  rarity TEXT DEFAULT 'common' CHECK (rarity IN ('common', 'rare', 'epic', 'legendary')),
  requirements JSONB DEFAULT '{}', -- conditions to unlock
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User Achievements (unlocked achievements)
CREATE TABLE user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id UUID REFERENCES achievements(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMP DEFAULT NOW(),
  progress_data JSONB DEFAULT '{}',
  UNIQUE(user_id, achievement_id)
);

-- Leaderboards
CREATE TABLE leaderboards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL, -- 'global', 'weekly', 'monthly', 'subject', 'church'
  metric TEXT NOT NULL, -- 'xp', 'streak', 'accuracy', 'study_time'
  time_period TEXT DEFAULT 'all_time' CHECK (time_period IN ('daily', 'weekly', 'monthly', 'all_time')),
  subject_filter TEXT, -- optional subject filter
  church_filter UUID, -- optional church filter
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Leaderboard Entries
CREATE TABLE leaderboard_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  leaderboard_id UUID REFERENCES leaderboards(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  rank INTEGER NOT NULL,
  score DECIMAL(10,2) NOT NULL,
  display_name TEXT,
  is_anonymous BOOLEAN DEFAULT false,
  period_start DATE,
  period_end DATE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(leaderboard_id, user_id, period_start)
);

-- Study Challenges
CREATE TABLE study_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  challenge_type TEXT NOT NULL, -- 'daily', 'weekly', 'monthly', 'special'
  target_metric TEXT NOT NULL, -- 'cards_reviewed', 'study_time', 'quiz_score', 'streak'
  target_value INTEGER NOT NULL,
  xp_reward INTEGER DEFAULT 0,
  badge_reward TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User Challenge Progress
CREATE TABLE user_challenge_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id UUID REFERENCES study_challenges(id) ON DELETE CASCADE,
  current_progress INTEGER DEFAULT 0,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, challenge_id)
);

-- Virtual Study Pet System
CREATE TABLE study_pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  pet_name TEXT DEFAULT 'StudyBuddy',
  pet_type TEXT DEFAULT 'owl' CHECK (pet_type IN ('owl', 'cat', 'dog', 'dragon', 'phoenix')),
  level INTEGER DEFAULT 1,
  happiness INTEGER DEFAULT 50 CHECK (happiness BETWEEN 0 AND 100),
  energy INTEGER DEFAULT 100 CHECK (energy BETWEEN 0 AND 100),
  last_fed TIMESTAMP DEFAULT NOW(),
  last_played TIMESTAMP DEFAULT NOW(),
  evolution_stage INTEGER DEFAULT 1 CHECK (evolution_stage BETWEEN 1 AND 5),
  accessories JSONB DEFAULT '[]',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Study Streaks Tracking
CREATE TABLE study_streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  streak_date DATE NOT NULL,
  study_minutes INTEGER DEFAULT 0,
  cards_reviewed INTEGER DEFAULT 0,
  quizzes_completed INTEGER DEFAULT 0,
  xp_earned INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, streak_date)
);

-- Seed initial achievements
INSERT INTO achievements (name, description, category, icon, xp_reward, rarity, requirements) VALUES
('First Steps', 'Complete your first study session', 'milestone', '🎯', 50, 'common', '{"study_sessions": 1}'),
('Quick Learner', 'Review 10 flashcards in one session', 'study', '⚡', 25, 'common', '{"cards_in_session": 10}'),
('Streak Starter', 'Study for 3 consecutive days', 'streak', '🔥', 100, 'common', '{"consecutive_days": 3}'),
('Week Warrior', 'Study for 7 consecutive days', 'streak', '💪', 250, 'rare', '{"consecutive_days": 7}'),
('Perfect Score', 'Get 100% on a quiz', 'performance', '🌟', 75, 'common', '{"perfect_quiz": 1}'),
('Speed Demon', 'Complete a quiz in under 2 minutes', 'performance', '🏃', 100, 'rare', '{"quiz_time_under": 120}'),
('Knowledge Seeker', 'Study for 10 hours total', 'milestone', '📚', 200, 'rare', '{"total_study_hours": 10}'),
('Bible Scholar', 'Complete 10 Bible study sessions', 'milestone', '✝️', 300, 'epic', '{"bible_sessions": 10}'),
('Exam Master', 'Pass 5 practice exams with 80%+', 'performance', '🎓', 500, 'epic', '{"exam_passes": 5}'),
('Legend', 'Reach level 50', 'milestone', '👑', 1000, 'legendary', '{"level": 50}');

-- Seed initial leaderboards
INSERT INTO leaderboards (name, description, category, metric, time_period) VALUES
('Global XP Leaders', 'Top XP earners of all time', 'global', 'xp', 'all_time'),
('Weekly Study Champions', 'Most study time this week', 'weekly', 'study_time', 'weekly'),
('Monthly Streak Masters', 'Longest streaks this month', 'monthly', 'streak', 'monthly'),
('Quiz Accuracy Leaders', 'Highest quiz accuracy rates', 'global', 'accuracy', 'all_time');

-- Seed initial challenges
INSERT INTO study_challenges (title, description, challenge_type, target_metric, target_value, xp_reward, start_date, end_date) VALUES
('Daily Dozen', 'Review 12 flashcards today', 'daily', 'cards_reviewed', 12, 25, CURRENT_DATE, CURRENT_DATE),
('Study Sprint', 'Study for 30 minutes today', 'daily', 'study_time', 30, 50, CURRENT_DATE, CURRENT_DATE),
('Weekly Warrior', 'Study every day this week', 'weekly', 'streak', 7, 200, DATE_TRUNC('week', CURRENT_DATE), DATE_TRUNC('week', CURRENT_DATE) + INTERVAL '6 days'),
('Quiz Master', 'Complete 5 quizzes this week', 'weekly', 'quizzes_completed', 5, 150, DATE_TRUNC('week', CURRENT_DATE), DATE_TRUNC('week', CURRENT_DATE) + INTERVAL '6 days');

-- Indexes for performance
CREATE INDEX idx_user_progress_user_id ON user_progress(user_id);
CREATE INDEX idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX idx_leaderboard_entries_leaderboard_rank ON leaderboard_entries(leaderboard_id, rank);
CREATE INDEX idx_user_challenge_progress_user_id ON user_challenge_progress(user_id);
CREATE INDEX idx_study_streaks_user_date ON study_streaks(user_id, streak_date);

-- Row Level Security
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_challenge_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_streaks ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own progress" ON user_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own progress" ON user_progress FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own achievements" ON user_achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own achievements" ON user_achievements FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view leaderboard entries" ON leaderboard_entries FOR SELECT USING (true);
CREATE POLICY "Users can update own leaderboard entries" ON leaderboard_entries FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own challenge progress" ON user_challenge_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own challenge progress" ON user_challenge_progress FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own pet" ON study_pets FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own pet" ON study_pets FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own streaks" ON study_streaks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own streaks" ON study_streaks FOR ALL USING (auth.uid() = user_id);

-- Achievements can be viewed by all users
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view achievements" ON achievements FOR SELECT USING (true);

-- Leaderboards can be viewed by all users
ALTER TABLE leaderboards ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view leaderboards" ON leaderboards FOR SELECT USING (true);

-- Challenges can be viewed by all users
ALTER TABLE study_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view challenges" ON study_challenges FOR SELECT USING (true);
