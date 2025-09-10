-- Bible Study System Database Schema
-- Supports chapter-by-chapter Bible study with church analytics

-- Bible Books
CREATE TABLE bible_books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL, -- 'Genesis', 'Matthew', etc.
  abbreviation TEXT NOT NULL, -- 'Gen', 'Matt', etc.
  testament TEXT NOT NULL CHECK (testament IN ('Old', 'New')),
  book_number INTEGER NOT NULL, -- Order in the Bible (1-66)
  chapter_count INTEGER NOT NULL,
  author TEXT,
  theme TEXT,
  key_verse TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Bible Chapters
CREATE TABLE bible_chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  book_id UUID REFERENCES bible_books(id) ON DELETE CASCADE,
  chapter_number INTEGER NOT NULL,
  title TEXT, -- Optional chapter title
  summary TEXT, -- Chapter summary
  key_themes TEXT[], -- Main themes in this chapter
  verse_count INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(book_id, chapter_number)
);

-- Bible Verses
CREATE TABLE bible_verses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID REFERENCES bible_chapters(id) ON DELETE CASCADE,
  verse_number INTEGER NOT NULL,
  text TEXT NOT NULL, -- The actual verse text
  version TEXT DEFAULT 'KJV', -- Bible version (KJV, NIV, ESV, etc.)
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(chapter_id, verse_number, version)
);

-- Bible Study Topics (for thematic studies)
CREATE TABLE bible_study_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL, -- 'Faith', 'Love', 'Prayer', etc.
  description TEXT,
  related_verses UUID[], -- Array of verse IDs
  difficulty_level INTEGER DEFAULT 1, -- 1-5 scale
  estimated_study_time INTEGER DEFAULT 30, -- minutes
  created_at TIMESTAMP DEFAULT NOW()
);

-- Churches (for admin analytics)
CREATE TABLE churches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  denomination TEXT,
  address TEXT,
  pastor_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  admin_user_id UUID REFERENCES auth.users(id), -- Church admin
  created_at TIMESTAMP DEFAULT NOW()
);

-- Church Members
CREATE TABLE church_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  church_id UUID REFERENCES churches(id) ON DELETE CASCADE,
  member_name TEXT NOT NULL,
  member_email TEXT,
  member_phone TEXT,
  join_date DATE DEFAULT CURRENT_DATE,
  is_active BOOLEAN DEFAULT true,
  analytics_consent BOOLEAN DEFAULT false, -- Consent for sharing analytics
  consent_date TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, church_id)
);

-- User Bible Study Progress
CREATE TABLE user_bible_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES bible_chapters(id) ON DELETE CASCADE,
  study_date DATE DEFAULT CURRENT_DATE,
  completion_status TEXT DEFAULT 'not_started' CHECK (completion_status IN ('not_started', 'in_progress', 'completed', 'reviewed')),
  study_duration INTEGER, -- minutes spent studying
  comprehension_score INTEGER, -- 0-100 based on quiz results
  notes TEXT, -- Personal study notes
  favorite_verses UUID[], -- Array of verse IDs marked as favorites
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, chapter_id)
);

-- Bible Study Sessions (detailed tracking)
CREATE TABLE bible_study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES bible_chapters(id),
  topic_id UUID REFERENCES bible_study_topics(id),
  session_type TEXT DEFAULT 'chapter' CHECK (session_type IN ('chapter', 'topic', 'verse', 'devotional')),
  start_time TIMESTAMP DEFAULT NOW(),
  end_time TIMESTAMP,
  verses_read UUID[], -- Array of verse IDs read in this session
  flashcards_reviewed INTEGER DEFAULT 0,
  quiz_score INTEGER, -- If quiz was taken
  reflection_notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Bible Study Groups (for group studies)
CREATE TABLE bible_study_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id UUID REFERENCES churches(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  leader_user_id UUID REFERENCES auth.users(id),
  current_study_plan JSONB, -- Study schedule and progress
  meeting_schedule TEXT, -- 'Weekly Sunday 6PM', etc.
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Bible Study Group Members
CREATE TABLE bible_study_group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES bible_study_groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_date DATE DEFAULT CURRENT_DATE,
  role TEXT DEFAULT 'member' CHECK (role IN ('leader', 'co_leader', 'member')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- Enhanced study sets for Bible content
ALTER TABLE study_sets ADD COLUMN IF NOT EXISTS bible_chapter_id UUID REFERENCES bible_chapters(id);
ALTER TABLE study_sets ADD COLUMN IF NOT EXISTS bible_topic_id UUID REFERENCES bible_study_topics(id);
ALTER TABLE study_sets ADD COLUMN IF NOT EXISTS bible_verses UUID[]; -- Array of verse IDs

-- Row Level Security
ALTER TABLE bible_books ENABLE ROW LEVEL SECURITY;
ALTER TABLE bible_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE bible_verses ENABLE ROW LEVEL SECURITY;
ALTER TABLE bible_study_topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE churches ENABLE ROW LEVEL SECURITY;
ALTER TABLE church_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_bible_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE bible_study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE bible_study_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE bible_study_group_members ENABLE ROW LEVEL SECURITY;

-- Public read access for Bible content
CREATE POLICY "Public read access for bible_books" ON bible_books FOR SELECT USING (true);
CREATE POLICY "Public read access for bible_chapters" ON bible_chapters FOR SELECT USING (true);
CREATE POLICY "Public read access for bible_verses" ON bible_verses FOR SELECT USING (true);
CREATE POLICY "Public read access for bible_study_topics" ON bible_study_topics FOR SELECT USING (true);

-- Church admin access
CREATE POLICY "Church admins can manage their church" ON churches 
  FOR ALL USING (auth.uid() = admin_user_id);

CREATE POLICY "Church admins can view their members" ON church_members 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM churches 
      WHERE churches.id = church_members.church_id 
      AND churches.admin_user_id = auth.uid()
    )
  );

CREATE POLICY "Users can manage their church membership" ON church_members 
  FOR ALL USING (auth.uid() = user_id);

-- User-specific Bible study data
CREATE POLICY "Users can manage their Bible progress" ON user_bible_progress 
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their Bible study sessions" ON bible_study_sessions 
  FOR ALL USING (auth.uid() = user_id);

-- Bible study groups
CREATE POLICY "Group members can view their groups" ON bible_study_groups 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM bible_study_group_members 
      WHERE bible_study_group_members.group_id = bible_study_groups.id 
      AND bible_study_group_members.user_id = auth.uid()
    )
  );

CREATE POLICY "Group leaders can manage their groups" ON bible_study_groups 
  FOR ALL USING (auth.uid() = leader_user_id);

CREATE POLICY "Users can manage their group memberships" ON bible_study_group_members 
  FOR ALL USING (auth.uid() = user_id);
