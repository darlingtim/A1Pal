"use client"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Target, Clock, Award, BarChart3, Flame } from "lucide-react"

interface AnalyticsData {
  totalStudySets: number
  totalFlashcards: number
  totalQuizzesTaken: number
  avgQuizScore: number
  daysStudied: number
  totalStudyTimeSeconds: number
  currentStreak: number
  longestStreak: number
  weeklyProgress: {
    cardsStudied: number
    goal: number
  }
  upcomingReviews: number
  masteredCards: number
}

interface AnalyticsDashboardProps {
  data: AnalyticsData
}

export function AnalyticsDashboard({ data }: AnalyticsDashboardProps) {
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) return `${hours}h ${minutes}m`
    return `${minutes}m`
  }

  const getStreakColor = (streak: number) => {
    if (streak >= 30) return "text-purple-600 bg-purple-100"
    if (streak >= 14) return "text-blue-600 bg-blue-100"
    if (streak >= 7) return "text-green-600 bg-green-100"
    if (streak >= 3) return "text-yellow-600 bg-yellow-100"
    return "text-gray-600 bg-gray-100"
  }

  const weeklyProgressPercent = Math.min((data.weeklyProgress.cardsStudied / data.weeklyProgress.goal) * 100, 100)

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">Study Analytics</h2>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Study Streak */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Current Streak</p>
              <p className="text-2xl font-bold text-gray-900">{data.currentStreak}</p>
              <p className="text-xs text-gray-500">days</p>
            </div>
            <div className={`p-2 rounded-full ${getStreakColor(data.currentStreak)}`}>
              <Flame className="w-6 h-6" />
            </div>
          </div>
        </Card>

        {/* Quiz Performance */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Quiz Score</p>
              <p className="text-2xl font-bold text-gray-900">{Math.round(data.avgQuizScore)}%</p>
              <p className="text-xs text-gray-500">{data.totalQuizzesTaken} quizzes</p>
            </div>
            <div className="p-2 rounded-full bg-green-100 text-green-600">
              <Target className="w-6 h-6" />
            </div>
          </div>
        </Card>

        {/* Study Time */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Study Time</p>
              <p className="text-2xl font-bold text-gray-900">{formatTime(data.totalStudyTimeSeconds)}</p>
              <p className="text-xs text-gray-500">{data.daysStudied} days active</p>
            </div>
            <div className="p-2 rounded-full bg-blue-100 text-blue-600">
              <Clock className="w-6 h-6" />
            </div>
          </div>
        </Card>

        {/* Mastered Cards */}
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Mastered Cards</p>
              <p className="text-2xl font-bold text-gray-900">{data.masteredCards}</p>
              <p className="text-xs text-gray-500">of {data.totalFlashcards} total</p>
            </div>
            <div className="p-2 rounded-full bg-purple-100 text-purple-600">
              <Award className="w-6 h-6" />
            </div>
          </div>
        </Card>
      </div>

      {/* Weekly Progress */}
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Weekly Goal Progress</h3>
            <Badge variant={weeklyProgressPercent >= 100 ? "default" : "secondary"}>
              {Math.round(weeklyProgressPercent)}% Complete
            </Badge>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Cards Studied This Week</span>
              <span className="font-medium">
                {data.weeklyProgress.cardsStudied} / {data.weeklyProgress.goal}
              </span>
            </div>
            <Progress value={weeklyProgressPercent} className="h-3" />
          </div>
        </div>
      </Card>

      {/* Study Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Content Overview */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Content Overview</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Study Sets</span>
              <span className="font-medium">{data.totalStudySets}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Total Flashcards</span>
              <span className="font-medium">{data.totalFlashcards}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Quizzes Completed</span>
              <span className="font-medium">{data.totalQuizzesTaken}</span>
            </div>
          </div>
        </Card>

        {/* Upcoming Reviews */}
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Review Schedule</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Due Today</span>
              <Badge variant="outline">{data.upcomingReviews}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Longest Streak</span>
              <span className="font-medium">{data.longestStreak} days</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Mastery Rate</span>
              <span className="font-medium">
                {data.totalFlashcards > 0 ? Math.round((data.masteredCards / data.totalFlashcards) * 100) : 0}%
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
