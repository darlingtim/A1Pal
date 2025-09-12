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

    let xpEarned = 0
    let updatedProgress = {}

    // Calculate XP based on action
    switch (action) {
      case "study_session_completed":
        xpEarned = Math.min(data.duration_minutes * 2, 100) // 2 XP per minute, max 100
        break
      case "flashcard_reviewed":
        xpEarned = data.quality_rating >= 4 ? 5 : 2 // Bonus for good recall
        break
      case "quiz_completed":
        xpEarned = Math.round(data.score * 0.5) // 0.5 XP per percentage point
        if (data.score === 100) xpEarned += 25 // Perfect score bonus
        break
      case "achievement_unlocked":
        xpEarned = data.xp_reward || 0
        break
      default:
        xpEarned = 0
    }

    // Get current user progress
    const { data: currentProgress } = await supabase.from("user_progress").select("*").eq("user_id", user.id).single()

    if (!currentProgress) {
      // Create initial progress record
      const { data: newProgress } = await supabase
        .from("user_progress")
        .insert({
          user_id: user.id,
          total_xp: xpEarned,
          current_level: 1,
          xp_to_next_level: 100 - xpEarned,
        })
        .select()
        .single()

      updatedProgress = newProgress
    } else {
      // Update existing progress
      const newTotalXP = currentProgress.total_xp + xpEarned
      const newLevel = Math.floor(newTotalXP / 100) + 1
      const xpToNextLevel = newLevel * 100 - newTotalXP

      // Update specific metrics based on action
      const updates: any = {
        total_xp: newTotalXP,
        current_level: newLevel,
        xp_to_next_level: xpToNextLevel,
        updated_at: new Date().toISOString(),
      }

      if (action === "study_session_completed") {
        updates.total_study_time = currentProgress.total_study_time + data.duration_minutes

        // Update study streak
        const today = new Date().toISOString().split("T")[0]
        const { data: todayStreak } = await supabase
          .from("study_streaks")
          .select("*")
          .eq("user_id", user.id)
          .eq("streak_date", today)
          .single()

        if (!todayStreak) {
          // First study session today
          await supabase.from("study_streaks").insert({
            user_id: user.id,
            streak_date: today,
            study_minutes: data.duration_minutes,
            xp_earned: xpEarned,
          })

          // Check if this continues a streak
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          const yesterdayStr = yesterday.toISOString().split("T")[0]

          const { data: yesterdayStreak } = await supabase
            .from("study_streaks")
            .select("*")
            .eq("user_id", user.id)
            .eq("streak_date", yesterdayStr)
            .single()

          if (yesterdayStreak) {
            updates.study_streak_days = currentProgress.study_streak_days + 1
          } else {
            updates.study_streak_days = 1 // Reset streak
          }

          updates.longest_streak = Math.max(updates.study_streak_days, currentProgress.longest_streak)
        }
      }

      if (action === "flashcard_reviewed") {
        updates.cards_reviewed = currentProgress.cards_reviewed + 1
      }

      if (action === "quiz_completed") {
        updates.quizzes_completed = currentProgress.quizzes_completed + 1
        if (data.score === 100) {
          updates.perfect_scores = currentProgress.perfect_scores + 1
        }
      }

      const { data: updated } = await supabase
        .from("user_progress")
        .update(updates)
        .eq("user_id", user.id)
        .select()
        .single()

      updatedProgress = updated
    }

    // Check for new achievements
    const newAchievements = await checkAchievements(supabase, user.id, updatedProgress)

    // Update challenge progress
    await updateChallengeProgress(supabase, user.id, action, data)

    // Update study pet
    await updateStudyPet(supabase, user.id, action, data)

    return NextResponse.json({
      progress: updatedProgress,
      xp_earned: xpEarned,
      new_achievements: newAchievements,
      message: "Progress updated successfully",
    })
  } catch (error) {
    console.error("Gamification update error:", error)
    return NextResponse.json({ error: "Failed to update progress" }, { status: 500 })
  }
}

async function checkAchievements(supabase: any, userId: string, progress: any) {
  const { data: allAchievements } = await supabase.from("achievements").select("*").eq("is_active", true)

  const { data: userAchievements } = await supabase
    .from("user_achievements")
    .select("achievement_id")
    .eq("user_id", userId)

  const unlockedIds = new Set(userAchievements?.map((ua: any) => ua.achievement_id) || [])
  const newAchievements = []

  for (const achievement of allAchievements || []) {
    if (unlockedIds.has(achievement.id)) continue

    let unlocked = false
    const req = achievement.requirements

    // Check achievement requirements
    if (req.study_sessions && progress.total_study_time >= req.study_sessions * 25) unlocked = true
    if (req.cards_in_session && progress.cards_reviewed >= req.cards_in_session) unlocked = true
    if (req.consecutive_days && progress.study_streak_days >= req.consecutive_days) unlocked = true
    if (req.perfect_quiz && progress.perfect_scores >= req.perfect_quiz) unlocked = true
    if (req.total_study_hours && progress.total_study_time >= req.total_study_hours * 60) unlocked = true
    if (req.level && progress.current_level >= req.level) unlocked = true
    if (req.exam_passes && progress.perfect_scores >= req.exam_passes) unlocked = true

    if (unlocked) {
      await supabase.from("user_achievements").insert({
        user_id: userId,
        achievement_id: achievement.id,
      })

      newAchievements.push(achievement)

      // Award XP for achievement
      if (achievement.xp_reward > 0) {
        await supabase
          .from("user_progress")
          .update({
            total_xp: progress.total_xp + achievement.xp_reward,
          })
          .eq("user_id", userId)
      }
    }
  }

  return newAchievements
}

async function updateChallengeProgress(supabase: any, userId: string, action: string, data: any) {
  const { data: activeChallenges } = await supabase
    .from("study_challenges")
    .select("*")
    .eq("is_active", true)
    .gte("end_date", new Date().toISOString().split("T")[0])

  for (const challenge of activeChallenges || []) {
    let progressIncrement = 0

    switch (challenge.target_metric) {
      case "cards_reviewed":
        if (action === "flashcard_reviewed") progressIncrement = 1
        break
      case "study_time":
        if (action === "study_session_completed") progressIncrement = data.duration_minutes
        break
      case "quiz_score":
        if (action === "quiz_completed" && data.score >= 80) progressIncrement = 1
        break
      case "streak":
        if (action === "study_session_completed") progressIncrement = 1
        break
    }

    if (progressIncrement > 0) {
      await supabase
        .from("user_challenge_progress")
        .upsert({
          user_id: userId,
          challenge_id: challenge.id,
          current_progress: supabase.raw(`COALESCE(current_progress, 0) + ${progressIncrement}`),
        })
        .select()
    }
  }
}

async function updateStudyPet(supabase: any, userId: string, action: string, data: any) {
  const { data: pet } = await supabase.from("study_pets").select("*").eq("user_id", userId).single()

  if (!pet) {
    // Create initial pet
    await supabase.from("study_pets").insert({
      user_id: userId,
      pet_name: "StudyBuddy",
      pet_type: "owl",
      level: 1,
      happiness: 60,
      energy: 80,
    })
    return
  }

  const updates: any = {}

  // Update pet based on study activity
  if (action === "study_session_completed") {
    updates.happiness = Math.min(100, pet.happiness + Math.floor(data.duration_minutes / 5))
    updates.energy = Math.min(100, pet.energy + Math.floor(data.duration_minutes / 10))
  }

  if (action === "quiz_completed" && data.score >= 80) {
    updates.happiness = Math.min(100, pet.happiness + 10)
  }

  // Pet level progression
  const totalXP = data.total_xp || 0
  const newPetLevel = Math.floor(totalXP / 500) + 1
  if (newPetLevel > pet.level) {
    updates.level = newPetLevel
    updates.evolution_stage = Math.min(5, Math.floor(newPetLevel / 10) + 1)
  }

  // Decay happiness and energy over time
  const lastUpdate = new Date(pet.updated_at)
  const now = new Date()
  const hoursSinceUpdate = (now.getTime() - lastUpdate.getTime()) / (1000 * 60 * 60)

  if (hoursSinceUpdate > 24) {
    updates.happiness = Math.max(0, pet.happiness - Math.floor(hoursSinceUpdate / 24) * 5)
    updates.energy = Math.max(0, pet.energy - Math.floor(hoursSinceUpdate / 24) * 10)
  }

  if (Object.keys(updates).length > 0) {
    updates.updated_at = new Date().toISOString()
    await supabase.from("study_pets").update(updates).eq("user_id", userId)
  }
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

    // Fetch all gamification data
    const [progressResult, achievementsResult, userAchievementsResult, leaderboardResult, challengesResult, petResult] =
      await Promise.all([
        supabase.from("user_progress").select("*").eq("user_id", user.id).single(),
        supabase.from("achievements").select("*").eq("is_active", true),
        supabase.from("user_achievements").select("*, achievements(*)").eq("user_id", user.id),
        supabase.from("leaderboard_entries").select("*").eq("leaderboard_id", "global-xp").order("rank").limit(10),
        supabase
          .from("study_challenges")
          .select("*, user_challenge_progress(*)")
          .eq("is_active", true)
          .gte("end_date", new Date().toISOString().split("T")[0]),
        supabase.from("study_pets").select("*").eq("user_id", user.id).single(),
      ])

    return NextResponse.json({
      progress: progressResult.data || {
        total_xp: 0,
        current_level: 1,
        xp_to_next_level: 100,
        study_streak_days: 0,
        longest_streak: 0,
        total_study_time: 0,
        cards_reviewed: 0,
        quizzes_completed: 0,
        perfect_scores: 0,
      },
      achievements: achievementsResult.data || [],
      userAchievements: userAchievementsResult.data || [],
      leaderboard: leaderboardResult.data || [],
      challenges: challengesResult.data || [],
      pet: petResult.data || {
        pet_name: "StudyBuddy",
        pet_type: "owl",
        level: 1,
        happiness: 50,
        energy: 100,
        evolution_stage: 1,
        accessories: [],
      },
    })
  } catch (error) {
    console.error("Error fetching gamification data:", error)
    return NextResponse.json({ error: "Failed to fetch gamification data" }, { status: 500 })
  }
}
