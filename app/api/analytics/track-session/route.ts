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

    const sessionData = await request.json()

    // Insert study session
    const { data: session, error } = await supabase
      .from("study_sessions")
      .insert({
        user_id: user.id,
        study_set_id: sessionData.study_set_id,
        session_type: sessionData.session_type,
        start_time: sessionData.start_time,
        end_time: sessionData.end_time,
        duration_minutes: sessionData.duration_minutes,
        cards_reviewed: sessionData.cards_reviewed,
        correct_answers: sessionData.correct_answers,
        total_questions: sessionData.total_questions,
        accuracy_percentage: sessionData.accuracy_percentage,
        difficulty_level: sessionData.difficulty_level,
        focus_score: sessionData.focus_score,
      })
      .select()
      .single()

    if (error) throw error

    // Update performance patterns
    await updatePerformancePatterns(supabase, user.id, sessionData)

    // Update learning velocity
    await updateLearningVelocity(supabase, user.id, sessionData)

    // Analyze for knowledge gaps
    await analyzeKnowledgeGaps(supabase, user.id, sessionData)

    // Generate recommendations
    await generateRecommendations(supabase, user.id, sessionData)

    return NextResponse.json({ success: true, session })
  } catch (error) {
    console.error("Error tracking session:", error)
    return NextResponse.json({ error: "Failed to track session" }, { status: 500 })
  }
}

async function updatePerformancePatterns(supabase: any, userId: string, sessionData: any) {
  const startTime = new Date(sessionData.start_time)
  const hour = startTime.getHours()
  const dayOfWeek = startTime.getDay()

  const timeOfDay = hour < 6 ? "night" : hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"
  const dayName = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][dayOfWeek]

  const patterns = [
    { type: "time_of_day", value: timeOfDay },
    { type: "day_of_week", value: dayName },
    { type: "session_length", value: sessionData.duration_minutes > 30 ? "long" : "short" },
  ]

  for (const pattern of patterns) {
    await supabase.from("performance_patterns").upsert(
      {
        user_id: userId,
        pattern_type: pattern.type,
        pattern_value: pattern.value,
        performance_score: sessionData.accuracy_percentage,
        session_count: 1,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id,pattern_type,pattern_value",
      },
    )
  }
}

async function updateLearningVelocity(supabase: any, userId: string, sessionData: any) {
  // This would be more sophisticated in a real implementation
  // For now, we'll create a simple velocity tracking
  const masteryIncrease = (sessionData.accuracy_percentage / 100) * 0.1 // 10% of accuracy as mastery increase

  await supabase.from("learning_velocity").upsert({
    user_id: userId,
    subject_id: null, // Would be derived from study set
    topic_name: `Session ${Date.now()}`, // Would be actual topic
    mastery_level: masteryIncrease,
    retention_rate: sessionData.accuracy_percentage / 100,
    last_reviewed: new Date().toISOString(),
    review_count: 1,
    updated_at: new Date().toISOString(),
  })
}

async function analyzeKnowledgeGaps(supabase: any, userId: string, sessionData: any) {
  // Identify knowledge gaps based on poor performance
  if (sessionData.accuracy_percentage < 60) {
    const severity =
      sessionData.accuracy_percentage < 30 ? "critical" : sessionData.accuracy_percentage < 45 ? "high" : "medium"

    await supabase.from("knowledge_gaps").insert({
      user_id: userId,
      subject_id: null,
      topic_name: `Low performance area ${Date.now()}`,
      gap_type: "concept",
      severity: severity,
      recommended_actions: {
        action1: "Review fundamental concepts",
        action2: "Practice with easier questions first",
        action3: "Seek additional resources",
      },
    })
  }
}

async function generateRecommendations(supabase: any, userId: string, sessionData: any) {
  const recommendations = []

  // Low accuracy recommendation
  if (sessionData.accuracy_percentage < 70) {
    recommendations.push({
      user_id: userId,
      recommendation_type: "study_method",
      title: "Focus on Weak Areas",
      description: "Your recent performance suggests focusing on fundamental concepts before advancing.",
      priority: "high",
      reasoning: { accuracy: sessionData.accuracy_percentage, threshold: 70 },
    })
  }

  // Long session recommendation
  if (sessionData.duration_minutes > 60) {
    recommendations.push({
      user_id: userId,
      recommendation_type: "schedule_optimization",
      title: "Consider Shorter Sessions",
      description: "Breaking study sessions into 25-45 minute chunks can improve retention.",
      priority: "medium",
      reasoning: { session_length: sessionData.duration_minutes, recommended: 45 },
    })
  }

  if (recommendations.length > 0) {
    await supabase.from("study_recommendations").insert(recommendations)
  }
}
