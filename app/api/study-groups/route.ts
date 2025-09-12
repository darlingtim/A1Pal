import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { action, data } = await request.json()

    switch (action) {
      case "create_group":
        return await createStudyGroup(supabase, user.id, data)
      case "join_group":
        return await joinStudyGroup(supabase, user.id, data.group_id)
      case "leave_group":
        return await leaveStudyGroup(supabase, user.id, data.group_id)
      case "create_session":
        return await createStudySession(supabase, user.id, data)
      case "join_session":
        return await joinStudySession(supabase, user.id, data.session_id)
      case "create_discussion":
        return await createDiscussion(supabase, user.id, data)
      case "send_buddy_request":
        return await sendBuddyRequest(supabase, user.id, data)
      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }
  } catch (error) {
    console.error("Study groups API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function createStudyGroup(supabase: any, userId: string, groupData: any) {
  const { data: group, error } = await supabase
    .from("study_groups")
    .insert({
      ...groupData,
      created_by: userId,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: "Failed to create group" }, { status: 500 })
  }

  // Add creator as admin member
  await supabase.from("group_memberships").insert({
    group_id: group.id,
    user_id: userId,
    role: "admin",
  })

  return NextResponse.json({ group, message: "Study group created successfully" })
}

async function joinStudyGroup(supabase: any, userId: string, groupId: string) {
  // Check if group exists and has space
  const { data: group } = await supabase.from("study_groups").select("*").eq("id", groupId).single()

  if (!group) {
    return NextResponse.json({ error: "Group not found" }, { status: 404 })
  }

  if (group.current_members >= group.max_members) {
    return NextResponse.json({ error: "Group is full" }, { status: 400 })
  }

  // Check if already a member
  const { data: existingMembership } = await supabase
    .from("group_memberships")
    .select("*")
    .eq("group_id", groupId)
    .eq("user_id", userId)
    .single()

  if (existingMembership) {
    return NextResponse.json({ error: "Already a member of this group" }, { status: 400 })
  }

  // Add membership
  const { error } = await supabase.from("group_memberships").insert({
    group_id: groupId,
    user_id: userId,
    role: "member",
  })

  if (error) {
    return NextResponse.json({ error: "Failed to join group" }, { status: 500 })
  }

  // Update member count
  await supabase
    .from("study_groups")
    .update({ current_members: group.current_members + 1 })
    .eq("id", groupId)

  return NextResponse.json({ message: "Successfully joined group" })
}

async function leaveStudyGroup(supabase: any, userId: string, groupId: string) {
  // Remove membership
  const { error } = await supabase.from("group_memberships").delete().eq("group_id", groupId).eq("user_id", userId)

  if (error) {
    return NextResponse.json({ error: "Failed to leave group" }, { status: 500 })
  }

  // Update member count
  const { data: group } = await supabase.from("study_groups").select("current_members").eq("id", groupId).single()
  if (group) {
    await supabase
      .from("study_groups")
      .update({ current_members: Math.max(0, group.current_members - 1) })
      .eq("id", groupId)
  }

  return NextResponse.json({ message: "Successfully left group" })
}

async function createStudySession(supabase: any, userId: string, sessionData: any) {
  // Verify user is member of the group
  const { data: membership } = await supabase
    .from("group_memberships")
    .select("*")
    .eq("group_id", sessionData.group_id)
    .eq("user_id", userId)
    .single()

  if (!membership) {
    return NextResponse.json({ error: "Not a member of this group" }, { status: 403 })
  }

  const { data: session, error } = await supabase
    .from("group_study_sessions")
    .insert({
      ...sessionData,
      created_by: userId,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 })
  }

  return NextResponse.json({ session, message: "Study session created successfully" })
}

async function joinStudySession(supabase: any, userId: string, sessionId: string) {
  // Check if session exists and has space
  const { data: session } = await supabase.from("group_study_sessions").select("*").eq("id", sessionId).single()

  if (!session) {
    return NextResponse.json({ error: "Session not found" }, { status: 404 })
  }

  if (session.current_participants >= session.max_participants) {
    return NextResponse.json({ error: "Session is full" }, { status: 400 })
  }

  // Verify user is member of the group
  const { data: membership } = await supabase
    .from("group_memberships")
    .select("*")
    .eq("group_id", session.group_id)
    .eq("user_id", userId)
    .single()

  if (!membership) {
    return NextResponse.json({ error: "Not a member of this group" }, { status: 403 })
  }

  // Add participant
  const { error } = await supabase.from("session_participants").insert({
    session_id: sessionId,
    user_id: userId,
  })

  if (error) {
    return NextResponse.json({ error: "Failed to join session" }, { status: 500 })
  }

  // Update participant count
  await supabase
    .from("group_study_sessions")
    .update({ current_participants: session.current_participants + 1 })
    .eq("id", sessionId)

  return NextResponse.json({ message: "Successfully joined session" })
}

async function createDiscussion(supabase: any, userId: string, discussionData: any) {
  // Verify user is member of the group
  const { data: membership } = await supabase
    .from("group_memberships")
    .select("*")
    .eq("group_id", discussionData.group_id)
    .eq("user_id", userId)
    .single()

  if (!membership) {
    return NextResponse.json({ error: "Not a member of this group" }, { status: 403 })
  }

  const { data: discussion, error } = await supabase
    .from("group_discussions")
    .insert({
      ...discussionData,
      created_by: userId,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: "Failed to create discussion" }, { status: 500 })
  }

  return NextResponse.json({ discussion, message: "Discussion created successfully" })
}

async function sendBuddyRequest(supabase: any, userId: string, requestData: any) {
  const { data: request, error } = await supabase
    .from("study_buddy_requests")
    .insert({
      requester_id: userId,
      target_id: requestData.target_id,
      subject_focus: requestData.subject_focus,
      study_goals: requestData.study_goals,
      message: requestData.message,
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: "Failed to send buddy request" }, { status: 500 })
  }

  return NextResponse.json({ request, message: "Buddy request sent successfully" })
}

export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const url = new URL(request.url)
    const type = url.searchParams.get("type")

    switch (type) {
      case "user_groups":
        return await getUserGroups(supabase, user.id)
      case "available_groups":
        return await getAvailableGroups(supabase, user.id)
      case "group_sessions":
        return await getGroupSessions(supabase, user.id)
      case "discussions":
        return await getDiscussions(supabase, user.id)
      case "study_buddies":
        return await getStudyBuddies(supabase, user.id)
      default:
        return await getAllStudyGroupsData(supabase, user.id)
    }
  } catch (error) {
    console.error("Error fetching study groups data:", error)
    return NextResponse.json({ error: "Failed to fetch data" }, { status: 500 })
  }
}

async function getUserGroups(supabase: any, userId: string) {
  const { data: groups } = await supabase
    .from("group_memberships")
    .select(`
      role,
      study_groups (
        id,
        name,
        description,
        group_type,
        subject_focus,
        exam_target,
        current_members,
        max_members,
        group_code,
        created_by,
        created_at
      )
    `)
    .eq("user_id", userId)
    .eq("is_active", true)

  const userGroups =
    groups?.map((membership: any) => ({
      ...membership.study_groups,
      member_role: membership.role,
    })) || []

  return NextResponse.json({ userGroups })
}

async function getAvailableGroups(supabase: any, userId: string) {
  // Get groups user is not already a member of
  const { data: userGroupIds } = await supabase
    .from("group_memberships")
    .select("group_id")
    .eq("user_id", userId)
    .eq("is_active", true)

  const excludeIds = userGroupIds?.map((m: any) => m.group_id) || []

  let query = supabase
    .from("study_groups")
    .select("*")
    .eq("is_active", true)
    .in("group_type", ["public", "invite_only"])

  if (excludeIds.length > 0) {
    query = query.not("id", "in", `(${excludeIds.join(",")})`)
  }

  const { data: availableGroups } = await query.limit(20)

  return NextResponse.json({ availableGroups: availableGroups || [] })
}

async function getGroupSessions(supabase: any, userId: string) {
  const { data: sessions } = await supabase
    .from("group_study_sessions")
    .select(`
      *,
      study_groups!inner (
        id,
        name,
        group_memberships!inner (
          user_id
        )
      )
    `)
    .eq("study_groups.group_memberships.user_id", userId)
    .eq("is_active", true)
    .gte("scheduled_start", new Date().toISOString())
    .order("scheduled_start")

  return NextResponse.json({ groupSessions: sessions || [] })
}

async function getDiscussions(supabase: any, userId: string) {
  const { data: discussions } = await supabase
    .from("group_discussions")
    .select(`
      *,
      study_groups!inner (
        id,
        name,
        group_memberships!inner (
          user_id
        )
      )
    `)
    .eq("study_groups.group_memberships.user_id", userId)
    .order("last_activity", { ascending: false })
    .limit(20)

  return NextResponse.json({ discussions: discussions || [] })
}

async function getStudyBuddies(supabase: any, userId: string) {
  // This would typically use a more sophisticated matching algorithm
  // For now, return users with similar study interests
  const { data: buddies } = await supabase.from("profiles").select("*").neq("id", userId).limit(10)

  const studyBuddies =
    buddies?.map((buddy: any) => ({
      id: buddy.id,
      name: buddy.full_name || "Anonymous User",
      subject_focus: "Mathematics", // Would come from user preferences
      study_goals: "Preparing for JAMB 2024",
      compatibility_score: Math.floor(Math.random() * 40) + 60, // Mock compatibility
      avatar: buddy.avatar_url,
    })) || []

  return NextResponse.json({ studyBuddies })
}

async function getAllStudyGroupsData(supabase: any, userId: string) {
  const [userGroupsRes, availableGroupsRes, sessionsRes, discussionsRes, buddiesRes] = await Promise.all([
    getUserGroups(supabase, userId),
    getAvailableGroups(supabase, userId),
    getGroupSessions(supabase, userId),
    getDiscussions(supabase, userId),
    getStudyBuddies(supabase, userId),
  ])

  const userGroups = await userGroupsRes.json()
  const availableGroups = await availableGroupsRes.json()
  const sessions = await sessionsRes.json()
  const discussions = await discussionsRes.json()
  const buddies = await buddiesRes.json()

  return NextResponse.json({
    userGroups: userGroups.userGroups,
    availableGroups: availableGroups.availableGroups,
    groupSessions: sessions.groupSessions,
    discussions: discussions.discussions,
    studyBuddies: buddies.studyBuddies,
  })
}
