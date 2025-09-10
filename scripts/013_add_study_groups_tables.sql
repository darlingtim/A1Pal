-- Study Groups and Collaboration Tables
-- Study groups for collaborative learning
CREATE TABLE study_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  group_code TEXT UNIQUE NOT NULL,
  creator_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id UUID REFERENCES subjects(id),
  exam_focus TEXT CHECK (exam_focus IN ('WAEC', 'NECO', 'JAMB', 'COMMON_ENTRANCE', 'POST_UTME', 'GENERAL')),
  max_members INTEGER DEFAULT 20,
  is_public BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  meeting_schedule JSONB, -- {"day": "Monday", "time": "19:00", "timezone": "Africa/Lagos"}
  study_goals TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Study group memberships
CREATE TABLE study_group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES study_groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'moderator', 'member')) DEFAULT 'member',
  joined_at TIMESTAMP DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true,
  contribution_score INTEGER DEFAULT 0,
  last_active TIMESTAMP DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- Shared study sets within groups
CREATE TABLE group_study_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES study_groups(id) ON DELETE CASCADE,
  study_set_id UUID REFERENCES study_sets(id) ON DELETE CASCADE,
  shared_by UUID REFERENCES auth.users(id),
  shared_at TIMESTAMP DEFAULT NOW(),
  is_featured BOOLEAN DEFAULT false,
  upvotes INTEGER DEFAULT 0,
  downvotes INTEGER DEFAULT 0,
  UNIQUE(group_id, study_set_id)
);

-- Group discussions and messages
CREATE TABLE group_discussions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES study_groups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  created_by UUID REFERENCES auth.users(id),
  is_pinned BOOLEAN DEFAULT false,
  is_locked BOOLEAN DEFAULT false,
  tags TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Discussion messages
CREATE TABLE discussion_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discussion_id UUID REFERENCES group_discussions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  message_type TEXT CHECK (message_type IN ('text', 'image', 'file', 'study_set', 'quiz_result')) DEFAULT 'text',
  attachments JSONB,
  reply_to UUID REFERENCES discussion_messages(id),
  is_edited BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Group challenges and competitions
CREATE TABLE group_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES study_groups(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  challenge_type TEXT CHECK (challenge_type IN ('quiz_competition', 'study_streak', 'flashcard_mastery', 'collaborative_goal')) NOT NULL,
  start_date TIMESTAMP NOT NULL,
  end_date TIMESTAMP NOT NULL,
  rules JSONB,
  prizes JSONB,
  is_active BOOLEAN DEFAULT true,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Group challenge participation
CREATE TABLE group_challenge_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID REFERENCES group_challenges(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  score INTEGER DEFAULT 0,
  progress JSONB,
  rank INTEGER,
  joined_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(challenge_id, user_id)
);

-- Peer review system for study materials
CREATE TABLE peer_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  study_set_id UUID REFERENCES study_sets(id) ON DELETE CASCADE,
  reviewer_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  suggestions JSONB,
  is_helpful BOOLEAN,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Study buddy matching
CREATE TABLE study_buddy_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  target_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_preferences TEXT[],
  study_schedule JSONB,
  message TEXT,
  status TEXT CHECK (status IN ('pending', 'accepted', 'declined', 'cancelled')) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW(),
  responded_at TIMESTAMP
);

-- Study sessions between buddies
CREATE TABLE buddy_study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buddy1_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  buddy2_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_type TEXT CHECK (session_type IN ('virtual_meeting', 'shared_study', 'quiz_battle', 'peer_teaching')),
  scheduled_time TIMESTAMP,
  duration_minutes INTEGER,
  topics TEXT[],
  notes TEXT,
  rating_buddy1 INTEGER CHECK (rating_buddy1 >= 1 AND rating_buddy1 <= 5),
  rating_buddy2 INTEGER CHECK (rating_buddy2 >= 1 AND rating_buddy2 <= 5),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Generate random group codes
CREATE OR REPLACE FUNCTION generate_group_code() RETURNS TEXT AS $$
BEGIN
  RETURN upper(substring(md5(random()::text) from 1 for 8));
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate group codes
CREATE OR REPLACE FUNCTION set_group_code() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.group_code IS NULL THEN
    NEW.group_code := generate_group_code();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_group_code
  BEFORE INSERT ON study_groups
  FOR EACH ROW EXECUTE FUNCTION set_group_code();

-- Enable RLS
ALTER TABLE study_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_study_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_discussions ENABLE ROW LEVEL SECURITY;
ALTER TABLE discussion_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE group_challenge_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE peer_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_buddy_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE buddy_study_sessions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Study groups: public groups visible to all, private groups only to members
CREATE POLICY "Public study groups are viewable by everyone" ON study_groups 
  FOR SELECT USING (is_public = true OR auth.uid() IN (SELECT user_id FROM study_group_members WHERE group_id = id));

CREATE POLICY "Users can create study groups" ON study_groups 
  FOR INSERT WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Group creators and admins can update groups" ON study_groups 
  FOR UPDATE USING (
    auth.uid() = creator_id OR 
    auth.uid() IN (SELECT user_id FROM study_group_members WHERE group_id = id AND role IN ('admin', 'moderator'))
  );

-- Study group members
CREATE POLICY "Group members can view membership" ON study_group_members 
  FOR SELECT USING (
    auth.uid() = user_id OR 
    auth.uid() IN (SELECT user_id FROM study_group_members sgm WHERE sgm.group_id = group_id)
  );

CREATE POLICY "Users can join groups" ON study_group_members 
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Members can update their own membership" ON study_group_members 
  FOR UPDATE USING (auth.uid() = user_id);

-- Group discussions and messages
CREATE POLICY "Group members can view discussions" ON group_discussions 
  FOR SELECT USING (auth.uid() IN (SELECT user_id FROM study_group_members WHERE group_id = group_discussions.group_id));

CREATE POLICY "Group members can create discussions" ON group_discussions 
  FOR INSERT WITH CHECK (
    auth.uid() = created_by AND 
    auth.uid() IN (SELECT user_id FROM study_group_members WHERE group_id = group_discussions.group_id)
  );

CREATE POLICY "Group members can view messages" ON discussion_messages 
  FOR SELECT USING (
    auth.uid() IN (
      SELECT sgm.user_id FROM study_group_members sgm 
      JOIN group_discussions gd ON gd.group_id = sgm.group_id 
      WHERE gd.id = discussion_messages.discussion_id
    )
  );

CREATE POLICY "Group members can send messages" ON discussion_messages 
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND 
    auth.uid() IN (
      SELECT sgm.user_id FROM study_group_members sgm 
      JOIN group_discussions gd ON gd.group_id = sgm.group_id 
      WHERE gd.id = discussion_messages.discussion_id
    )
  );

-- Other policies follow similar patterns...
CREATE POLICY "Users can manage their own reviews" ON peer_reviews FOR ALL USING (auth.uid() = reviewer_id);
CREATE POLICY "Users can manage their buddy requests" ON study_buddy_requests FOR ALL USING (auth.uid() = requester_id OR auth.uid() = target_id);
CREATE POLICY "Users can manage their buddy sessions" ON buddy_study_sessions FOR ALL USING (auth.uid() = buddy1_id OR auth.uid() = buddy2_id);

-- Indexes for performance
CREATE INDEX idx_study_groups_public ON study_groups(is_public, is_active);
CREATE INDEX idx_group_members_user_group ON study_group_members(user_id, group_id);
CREATE INDEX idx_group_discussions_group ON group_discussions(group_id, created_at);
CREATE INDEX idx_discussion_messages_discussion ON discussion_messages(discussion_id, created_at);
CREATE INDEX idx_buddy_requests_status ON study_buddy_requests(status, created_at);
