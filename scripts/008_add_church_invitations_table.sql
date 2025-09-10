-- Church Member Invitations Table
CREATE TABLE church_member_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  church_id UUID REFERENCES churches(id) ON DELETE CASCADE,
  invited_email TEXT NOT NULL,
  invited_by UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
  invitation_token UUID DEFAULT gen_random_uuid(),
  expires_at TIMESTAMP DEFAULT (NOW() + INTERVAL '7 days'),
  created_at TIMESTAMP DEFAULT NOW(),
  accepted_at TIMESTAMP,
  UNIQUE(church_id, invited_email)
);

-- Row Level Security
ALTER TABLE church_member_invitations ENABLE ROW LEVEL SECURITY;

-- Church admins can manage invitations for their church
CREATE POLICY "Church admins can manage invitations" ON church_member_invitations 
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM churches 
      WHERE churches.id = church_member_invitations.church_id 
      AND churches.admin_user_id = auth.uid()
    )
  );

-- Users can view invitations sent to their email
CREATE POLICY "Users can view their invitations" ON church_member_invitations 
  FOR SELECT USING (
    invited_email IN (
      SELECT email FROM auth.users WHERE id = auth.uid()
    )
  );
