"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ChevronLeft, ChevronRight, RotateCcw, Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface Flashcard {
  id: string
  question: string
  answer: string
  difficulty: number
}

interface FlashcardViewerProps {
  flashcards: Flashcard[]
  currentIndex: number
  onIndexChange: (index: number) => void
  onCardStudied: (cardId: string) => void
  studiedCards: Set<string>
}

export function FlashcardViewer({
  flashcards,
  currentIndex,
  onIndexChange,
  onCardStudied,
  studiedCards,
}: FlashcardViewerProps) {
  const [isFlipped, setIsFlipped] = useState(false)

  const currentCard = flashcards[currentIndex]
  const isStudied = studiedCards.has(currentCard.id)

  const nextCard = () => {
    if (currentIndex < flashcards.length - 1) {
      onIndexChange(currentIndex + 1)
      setIsFlipped(false)
    }
  }

  const prevCard = () => {
    if (currentIndex > 0) {
      onIndexChange(currentIndex - 1)
      setIsFlipped(false)
    }
  }

  const flipCard = () => {
    setIsFlipped(!isFlipped)
    if (!isFlipped && !isStudied) {
      onCardStudied(currentCard.id)
    }
  }

  const getDifficultyColor = (difficulty: number) => {
    switch (difficulty) {
      case 1:
        return "bg-green-100 text-green-800"
      case 2:
        return "bg-yellow-100 text-yellow-800"
      case 3:
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getDifficultyLabel = (difficulty: number) => {
    switch (difficulty) {
      case 1:
        return "Easy"
      case 2:
        return "Medium"
      case 3:
        return "Hard"
      default:
        return "Unknown"
    }
  }

  return (
    <div className="space-y-6">
      {/* Card Counter */}
      <div className="text-center text-sm text-gray-500">
        Card {currentIndex + 1} of {flashcards.length}
      </div>

      {/* Flashcard */}
      <div className="relative">
        <Card
          className={cn(
            "min-h-[300px] p-8 cursor-pointer transition-all duration-300 hover:shadow-lg",
            isStudied && "ring-2 ring-green-500 ring-opacity-50",
          )}
          onClick={flipCard}
        >
          <div className="flex flex-col h-full">
            {/* Difficulty Badge */}
            <div className="flex justify-between items-start mb-4">
              <span
                className={cn("px-2 py-1 rounded-full text-xs font-medium", getDifficultyColor(currentCard.difficulty))}
              >
                {getDifficultyLabel(currentCard.difficulty)}
              </span>
              {isStudied && (
                <div className="flex items-center gap-1 text-green-600 text-sm">
                  <Check className="w-4 h-4" />
                  Studied
                </div>
              )}
            </div>

            {/* Card Content */}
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

            {/* Flip Hint */}
            <div className="text-center text-sm text-gray-400 mt-4">
              Click to {isFlipped ? "see question" : "reveal answer"}
            </div>
          </div>
        </Card>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={prevCard}
          disabled={currentIndex === 0}
          className="flex items-center gap-2 bg-transparent"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </Button>

        <Button variant="outline" onClick={() => setIsFlipped(false)} className="flex items-center gap-2">
          <RotateCcw className="w-4 h-4" />
          Reset Card
        </Button>

        <Button
          variant="outline"
          onClick={nextCard}
          disabled={currentIndex === flashcards.length - 1}
          className="flex items-center gap-2 bg-transparent"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}
