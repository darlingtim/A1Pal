-- Study Groups and Collaboration System
-- Group management, shared content, peer review, and collaborative learning

-- Study Groups
CREATE TABLE study_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  group_type TEXT DEFAULT 'public' CHECK (group_type IN ('public', 'private', 'invite_only')),
  subject_focus TEXT,
  exam_target TEXT, -- WAEC, NECO, JAMB, etc.
  max_members INTEGER DEFAULT 50,
  current_members INTEGER DEFAULT 1,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  group_code TEXT UNIQUE, -- for easy joining
  group_avatar TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Group Memberships
CREATE TABLE group_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES study_groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member' CHECK (role IN ('admin', 'moderator', 'member')),
  joined_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true,
  contribution_score INTEGER DEFAULT 0,
  UNIQUE(group_id, user_id)
);

-- Shared Study Sets
CREATE TABLE shared_study_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  study_set_id UUID REFERENCES study_sets(id) ON DELETE CASCADE,
  group_id UUID REFERENCES study_groups(id) ON DELETE CASCADE,
  shared_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  is_collaborative BOOLEAN DEFAULT false, -- can members edit?
  upvotes INTEGER DEFAULT 0,
  downvotes INTEGER DEFAULT 0,
  shared_at TIMESTAMP DEFAULT NOW()
);

-- Group Study Sessions
CREATE TABLE group_study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES study_groups(id) ON DELETE CASCADE,
  session_name TEXT NOT NULL,
  description TEXT,
  session_type TEXT DEFAULT 'flashcards' CHECK (session_type IN ('flashcards', 'quiz', 'discussion', 'peer_review')),
  study_set_id UUID REFERENCES study_sets(id),
  scheduled_start TIMESTAMP,
  scheduled_end TIMESTAMP,
  actual_start TIMESTAMP,
  actual_end TIMESTAMP,
  max_participants INTEGER DEFAULT 20,
  current_participants INTEGER DEFAULT 0,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_data JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Session Participants
CREATE TABLE session_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES group_study_sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMP DEFAULT NOW(),
  left_at TIMESTAMP,
  performance_data JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  UNIQUE(session_id, user_id)
);

-- Peer Reviews
CREATE TABLE peer_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES study_groups(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL CHECK (content_type IN ('flashcard', 'quiz', 'summary', 'note')),
  content_id UUID NOT NULL,
  reviewer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  author_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  feedback TEXT,
  suggestions JSONB DEFAULT '[]',
  is_approved BOOLEAN,
  reviewed_at TIMESTAMP DEFAULT NOW()
);

-- Group Discussions
CREATE TABLE group_discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES study_groups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  discussion_type TEXT DEFAULT 'general' CHECK (discussion_type IN ('general', 'question', 'study_help', 'announcement')),
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  is_pinned BOOLEAN DEFAULT false,
  is_locked BOOLEAN DEFAULT false,
  reply_count INTEGER DEFAULT 0,
  last_activity TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Discussion Replies
CREATE TABLE discussion_replies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id UUID REFERENCES group_discussions(id) ON DELETE CASCADE,
  parent_reply_id UUID REFERENCES discussion_replies(id), -- for nested replies
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_solution BOOLEAN DEFAULT false, -- mark as helpful answer
  upvotes INTEGER DEFAULT 0,
  downvotes INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Group Challenges
CREATE TABLE group_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES study_groups(id) ON DELETE CASCADE,
  challenge_name TEXT NOT NULL,
  description TEXT,
  challenge_type TEXT NOT NULL CHECK (challenge_type IN ('study_race', 'quiz_battle', 'streak_challenge', 'collaborative_goal')),
  target_metric TEXT NOT NULL,
  target_value INTEGER NOT NULL,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  reward_xp INTEGER DEFAULT 0,
  reward_badge TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Group Challenge Participants
CREATE TABLE group_challenge_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID REFERENCES group_challenges(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  current_progress INTEGER DEFAULT 0,
  rank INTEGER,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP,
  joined_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(challenge_id, user_id)
);

-- Study Buddy Matching
CREATE TABLE study_buddy_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  target_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_focus TEXT,
  study_goals TEXT,
  preferred_schedule JSONB DEFAULT '{}',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
  message TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  responded_at TIMESTAMP,
  UNIQUE(requester_id, target_id)
);

-- Content Voting (for shared materials)
CREATE TABLE content_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type TEXT NOT NULL CHECK (content_type IN ('study_set', 'flashcard', 'discussion', 'reply')),
  content_id UUID NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  vote_type TEXT NOT NULL CHECK (vote_type IN ('upvote', 'downvote')),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(content_type, content_id, user_id)
);

-- Generate unique group codes
CREATE OR REPLACE FUNCTION generate_group_code() RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..6 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Trigger to generate group code
CREATE OR REPLACE FUNCTION set_group_code() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.group_code IS NULL THEN
    NEW.group_code := generate_group_code();
    -- Ensure uniqueness
    WHILE EXISTS (SELECT 1 FROM study_groups WHERE group_code = NEW.group_code) LOOP
      NEW.group_code := generate_group_code();
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_group_code
  BEFORE INSERT ON study_groups
  FOR EACH ROW
  EXECUTE FUNCTION set_group_code();

-- Indexes for performance
CREATE INDEX idx_study_groups_type_subject ON study_groups(group_type, subject_focus);
CREATE INDEX idx_group_memberships_user_group ON group_memberships(user_id, group_id);
CREATE INDEX idx_shared_study_sets_group ON shared_study_sets(group_id);
CREATE INDEX idx_group_study_sessions_group_active ON group_study_sessions(group_id, is_active);
CREATE INDEX idx_group_discussions_group_activity ON group_discussions(group_id, last_activity);
CREATE INDEX idx_discussion_replies_discussion ON discussion_replies(discussion_id);
CREATE INDEX idx_group_challenges_group_active ON group_challenges(group_id, is_active);

-- Row Level Security
ALTER TABLE study_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE shared_study_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE session_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE peer_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE discussion_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_buddy_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_votes ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Public groups visible to all" ON study_groups FOR SELECT USING (group_type = 'public' OR auth.uid() IN (SELECT user_id FROM group_memberships WHERE group_id = id));
CREATE POLICY "Group creators can manage groups" ON study_groups FOR ALL USING (auth.uid() = created_by);

CREATE POLICY "Members can view group memberships" ON group_memberships FOR SELECT USING (auth.uid() = user_id OR auth.uid() IN (SELECT user_id FROM group_memberships gm WHERE gm.group_id = group_id));
CREATE POLICY "Users can manage own membership" ON group_memberships FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Group members can view shared sets" ON shared_study_sets FOR SELECT USING (auth.uid() IN (SELECT user_id FROM group_memberships WHERE group_id = shared_study_sets.group_id));
CREATE POLICY "Users can share own sets" ON shared_study_sets FOR INSERT USING (auth.uid() = shared_by);

CREATE POLICY "Group members can view sessions" ON group_study_sessions FOR SELECT USING (auth.uid() IN (SELECT user_id FROM group_memberships WHERE group_id = group_study_sessions.group_id));
CREATE POLICY "Group members can create sessions" ON group_study_sessions FOR INSERT USING (auth.uid() IN (SELECT user_id FROM group_memberships WHERE group_id = group_id));

CREATE POLICY "Users can view own participation" ON session_participants FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own participation" ON session_participants FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Group members can view discussions" ON group_discussions FOR SELECT USING (auth.uid() IN (SELECT user_id FROM group_memberships WHERE group_id = group_discussions.group_id));
CREATE POLICY "Group members can create discussions" ON group_discussions FOR INSERT USING (auth.uid() IN (SELECT user_id FROM group_memberships WHERE group_id = group_id));

CREATE POLICY "Group members can view replies" ON discussion_replies FOR SELECT USING (auth.uid() IN (SELECT user_id FROM group_memberships gm JOIN group_discussions gd ON gm.group_id = gd.group_id WHERE gd.id = discussion_replies.discussion_id));
CREATE POLICY "Users can manage own replies" ON discussion_replies FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own buddy requests" ON study_buddy_requests FOR SELECT USING (auth.uid() = requester_id OR auth.uid() = target_id);
CREATE POLICY "Users can manage own buddy requests" ON study_buddy_requests FOR ALL USING (auth.uid() = requester_id);

CREATE POLICY "Users can view content votes" ON content_votes FOR SELECT USING (true);
CREATE POLICY "Users can manage own votes" ON content_votes FOR ALL USING (auth.uid() = user_id);
