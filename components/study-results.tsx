"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Trophy, Target, RotateCcw, Home } from "lucide-react"

interface StudySet {
  id: string
  title: string
  description: string | null
}

interface StudyResultsProps {
  results: {
    correct: number
    total: number
    answers: Array<{ questionId: string; correct: boolean }>
  }
  studySet: StudySet
  onRestart: () => void
}

export function StudyResults({ results, studySet, onRestart }: StudyResultsProps) {
  const percentage = Math.round((results.correct / results.total) * 100)

  const getPerformanceMessage = () => {
    if (percentage >= 90) return { message: "Excellent work!", color: "text-green-600", icon: Trophy }
    if (percentage >= 70) return { message: "Great job!", color: "text-blue-600", icon: Target }
    if (percentage >= 50) return { message: "Good effort!", color: "text-yellow-600", icon: Target }
    return { message: "Keep practicing!", color: "text-red-600", icon: Target }
  }

  const performance = getPerformanceMessage()
  const Icon = performance.icon

  return (
    <div className="space-y-6">
      <Card className="p-8 text-center">
        <div className="space-y-6">
          {/* Icon and Message */}
          <div className="space-y-4">
            <div
              className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 ${performance.color}`}
            >
              <Icon className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Quiz Complete!</h2>
              <p className={`text-lg font-medium ${performance.color}`}>{performance.message}</p>
            </div>
          </div>

          {/* Score */}
          <div className="space-y-4">
            <div className="text-4xl font-bold text-gray-900">
              {results.correct} / {results.total}
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600">Score</span>
                <span className="font-medium">{percentage}%</span>
              </div>
              <Progress value={percentage} className="h-3" />
            </div>
          </div>

          {/* Study Set Info */}
          <div className="pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Study Set: <span className="font-medium text-gray-900">{studySet.title}</span>
            </p>
          </div>
        </div>
      </Card>

      {/* Detailed Results */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Breakdown</h3>
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="space-y-2">
            <div className="text-2xl font-bold text-green-600">{results.correct}</div>
            <div className="text-sm text-gray-600">Correct Answers</div>
          </div>
          <div className="space-y-2">
            <div className="text-2xl font-bold text-red-600">{results.total - results.correct}</div>
            <div className="text-sm text-gray-600">Incorrect Answers</div>
          </div>
        </div>
      </Card>

      {/* Actions */}
      <div className="flex gap-4 justify-center">
        <Button variant="outline" onClick={onRestart} className="flex items-center gap-2 bg-transparent">
          <RotateCcw className="w-4 h-4" />
          Study Again
        </Button>
        <Button onClick={() => (window.location.href = "/protected")} className="flex items-center gap-2">
          <Home className="w-4 h-4" />
          Back to Dashboard
        </Button>
      </div>
    </div>
  )
}
