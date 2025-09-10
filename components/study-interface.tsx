"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { FlashcardViewer } from "@/components/flashcard-viewer"
import { QuizMode } from "@/components/quiz-mode"
import { StudyResults } from "@/components/study-results"
import { SummaryViewer } from "@/components/summary-viewer"
import { ArrowLeft, BookOpen, Brain, BarChart3, FileText } from "lucide-react"

interface Flashcard {
  id: string
  question: string
  answer: string
  difficulty: number
}

interface StudySet {
  id: string
  title: string
  description: string | null
  source_content?: string | null
  flashcards: Flashcard[]
}

interface StudyInterfaceProps {
  studySet: StudySet
}

type StudyMode = "flashcards" | "quiz" | "results" | "summary"

export function StudyInterface({ studySet }: StudyInterfaceProps) {
  const [mode, setMode] = useState<StudyMode>("flashcards")
  const [currentIndex, setCurrentIndex] = useState(0)
  const [studiedCards, setStudiedCards] = useState<Set<string>>(new Set())
  const [quizResults, setQuizResults] = useState<{
    correct: number
    total: number
    answers: Array<{ questionId: string; correct: boolean }>
  } | null>(null)

  const progress = (studiedCards.size / studySet.flashcards.length) * 100

  const handleCardStudied = (cardId: string) => {
    setStudiedCards((prev) => new Set([...prev, cardId]))
  }

  const handleQuizComplete = (results: {
    correct: number
    total: number
    answers: Array<{ questionId: string; correct: boolean }>
  }) => {
    setQuizResults(results)
    setMode("results")
  }

  const resetStudy = () => {
    setCurrentIndex(0)
    setStudiedCards(new Set())
    setQuizResults(null)
    setMode("flashcards")
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.history.back()}
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{studySet.title}</h1>
            {studySet.description && <p className="text-gray-600 mt-1">{studySet.description}</p>}
          </div>
        </div>
        <div className="text-sm text-gray-500">{studySet.flashcards.length} cards</div>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Study Progress</span>
          <span className="text-sm text-gray-500">
            {studiedCards.size} / {studySet.flashcards.length} cards studied
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Mode Selection */}
      <div className="flex gap-2 mb-8">
        <Button
          variant={mode === "flashcards" ? "default" : "outline"}
          onClick={() => setMode("flashcards")}
          className="flex items-center gap-2"
        >
          <BookOpen className="w-4 h-4" />
          Flashcards
        </Button>
        <Button
          variant={mode === "quiz" ? "default" : "outline"}
          onClick={() => setMode("quiz")}
          className="flex items-center gap-2"
        >
          <Brain className="w-4 h-4" />
          Quiz Mode
        </Button>
        {studySet.source_content && (
          <Button
            variant={mode === "summary" ? "default" : "outline"}
            onClick={() => setMode("summary")}
            className="flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            Summary
          </Button>
        )}
        {quizResults && (
          <Button
            variant={mode === "results" ? "default" : "outline"}
            onClick={() => setMode("results")}
            className="flex items-center gap-2"
          >
            <BarChart3 className="w-4 h-4" />
            Results
          </Button>
        )}
      </div>

      {/* Study Content */}
      <div className="min-h-[400px]">
        {mode === "flashcards" && (
          <FlashcardViewer
            flashcards={studySet.flashcards}
            currentIndex={currentIndex}
            onIndexChange={setCurrentIndex}
            onCardStudied={handleCardStudied}
            studiedCards={studiedCards}
          />
        )}

        {mode === "quiz" && <QuizMode flashcards={studySet.flashcards} onComplete={handleQuizComplete} />}

        {mode === "summary" && studySet.source_content && (
          <SummaryViewer content={studySet.source_content} title={studySet.title} />
        )}

        {mode === "results" && quizResults && (
          <StudyResults results={quizResults} studySet={studySet} onRestart={resetStudy} />
        )}
      </div>
    </div>
  )
}
