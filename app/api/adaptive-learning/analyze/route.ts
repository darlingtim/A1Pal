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

    const { studySessionData, quizResults, flashcardPerformance } = await request.json()

    const analytics = await analyzePerformanceData(supabase, user.id, {
      studySessionData,
      quizResults,
      flashcardPerformance,
    })

    const weaknesses = await detectWeaknesses(supabase, user.id, analytics)

    const recommendations = await generateRecommendations(supabase, user.id, analytics, weaknesses)

    await updateLearningStyleProfile(supabase, user.id, studySessionData)

    return NextResponse.json({
      analytics,
      weaknesses,
      recommendations,
      message: "Learning analysis completed successfully",
    })
  } catch (error) {
    console.error("Adaptive learning analysis error:", error)
    return NextResponse.json({ error: "Failed to analyze learning data" }, { status: 500 })
  }
}

async function analyzePerformanceData(supabase: any, userId: string, data: any) {
  const { studySessionData, quizResults, flashcardPerformance } = data

  // Calculate performance metrics
  const subjectAnalytics = new Map()

  // Process quiz results
  for (const quiz of quizResults || []) {
    const key = `${quiz.subject_area}-${quiz.topic}`
    if (!subjectAnalytics.has(key)) {
      subjectAnalytics.set(key, {
        subject_area: quiz.subject_area,
        topic: quiz.topic,
        scores: [],
        response_times: [],
        difficulty_levels: [],
      })
    }

    const analytics = subjectAnalytics.get(key)
    analytics.scores.push(quiz.score)
    analytics.response_times.push(quiz.avg_response_time || 0)
    analytics.difficulty_levels.push(quiz.difficulty_level || 1)
  }

  // Process flashcard performance
  for (const card of flashcardPerformance || []) {
    const key = `${card.subject_area}-${card.topic}`
    if (!subjectAnalytics.has(key)) {
      subjectAnalytics.set(key, {
        subject_area: card.subject_area,
        topic: card.topic,
        scores: [],
        response_times: [],
        difficulty_levels: [],
      })
    }

    const analytics = subjectAnalytics.get(key)
    analytics.scores.push(card.quality_rating * 20) // Convert 0-5 to 0-100
    analytics.response_times.push(card.response_time || 0)
    analytics.difficulty_levels.push(card.difficulty || 1)
  }

  // Calculate and store analytics
  const analyticsToStore = []
  for (const [key, data] of subjectAnalytics) {
    const accuracy_rate =
      data.scores.length > 0
        ? data.scores.reduce((sum: number, score: number) => sum + score, 0) / data.scores.length
        : 0

    const response_time_avg =
      data.response_times.length > 0
        ? data.response_times.reduce((sum: number, time: number) => sum + time, 0) / data.response_times.length
        : 0

    const difficulty_level =
      data.difficulty_levels.length > 0
        ? Math.round(
            data.difficulty_levels.reduce((sum: number, level: number) => sum + level, 0) /
              data.difficulty_levels.length,
          )
        : 1

    // Calculate learning velocity (improvement rate)
    const learning_velocity = calculateLearningVelocity(data.scores)

    // Calculate confidence score based on consistency
    const confidence_score = calculateConfidenceScore(data.scores)

    const analytics = {
      user_id: userId,
      subject_area: data.subject_area,
      topic: data.topic,
      difficulty_level,
      accuracy_rate,
      response_time_avg,
      learning_velocity,
      confidence_score,
    }

    analyticsToStore.push(analytics)

    // Upsert analytics data
    await supabase.from("learning_analytics").upsert(analytics, {
      onConflict: "user_id,subject_area,topic",
    })
  }

  return analyticsToStore
}

async function detectWeaknesses(supabase: any, userId: string, analytics: any[]) {
  const weaknesses = []

  for (const analytic of analytics) {
    // Detect accuracy-based weaknesses
    if (analytic.accuracy_rate < 60) {
      weaknesses.push({
        user_id: userId,
        weakness_type: "accuracy",
        subject_area: analytic.subject_area,
        topic: analytic.topic,
        severity_level: analytic.accuracy_rate < 40 ? 5 : analytic.accuracy_rate < 50 ? 4 : 3,
        detection_confidence: 90,
        recommended_actions: [
          "Review fundamental concepts",
          "Practice with easier questions first",
          "Use spaced repetition for this topic",
        ],
        status: "active",
      })
    }

    // Detect speed-based weaknesses
    if (analytic.response_time_avg > 10000) {
      // More than 10 seconds
      weaknesses.push({
        user_id: userId,
        weakness_type: "speed",
        subject_area: analytic.subject_area,
        topic: analytic.topic,
        severity_level: analytic.response_time_avg > 20000 ? 4 : 3,
        detection_confidence: 85,
        recommended_actions: ["Practice timed exercises", "Focus on pattern recognition", "Use memory techniques"],
        status: "active",
      })
    }

    // Detect confidence-based weaknesses
    if (analytic.confidence_score < 50) {
      weaknesses.push({
        user_id: userId,
        weakness_type: "confidence",
        subject_area: analytic.subject_area,
        topic: analytic.topic,
        severity_level: analytic.confidence_score < 30 ? 4 : 3,
        detection_confidence: 80,
        recommended_actions: [
          "Build foundational knowledge",
          "Practice with immediate feedback",
          "Use confidence-building exercises",
        ],
        status: "active",
      })
    }
  }

  // Store detected weaknesses
  if (weaknesses.length > 0) {
    await supabase.from("detected_weaknesses").upsert(weaknesses, {
      onConflict: "user_id,weakness_type,subject_area,topic",
    })
  }

  return weaknesses
}

async function generateRecommendations(supabase: any, userId: string, analytics: any[], weaknesses: any[]) {
  const recommendations = []

  // Generate study plan recommendations
  const lowPerformanceAreas = analytics.filter((a) => a.accuracy_rate < 70)
  if (lowPerformanceAreas.length > 0) {
    recommendations.push({
      user_id: userId,
      recommendation_type: "study_plan",
      title: "Focus on Weak Areas",
      description: `Concentrate on ${lowPerformanceAreas.length} subjects where your accuracy is below 70%`,
      priority_level: 4,
      recommendation_data: {
        subjects: lowPerformanceAreas.map((a) => ({
          subject: a.subject_area,
          topic: a.topic,
          accuracy: a.accuracy_rate,
        })),
      },
      status: "pending",
    })
  }

  // Generate difficulty adjustment recommendations
  const highPerformanceAreas = analytics.filter((a) => a.accuracy_rate > 85 && a.difficulty_level < 5)
  if (highPerformanceAreas.length > 0) {
    recommendations.push({
      user_id: userId,
      recommendation_type: "difficulty_adjustment",
      title: "Increase Difficulty Level",
      description: `You're excelling in ${highPerformanceAreas.length} areas. Consider increasing difficulty for better challenge.`,
      priority_level: 3,
      recommendation_data: {
        subjects: highPerformanceAreas.map((a) => ({
          subject: a.subject_area,
          topic: a.topic,
          current_level: a.difficulty_level,
        })),
      },
      status: "pending",
    })
  }

  // Generate content suggestions based on weaknesses
  const conceptWeaknesses = weaknesses.filter((w) => w.weakness_type === "accuracy")
  if (conceptWeaknesses.length > 0) {
    recommendations.push({
      user_id: userId,
      recommendation_type: "content_suggestion",
      title: "Additional Practice Materials",
      description: "We recommend additional practice materials for concepts you're struggling with.",
      priority_level: 4,
      recommendation_data: {
        weaknesses: conceptWeaknesses.map((w) => ({
          subject: w.subject_area,
          topic: w.topic,
          severity: w.severity_level,
        })),
      },
      status: "pending",
    })
  }

  // Store recommendations
  if (recommendations.length > 0) {
    await supabase.from("adaptive_recommendations").insert(recommendations)
  }

  return recommendations
}

async function updateLearningStyleProfile(supabase: any, userId: string, studySessionData: any) {
  // Analyze study behavior patterns to update learning style
  const behaviorPatterns = {
    visual_preference: 0.33,
    auditory_preference: 0.33,
    kinesthetic_preference: 0.33,
    reading_preference: 0.33,
    preferred_difficulty_progression: "gradual",
    optimal_session_length: 25,
    best_study_times: [],
  }

  // Analyze session data for patterns
  if (studySessionData && studySessionData.length > 0) {
    // Calculate optimal session length based on performance vs time
    const sessionLengths = studySessionData.map((session: any) => session.duration_minutes)
    if (sessionLengths.length > 0) {
      behaviorPatterns.optimal_session_length = Math.round(
        sessionLengths.reduce((sum: number, length: number) => sum + length, 0) / sessionLengths.length,
      )
    }

    // Analyze study times
    const studyHours = studySessionData.map((session: any) => new Date(session.created_at).getHours())
    const hourCounts = studyHours.reduce((acc: any, hour: number) => {
      acc[hour] = (acc[hour] || 0) + 1
      return acc
    }, {})

    // Get top 3 study hours
    behaviorPatterns.best_study_times = Object.entries(hourCounts)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 3)
      .map(([hour]) => Number.parseInt(hour))
  }

  // Upsert learning style profile
  await supabase.from("learning_style_profiles").upsert(
    {
      user_id: userId,
      ...behaviorPatterns,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: "user_id",
    },
  )

  return behaviorPatterns
}

function calculateLearningVelocity(scores: number[]): number {
  if (scores.length < 2) return 1.0

  // Calculate trend in scores over time
  let improvements = 0
  let total_comparisons = 0

  for (let i = 1; i < scores.length; i++) {
    if (scores[i] > scores[i - 1]) improvements++
    total_comparisons++
  }

  // Return velocity as improvement rate
  return total_comparisons > 0 ? (improvements / total_comparisons) * 2 : 1.0
}

function calculateConfidenceScore(scores: number[]): number {
  if (scores.length === 0) return 0

  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length
  const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length
  const standardDeviation = Math.sqrt(variance)

  // Lower standard deviation = higher confidence
  // Normalize to 0-100 scale
  const maxStdDev = 50 // Assume max std dev of 50 points
  const confidenceScore = Math.max(0, 100 - (standardDeviation / maxStdDev) * 100)

  return confidenceScore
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

    // Fetch all adaptive learning data
    const [analyticsResult, weaknessesResult, recommendationsResult, learningStyleResult] = await Promise.all([
      supabase.from("learning_analytics").select("*").eq("user_id", user.id),
      supabase.from("detected_weaknesses").select("*").eq("user_id", user.id).eq("status", "active"),
      supabase.from("adaptive_recommendations").select("*").eq("user_id", user.id).eq("status", "pending"),
      supabase.from("learning_style_profiles").select("*").eq("user_id", user.id).single(),
    ])

    return NextResponse.json({
      analytics: analyticsResult.data || [],
      weaknesses: weaknessesResult.data || [],
      recommendations: recommendationsResult.data || [],
      learningStyle: learningStyleResult.data || {
        visual_preference: 0.33,
        auditory_preference: 0.33,
        kinesthetic_preference: 0.33,
        reading_preference: 0.33,
        preferred_difficulty_progression: "gradual",
        optimal_session_length: 25,
        best_study_times: [],
      },
    })
  } catch (error) {
    console.error("Error fetching adaptive learning data:", error)
    return NextResponse.json({ error: "Failed to fetch adaptive learning data" }, { status: 500 })
  }
}
