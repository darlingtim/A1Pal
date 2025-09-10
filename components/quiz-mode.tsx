"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, XCircle, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface Flashcard {
  id: string
  question: string
  answer: string
  difficulty: number
}

interface QuizModeProps {
  flashcards: Flashcard[]
  onComplete: (results: {
    correct: number
    total: number
    answers: Array<{ questionId: string; correct: boolean }>
  }) => void
}

interface QuizQuestion {
  id: string
  question: string
  correctAnswer: string
  options: string[]
  difficulty: number
}

export function QuizMode({ flashcards, onComplete }: QuizModeProps) {
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [showResult, setShowResult] = useState(false)
  const [answers, setAnswers] = useState<Array<{ questionId: string; correct: boolean }>>([])
  const [timeLeft, setTimeLeft] = useState(30) // 30 seconds per question
  const [quizStarted, setQuizStarted] = useState(false)

  // Generate quiz questions from flashcards
  useEffect(() => {
    const generateQuizQuestions = () => {
      const questions: QuizQuestion[] = flashcards.map((card) => {
        // Create wrong answers by mixing other flashcard answers
        const otherAnswers = flashcards
          .filter((f) => f.id !== card.id)
          .map((f) => f.answer)
          .sort(() => Math.random() - 0.5)
          .slice(0, 3)

        const options = [card.answer, ...otherAnswers].sort(() => Math.random() - 0.5)

        return {
          id: card.id,
          question: card.question,
          correctAnswer: card.answer,
          options,
          difficulty: card.difficulty,
        }
      })

      // Shuffle questions and limit to 10
      return questions.sort(() => Math.random() - 0.5).slice(0, Math.min(10, questions.length))
    }

    setQuizQuestions(generateQuizQuestions())
  }, [flashcards])

  // Timer effect
  useEffect(() => {
    if (!quizStarted || showResult) return

    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      // Time's up, move to next question
      handleNextQuestion()
    }
  }, [timeLeft, quizStarted, showResult])

  const currentQuestion = quizQuestions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / quizQuestions.length) * 100

  const startQuiz = () => {
    setQuizStarted(true)
    setTimeLeft(30)
  }

  const handleAnswerSelect = (answer: string) => {
    if (showResult) return
    setSelectedAnswer(answer)
  }

  const handleNextQuestion = () => {
    const isCorrect = selectedAnswer === currentQuestion.correctAnswer
    const newAnswers = [...answers, { questionId: currentQuestion.id, correct: isCorrect }]
    setAnswers(newAnswers)

    if (currentQuestionIndex < quizQuestions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
      setSelectedAnswer(null)
      setShowResult(false)
      setTimeLeft(30)
    } else {
      // Quiz complete
      const correctCount = newAnswers.filter((a) => a.correct).length
      onComplete({
        correct: correctCount,
        total: quizQuestions.length,
        answers: newAnswers,
      })
    }
  }

  const submitAnswer = () => {
    if (!selectedAnswer) return
    setShowResult(true)
  }

  if (!quizStarted) {
    return (
      <Card className="p-8 text-center">
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Ready for Quiz Mode?</h2>
            <p className="text-gray-600">
              Test your knowledge with {Math.min(10, quizQuestions.length)} multiple choice questions.
            </p>
          </div>

          <div className="space-y-2 text-sm text-gray-500">
            <p>• 30 seconds per question</p>
            <p>• Multiple choice format</p>
            <p>• Immediate feedback after each answer</p>
          </div>

          <Button onClick={startQuiz} size="lg" className="px-8">
            Start Quiz
          </Button>
        </div>
      </Card>
    )
  }

  if (!currentQuestion) {
    return <div>Loading quiz...</div>
  }

  return (
    <div className="space-y-6">
      {/* Progress and Timer */}
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">
              Question {currentQuestionIndex + 1} of {quizQuestions.length}
            </span>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              {timeLeft}s
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Question */}
      <Card className="p-6">
        <div className="space-y-6">
          <div>
            <div className="text-sm font-medium text-gray-500 mb-2">Question</div>
            <h3 className="text-lg font-medium text-gray-900 leading-relaxed">{currentQuestion.question}</h3>
          </div>

          {/* Answer Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswer === option
              const isCorrect = option === currentQuestion.correctAnswer
              const showCorrectness = showResult

              return (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(option)}
                  disabled={showResult}
                  className={cn(
                    "w-full p-4 text-left rounded-lg border-2 transition-all",
                    "hover:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500",
                    isSelected && !showResult && "border-blue-500 bg-blue-50",
                    showCorrectness && isCorrect && "border-green-500 bg-green-50",
                    showCorrectness && isSelected && !isCorrect && "border-red-500 bg-red-50",
                    !isSelected && !showCorrectness && "border-gray-200",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-gray-900">{option}</span>
                    {showCorrectness && (
                      <div>
                        {isCorrect && <CheckCircle className="w-5 h-5 text-green-600" />}
                        {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-600" />}
                      </div>
                    )}
                  </div>
                </button>
              )
            })}
          </div>

          {/* Action Button */}
          <div className="flex justify-end">
            {!showResult ? (
              <Button onClick={submitAnswer} disabled={!selectedAnswer} className="px-6">
                Submit Answer
              </Button>
            ) : (
              <Button onClick={handleNextQuestion} className="px-6">
                {currentQuestionIndex < quizQuestions.length - 1 ? "Next Question" : "Finish Quiz"}
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
