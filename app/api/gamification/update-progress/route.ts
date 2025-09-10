import { createServerClient } from "@/lib/supabase/server"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { action, value = 1 } = await request.json()

    // Update user gamification stats
    const { data: userStats } = await supabase.from("user_gamification").select("*").eq("user_id", user.id).single()

    if (!userStats) {
      // Create initial gamification record
      await supabase.from("user_gamification").insert({
        user_id: user.id,
        total_points: 0,
        current_level: 1,
        study_streak: 0,
        longest_streak: 0,
      })
    }

    let pointsToAdd = 0
    const updates: any = { updated_at: new Date().toISOString() }

    // Calculate points based on action
    switch (action) {
      case "study_session":
        pointsToAdd = 10
        // Update study streak
        const today = new Date().toDateString()
        const lastStudyDate = userStats?.last_study_date ? new Date(userStats.last_study_date).toDateString() : null

        if (lastStudyDate !== today) {
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          const isConsecutive = lastStudyDate === yesterday.toDateString()

          updates.study_streak = isConsecutive ? (userStats?.study_streak || 0) + 1 : 1
          updates.longest_streak = Math.max(updates.study_streak, userStats?.longest_streak || 0)
          updates.last_study_date = new Date().toISOString().split("T")[0]
        }
        break
      case "flashcard_reviewed":
        pointsToAdd = 1 * value
        break
      case "quiz_completed":
        pointsToAdd = 15
        break
      case "perfect_score":
        pointsToAdd = 25
        break
      case "study_set_created":
        pointsToAdd = 20
        break
      default:
        pointsToAdd = 5
    }

    // Update total points and level
    const newTotalPoints = (userStats?.total_points || 0) + pointsToAdd
    const newLevel = Math.floor(newTotalPoints / 100) + 1

    updates.total_points = newTotalPoints
    updates.current_level = newLevel

    // Update user gamification record
    await supabase.from("user_gamification").upsert({
      user_id: user.id,
      ...updates,
    })

    // Check and update achievements
    await checkAchievements(supabase, user.id, action, value, updates)

    // Update leaderboard
    await updateLeaderboard(supabase, user.id, pointsToAdd)

    return NextResponse.json({
      success: true,
      pointsEarned: pointsToAdd,
      newLevel: newLevel > (userStats?.current_level || 1),
    })
  } catch (error) {
    console.error("Error updating gamification progress:", error)
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 })
  }
}

async function checkAchievements(supabase: any, userId: string, action: string, value: number, userStats: any) {
  // Get all achievements
  const { data: achievements } = await supabase.from("achievements").select("*")

  if (!achievements) return

  for (const achievement of achievements) {
    // Check if user already has this achievement
    const { data: userAchievement } = await supabase
      .from("user_achievements")
      .select("*")
      .eq("user_id", userId)
      .eq("achievement_id", achievement.id)
      .single()

    if (userAchievement?.is_completed) continue

    let progress = userAchievement?.progress || 0
    let shouldUpdate = false

    // Update progress based on achievement type
    switch (achievement.requirement_type) {
      case "study_days":
        if (action === "study_session") {
          progress = userStats.study_streak || 0
          shouldUpdate = true
        }
        break
      case "flashcards_reviewed":
        if (action === "flashcard_reviewed") {
          progress += value
          shouldUpdate = true
        }
        break
      case "quizzes_completed":
        if (action === "quiz_completed") {
          progress += 1
          shouldUpdate = true
        }
        break
      case "perfect_scores":
        if (action === "perfect_score") {
          progress += 1
          shouldUpdate = true
        }
        break
      case "study_sets_created":
        if (action === "study_set_created") {
          progress += 1
          shouldUpdate = true
        }
        break
      case "streak_days":
        progress = userStats.study_streak || 0
        shouldUpdate = true
        break
    }

    if (shouldUpdate) {
      const isCompleted = progress >= achievement.requirement_value

      await supabase.from("user_achievements").upsert({
        user_id: userId,
        achievement_id: achievement.id,
        progress: Math.min(progress, achievement.requirement_value),
        is_completed: isCompleted,
        ...(isCompleted && !userAchievement?.is_completed ? { earned_at: new Date().toISOString() } : {}),
      })
    }
  }
}

async function updateLeaderboard(supabase: any, userId: string, pointsToAdd: number) {
  const today = new Date()
  const weekStart = new Date(today.setDate(today.getDate() - today.getDay()))
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)

  // Update weekly leaderboard
  await supabase.from("leaderboard_entries").upsert(
    {
      user_id: userId,
      period_type: "weekly",
      period_start: weekStart.toISOString().split("T")[0],
      points: pointsToAdd,
    },
    {
      onConflict: "user_id,period_type,period_start",
      ignoreDuplicates: false,
    },
  )

  // Update monthly leaderboard
  await supabase.from("leaderboard_entries").upsert(
    {
      user_id: userId,
      period_type: "monthly",
      period_start: monthStart.toISOString().split("T")[0],
      points: pointsToAdd,
    },
    {
      onConflict: "user_id,period_type,period_start",
      ignoreDuplicates: false,
    },
  )
}
