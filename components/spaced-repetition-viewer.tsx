"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Calendar, Target, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

interface FlashcardWithPerformance {
  id: string
  question: string
  answer: string
  difficulty: number
  performance?: {
    ease_factor: number
    interval_days: number
    repetitions: number
    next_review_date: string
  }
}

interface SpacedRepetitionViewerProps {
  flashcards: FlashcardWithPerformance[]
  onCardReviewed: (cardId: string, quality: number) => void
}

export function SpacedRepetitionViewer({ flashcards, onCardReviewed }: SpacedRepetitionViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [reviewedCards, setReviewedCards] = useState<Set<string>>(new Set())

  // Filter cards due for review today
  const dueCards = flashcards.filter((card) => {
    if (!card.performance) return true // New cards
    const today = new Date().toISOString().split("T")[0]
    return card.performance.next_review_date <= today
  })

  const currentCard = dueCards[currentIndex]
  const progress = (reviewedCards.size / dueCards.length) * 100

  const handleQualityResponse = (quality: number) => {
    if (!currentCard) return

    onCardReviewed(currentCard.id, quality)
    setReviewedCards((prev) => new Set([...prev, currentCard.id]))

    // Move to next card
    if (currentIndex < dueCards.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setIsFlipped(false)
    }
  }

  const getQualityLabel = (quality: number) => {
    switch (quality) {
      case 0:
        return "Complete Blackout"
      case 1:
        return "Incorrect, but remembered"
      case 2:
        return "Incorrect, but easy to recall"
      case 3:
        return "Correct, but difficult"
      case 4:
        return "Correct, with hesitation"
      case 5:
        return "Perfect recall"
      default:
        return ""
    }
  }

  const getQualityColor = (quality: number) => {
    if (quality <= 1) return "bg-red-500 hover:bg-red-600"
    if (quality <= 2) return "bg-orange-500 hover:bg-orange-600"
    if (quality <= 3) return "bg-yellow-500 hover:bg-yellow-600"
    if (quality <= 4) return "bg-blue-500 hover:bg-blue-600"
    return "bg-green-500 hover:bg-green-600"
  }

  if (dueCards.length === 0) {
    return (
      <Card className="p-8 text-center">
        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
            <Target className="w-8 h-8 text-green-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">All Caught Up!</h2>
            <p className="text-gray-600">No cards are due for review today. Great job staying on track!</p>
          </div>
          <div className="text-sm text-gray-500">Come back tomorrow for your next review session.</div>
        </div>
      </Card>
    )
  }

  if (reviewedCards.size >= dueCards.length) {
    return (
      <Card className="p-8 text-center">
        <div className="space-y-4">
          <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
            <TrendingUp className="w-8 h-8 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Review Session Complete!</h2>
            <p className="text-gray-600">You've reviewed all {dueCards.length} cards due today.</p>
          </div>
          <Button onClick={() => window.location.reload()}>Start New Session</Button>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium text-gray-700">Review Progress</span>
          <span className="text-sm text-gray-500">
            {reviewedCards.size} / {dueCards.length} cards
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Card Info */}
      <div className="flex items-center gap-4 text-sm text-gray-600">
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4" />
          Card {currentIndex + 1} of {dueCards.length}
        </div>
        {currentCard.performance && (
          <Badge variant="outline">Repetition #{currentCard.performance.repetitions + 1}</Badge>
        )}
      </div>

      {/* Flashcard */}
      <Card
        className="min-h-[300px] p-8 cursor-pointer transition-all duration-300 hover:shadow-lg"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div className="flex flex-col h-full">
          <div className="flex-1 flex items-center justify-center text-center">
            <div className="space-y-4">
              <div className="text-sm font-medium text-gray-500 uppercase tracking-wide">
                {isFlipped ? "Answer" : "Question"}
              </div>
              <div className="text-lg font-medium text-gray-900 leading-relaxed">
                {isFlipped ? currentCard.answer : currentCard.question}
              </div>
            </div>
          </div>

          <div className="text-center text-sm text-gray-400 mt-4">
            {isFlipped ? "Rate your recall quality below" : "Click to reveal answer"}
          </div>
        </div>
      </Card>

      {/* Quality Response Buttons */}
      {isFlipped && (
        <div className="space-y-4">
          <div className="text-center text-sm font-medium text-gray-700">How well did you recall this answer?</div>
          <div className="grid grid-cols-2 gap-2">
            {[0, 1, 2, 3, 4, 5].map((quality) => (
              <Button
                key={quality}
                onClick={() => handleQualityResponse(quality)}
                className={cn(
                  "text-white text-xs p-3 h-auto flex flex-col items-center gap-1",
                  getQualityColor(quality),
                )}
              >
                <span className="font-bold">{quality}</span>
                <span className="text-xs opacity-90">{getQualityLabel(quality)}</span>
              </Button>
            ))}
          </div>
          <div className="text-xs text-gray-500 text-center">
            Your response determines when you'll see this card again
          </div>
        </div>
      )}
    </div>
  )
}
