"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Clock, Flag, ChevronLeft, ChevronRight, AlertTriangle, CheckCircle, Eye } from "lucide-react"
import { cn } from "@/lib/utils"

interface ExamQuestion {
  id: string
  question_text: string
  question_type: string
  options: string[]
  correct_answer: string
  explanation?: string
  marks: number
  time_allocation: number
}

interface ExamInterfaceProps {
  examId: string
  examTitle: string
  totalQuestions: number
  duration: number
  currentQuestion: number
  timeRemaining: number
  questions: ExamQuestion[]
  userAnswers: { [key: string]: string }
  flaggedQuestions: string[]
  examConditions: {
    strict_timing: boolean
    allow_review: boolean
    show_results_immediately: boolean
  }
  onAnswerChange: (questionId: string, answer: string) => void
  onQuestionNavigate: (questionNumber: number) => void
  onFlagQuestion: (questionId: string) => void
  onSubmitExam: () => void
  onPauseExam: () => void
  onReviewMode: () => void
}

export function ExamInterface({
  examId,
  examTitle,
  totalQuestions,
  duration,
  currentQuestion,
  timeRemaining,
  questions,
  userAnswers,
  flaggedQuestions,
  examConditions,
  onAnswerChange,
  onQuestionNavigate,
  onFlagQuestion,
  onSubmitExam,
  onPauseExam,
  onReviewMode,
}: ExamInterfaceProps) {
  const [showSubmitDialog, setShowSubmitDialog] = useState(false)
  const [showTimeWarning, setShowTimeWarning] = useState(false)

  const currentQuestionData = questions[currentQuestion - 1]
  const currentAnswer = currentQuestionData ? userAnswers[currentQuestionData.id] || "" : ""
  const isFlagged = currentQuestionData ? flaggedQuestions.includes(currentQuestionData.id) : false

  // Time warning when 5 minutes remaining
  useEffect(() => {
    if (timeRemaining <= 300 && timeRemaining > 0 && !showTimeWarning) {
      setShowTimeWarning(true)
    }
  }, [timeRemaining, showTimeWarning])

  // Auto-submit when time expires
  useEffect(() => {
    if (timeRemaining <= 0 && examConditions.strict_timing) {
      onSubmitExam()
    }
  }, [timeRemaining, examConditions.strict_timing, onSubmitExam])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return hours > 0
      ? `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
      : `${minutes}:${secs.toString().padStart(2, "0")}`
  }

  const getTimeColor = () => {
    if (timeRemaining <= 300) return "text-red-600" // 5 minutes
    if (timeRemaining <= 900) return "text-orange-600" // 15 minutes
    return "text-green-600"
  }

  const getAnsweredCount = () => {
    return Object.keys(userAnswers).length
  }

  const getFlaggedCount = () => {
    return flaggedQuestions.length
  }

  const getQuestionStatus = (questionIndex: number) => {
    const question = questions[questionIndex]
    if (!question) return "unanswered"

    const isAnswered = userAnswers[question.id]
    const isFlagged = flaggedQuestions.includes(question.id)

    if (isAnswered && isFlagged) return "answered-flagged"
    if (isAnswered) return "answered"
    if (isFlagged) return "flagged"
    return "unanswered"
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "answered":
        return "bg-green-500 text-white"
      case "flagged":
        return "bg-yellow-500 text-white"
      case "answered-flagged":
        return "bg-blue-500 text-white"
      case "current":
        return "bg-indigo-600 text-white"
      default:
        return "bg-gray-200 text-gray-700"
    }
  }

  const handleAnswerChange = (value: string) => {
    if (currentQuestionData) {
      onAnswerChange(currentQuestionData.id, value)
    }
  }

  const handlePrevious = () => {
    if (currentQuestion > 1) {
      onQuestionNavigate(currentQuestion - 1)
    }
  }

  const handleNext = () => {
    if (currentQuestion < totalQuestions) {
      onQuestionNavigate(currentQuestion + 1)
    }
  }

  const handleSubmit = () => {
    const unanswered = totalQuestions - getAnsweredCount()
    if (unanswered > 0) {
      setShowSubmitDialog(true)
    } else {
      onSubmitExam()
    }
  }

  if (!currentQuestionData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="text-lg font-semibold mb-2">Loading exam...</div>
          <div className="text-muted-foreground">Please wait while we prepare your questions.</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold">{examTitle}</h1>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>
                  Question {currentQuestion} of {totalQuestions}
                </span>
                <span>Answered: {getAnsweredCount()}</span>
                <span>Flagged: {getFlaggedCount()}</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className={cn("flex items-center gap-2 font-mono text-lg", getTimeColor())}>
                <Clock className="h-5 w-5" />
                <span>{formatTime(timeRemaining)}</span>
              </div>
              <Button variant="outline" onClick={onPauseExam}>
                Pause
              </Button>
              {examConditions.allow_review && (
                <Button variant="outline" onClick={onReviewMode}>
                  <Eye className="h-4 w-4 mr-2" />
                  Review
                </Button>
              )}
              <Button onClick={handleSubmit}>Submit Exam</Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Question Panel */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CardTitle>Question {currentQuestion}</CardTitle>
                      <Badge variant="outline">{currentQuestionData.marks} mark(s)</Badge>
                      {isFlagged && (
                        <Badge variant="secondary">
                          <Flag className="h-3 w-3 mr-1" />
                          Flagged
                        </Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Recommended time: {Math.floor(currentQuestionData.time_allocation / 60)}:
                      {(currentQuestionData.time_allocation % 60).toString().padStart(2, "0")}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => currentQuestionData && onFlagQuestion(currentQuestionData.id)}
                  >
                    <Flag className={cn("h-4 w-4", isFlagged && "fill-current")} />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Question Text */}
                <div className="prose max-w-none">
                  <div className="text-lg leading-relaxed whitespace-pre-wrap">{currentQuestionData.question_text}</div>
                </div>

                {/* Answer Options */}
                <div className="space-y-4">
                  {currentQuestionData.question_type === "multiple_choice" && (
                    <RadioGroup value={currentAnswer} onValueChange={handleAnswerChange}>
                      <div className="space-y-3">
                        {currentQuestionData.options.map((option, index) => (
                          <div key={index} className="flex items-start space-x-3">
                            <RadioGroupItem value={option} id={`option-${index}`} className="mt-1" />
                            <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer leading-relaxed">
                              <span className="font-medium mr-2">{String.fromCharCode(65 + index)}.</span>
                              {option}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </RadioGroup>
                  )}

                  {currentQuestionData.question_type === "true_false" && (
                    <RadioGroup value={currentAnswer} onValueChange={handleAnswerChange}>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <RadioGroupItem value="True" id="true" />
                          <Label htmlFor="true" className="cursor-pointer">
                            True
                          </Label>
                        </div>
                        <div className="flex items-center space-x-3">
                          <RadioGroupItem value="False" id="false" />
                          <Label htmlFor="false" className="cursor-pointer">
                            False
                          </Label>
                        </div>
                      </div>
                    </RadioGroup>
                  )}

                  {currentQuestionData.question_type === "essay" && (
                    <Textarea
                      value={currentAnswer}
                      onChange={(e) => handleAnswerChange(e.target.value)}
                      placeholder="Type your answer here..."
                      className="min-h-32"
                    />
                  )}

                  {currentQuestionData.question_type === "fill_blank" && (
                    <input
                      type="text"
                      value={currentAnswer}
                      onChange={(e) => handleAnswerChange(e.target.value)}
                      placeholder="Enter your answer"
                      className="w-full p-2 border rounded-md"
                    />
                  )}
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between pt-4 border-t">
                  <Button variant="outline" onClick={handlePrevious} disabled={currentQuestion === 1}>
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>
                  <div className="text-sm text-muted-foreground">
                    Question {currentQuestion} of {totalQuestions}
                  </div>
                  <Button variant="outline" onClick={handleNext} disabled={currentQuestion === totalQuestions}>
                    Next
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Question Navigator */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Question Navigator</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2">
                  {Array.from({ length: totalQuestions }, (_, index) => {
                    const questionNum = index + 1
                    const status = questionNum === currentQuestion ? "current" : getQuestionStatus(index)
                    return (
                      <Button
                        key={questionNum}
                        variant="outline"
                        size="sm"
                        className={cn("h-10 w-10 p-0", getStatusColor(status))}
                        onClick={() => onQuestionNavigate(questionNum)}
                      >
                        {questionNum}
                      </Button>
                    )
                  })}
                </div>
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-500 rounded"></div>
                    <span>Answered</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                    <span>Flagged</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-blue-500 rounded"></div>
                    <span>Answered & Flagged</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-gray-200 rounded"></div>
                    <span>Not Answered</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Exam Progress</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Completion</span>
                    <span>{Math.round((getAnsweredCount() / totalQuestions) * 100)}%</span>
                  </div>
                  <Progress value={(getAnsweredCount() / totalQuestions) * 100} />
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Total Questions:</span>
                    <span>{totalQuestions}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Answered:</span>
                    <span className="text-green-600">{getAnsweredCount()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Remaining:</span>
                    <span className="text-orange-600">{totalQuestions - getAnsweredCount()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Flagged:</span>
                    <span className="text-blue-600">{getFlaggedCount()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Submit Confirmation Dialog */}
      <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Confirm Submission
            </DialogTitle>
            <DialogDescription>
              You have {totalQuestions - getAnsweredCount()} unanswered questions. Are you sure you want to submit your
              exam?
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setShowSubmitDialog(false)}>
              Continue Exam
            </Button>
            <Button onClick={onSubmitExam}>Submit Anyway</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Time Warning Dialog */}
      <Dialog open={showTimeWarning} onOpenChange={setShowTimeWarning}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-red-600" />
              Time Warning
            </DialogTitle>
            <DialogDescription>
              You have less than 5 minutes remaining. Please review your answers and submit your exam soon.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end">
            <Button onClick={() => setShowTimeWarning(false)}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Understood
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
