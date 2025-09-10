-- Notification System Database Schema

-- Notification Types
CREATE TABLE notification_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE, -- 'church_analytics_request', 'study_reminder', 'achievement', etc.
  display_name TEXT NOT NULL,
  description TEXT,
  default_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- User Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  type_id UUID REFERENCES notification_types(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  action_url TEXT, -- Optional URL for action button
  action_label TEXT, -- Label for action button
  metadata JSONB, -- Additional data (church_id, request_id, etc.)
  is_read BOOLEAN DEFAULT false,
  is_dismissed BOOLEAN DEFAULT false,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  read_at TIMESTAMP,
  dismissed_at TIMESTAMP
);

-- Consent Requests (for church analytics)
CREATE TABLE consent_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id UUID REFERENCES churches(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  requested_by UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- Church admin who made the request
  request_type TEXT DEFAULT 'analytics_sharing' CHECK (request_type IN ('analytics_sharing', 'data_access', 'communication')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'denied', 'expired')),
  message TEXT, -- Custom message from church admin
  expires_at TIMESTAMP DEFAULT (NOW() + INTERVAL '30 days'),
  created_at TIMESTAMP DEFAULT NOW(),
  responded_at TIMESTAMP,
  UNIQUE(church_id, user_id, request_type)
);

-- User Notification Preferences
CREATE TABLE user_notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  type_id UUID REFERENCES notification_types(id) ON DELETE CASCADE,
  in_app_enabled BOOLEAN DEFAULT true,
  email_enabled BOOLEAN DEFAULT true,
  sms_enabled BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, type_id)
);

-- Notification Delivery Log
CREATE TABLE notification_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID REFERENCES notifications(id) ON DELETE CASCADE,
  delivery_method TEXT NOT NULL CHECK (delivery_method IN ('in_app', 'email', 'sms', 'push')),
  delivery_status TEXT DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'sent', 'delivered', 'failed', 'bounced')),
  recipient_address TEXT, -- Email address or phone number
  error_message TEXT,
  sent_at TIMESTAMP,
  delivered_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE notification_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_deliveries ENABLE ROW LEVEL SECURITY;

-- Public read access for notification types
CREATE POLICY "Public read access for notification_types" ON notification_types FOR SELECT USING (true);

-- Users can manage their own notifications
CREATE POLICY "Users can manage their notifications" ON notifications 
  FOR ALL USING (auth.uid() = user_id);

-- Consent request policies
CREATE POLICY "Users can view their consent requests" ON consent_requests 
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can respond to their consent requests" ON consent_requests 
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Church admins can create consent requests" ON consent_requests 
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM churches 
      WHERE churches.id = consent_requests.church_id 
      AND churches.admin_user_id = auth.uid()
    )
  );

CREATE POLICY "Church admins can view their church consent requests" ON consent_requests 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM churches 
      WHERE churches.id = consent_requests.church_id 
      AND churches.admin_user_id = auth.uid()
    )
  );

-- Users can manage their notification preferences
CREATE POLICY "Users can manage their notification preferences" ON user_notification_preferences 
  FOR ALL USING (auth.uid() = user_id);

-- Users can view their notification deliveries
CREATE POLICY "Users can view their notification deliveries" ON notification_deliveries 
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM notifications 
      WHERE notifications.id = notification_deliveries.notification_id 
      AND notifications.user_id = auth.uid()
    )
  );

-- Seed notification types
INSERT INTO notification_types (name, display_name, description, default_enabled) VALUES
('church_analytics_request', 'Church Analytics Request', 'Requests from church admins to share your Bible study analytics', true),
('study_reminder', 'Study Reminder', 'Reminders to continue your Bible study or curriculum learning', true),
('achievement_unlocked', 'Achievement Unlocked', 'Notifications when you unlock new achievements or milestones', true),
('study_streak', 'Study Streak', 'Notifications about your study streaks and goals', true),
('new_study_material', 'New Study Material', 'Notifications about new study sets or curriculum content', true),
('group_activity', 'Group Activity', 'Notifications about Bible study group activities and updates', true),
('exam_reminder', 'Exam Reminder', 'Reminders about upcoming exams and preparation deadlines', true),
('system_update', 'System Update', 'Important system updates and announcements', false);
