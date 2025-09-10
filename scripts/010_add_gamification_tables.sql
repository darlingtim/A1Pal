-- Gamification System Tables
-- Achievements system for tracking user milestones
CREATE TABLE achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('study', 'streak', 'social', 'mastery', 'special')),
  points INTEGER NOT NULL DEFAULT 0,
  requirement_type TEXT NOT NULL CHECK (requirement_type IN ('study_days', 'flashcards_reviewed', 'quizzes_completed', 'streak_days', 'study_sets_created', 'perfect_scores', 'bible_chapters', 'curriculum_topics')),
  requirement_value INTEGER NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User achievements tracking
CREATE TABLE user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_id UUID REFERENCES achievements(id) ON DELETE CASCADE,
  earned_at TIMESTAMP DEFAULT NOW(),
  progress INTEGER DEFAULT 0,
  is_completed BOOLEAN DEFAULT false,
  UNIQUE(user_id, achievement_id)
);

-- User points and levels
CREATE TABLE user_gamification (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  total_points INTEGER DEFAULT 0,
  current_level INTEGER DEFAULT 1,
  study_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_study_date DATE,
  weekly_goal INTEGER DEFAULT 5, -- study sessions per week
  monthly_goal INTEGER DEFAULT 20, -- study sessions per month
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Leaderboards (weekly/monthly/all-time)
CREATE TABLE leaderboard_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  period_type TEXT NOT NULL CHECK (period_type IN ('weekly', 'monthly', 'all_time')),
  period_start DATE NOT NULL,
  points INTEGER NOT NULL DEFAULT 0,
  rank INTEGER,
  study_sessions INTEGER DEFAULT 0,
  flashcards_reviewed INTEGER DEFAULT 0,
  quizzes_completed INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, period_type, period_start)
);

-- Study challenges
CREATE TABLE study_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  challenge_type TEXT NOT NULL CHECK (challenge_type IN ('daily', 'weekly', 'monthly', 'special')),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  target_value INTEGER NOT NULL,
  target_metric TEXT NOT NULL CHECK (target_metric IN ('study_sessions', 'flashcards_reviewed', 'quiz_score', 'streak_days')),
  reward_points INTEGER DEFAULT 0,
  reward_badge TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User challenge participation
CREATE TABLE user_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id UUID REFERENCES study_challenges(id) ON DELETE CASCADE,
  joined_at TIMESTAMP DEFAULT NOW(),
  current_progress INTEGER DEFAULT 0,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP,
  UNIQUE(user_id, challenge_id)
);

-- Insert default achievements
INSERT INTO achievements (name, description, icon, category, points, requirement_type, requirement_value) VALUES
('First Steps', 'Complete your first study session', '🎯', 'study', 10, 'study_days', 1),
('Dedicated Learner', 'Study for 7 consecutive days', '🔥', 'streak', 50, 'streak_days', 7),
('Flashcard Master', 'Review 100 flashcards', '📚', 'mastery', 25, 'flashcards_reviewed', 100),
('Quiz Champion', 'Complete 10 quizzes', '🏆', 'mastery', 30, 'quizzes_completed', 10),
('Perfect Score', 'Get 100% on a quiz', '⭐', 'mastery', 20, 'perfect_scores', 1),
('Content Creator', 'Create 5 study sets', '✨', 'study', 40, 'study_sets_created', 5),
('Bible Scholar', 'Complete 10 Bible chapters', '📖', 'study', 35, 'bible_chapters', 10),
('Curriculum Explorer', 'Study 20 curriculum topics', '🎓', 'study', 45, 'curriculum_topics', 20),
('Streak Warrior', 'Maintain a 30-day study streak', '⚡', 'streak', 100, 'streak_days', 30),
('Knowledge Seeker', 'Review 500 flashcards', '🧠', 'mastery', 75, 'flashcards_reviewed', 500);

-- Insert default challenges
INSERT INTO study_challenges (title, description, challenge_type, start_date, end_date, target_value, target_metric, reward_points, reward_badge) VALUES
('Daily Dedication', 'Study every day this week', 'weekly', CURRENT_DATE, CURRENT_DATE + INTERVAL '7 days', 7, 'study_sessions', 50, 'Weekly Warrior'),
('Flashcard Frenzy', 'Review 50 flashcards today', 'daily', CURRENT_DATE, CURRENT_DATE, 50, 'flashcards_reviewed', 20, 'Daily Dynamo'),
('Quiz Master Challenge', 'Score 90% or higher on 5 quizzes', 'weekly', CURRENT_DATE, CURRENT_DATE + INTERVAL '7 days', 90, 'quiz_score', 75, 'Quiz Master');

-- Enable RLS
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_gamification ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_challenges ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Achievements are viewable by everyone" ON achievements FOR SELECT USING (true);

CREATE POLICY "Users can view their own achievements" ON user_achievements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own achievements" ON user_achievements FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own achievements" ON user_achievements FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own gamification data" ON user_gamification FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own gamification data" ON user_gamification FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own gamification data" ON user_gamification FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Leaderboard entries are viewable by everyone" ON leaderboard_entries FOR SELECT USING (true);
CREATE POLICY "Users can insert their own leaderboard entries" ON leaderboard_entries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own leaderboard entries" ON leaderboard_entries FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Study challenges are viewable by everyone" ON study_challenges FOR SELECT USING (true);

CREATE POLICY "Users can view their own challenge participation" ON user_challenges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own challenge participation" ON user_challenges FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own challenge participation" ON user_challenges FOR UPDATE USING (auth.uid() = user_id);
