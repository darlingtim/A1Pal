"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Clock, Flag, CheckCircle, AlertTriangle, ArrowLeft, ArrowRight } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"

interface ExamQuestion {
  id: string
  question_number: number
  question_text: string
  question_type: string
  options?: Record<string, string>
  user_answer?: string
  is_flagged?: boolean
  time_spent_seconds: number
}

interface ExamSimulation {
  id: string
  title: string
  duration_minutes: number
  total_questions: number
  is_timed: boolean
  exam_conditions: any
}

interface ExamSimulationInterfaceProps {
  examId: string
}

export function ExamSimulationInterface({ examId }: ExamSimulationInterfaceProps) {
  const [exam, setExam] = useState<ExamSimulation | null>(null)
  const [questions, setQuestions] = useState<ExamQuestion[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [isExamStarted, setIsExamStarted] = useState(false)
  const [isExamCompleted, setIsExamCompleted] = useState(false)
  const [showSubmitDialog, setShowSubmitDialog] = useState(false)
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<number>>(new Set())
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [questionStartTime, setQuestionStartTime] = useState(Date.now())

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchExamData()
  }, [examId])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isExamStarted && !isExamCompleted && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleSubmitExam()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isExamStarted, isExamCompleted, timeRemaining])

  const fetchExamData = async () => {
    try {
      // Fetch exam simulation details
      const { data: examData } = await supabase.from("exam_simulations").select("*").eq("id", examId).single()

      // Fetch exam questions
      const { data: questionsData } = await supabase
        .from("exam_simulation_questions")
        .select("*")
        .eq("exam_simulation_id", examId)
        .order("question_number")

      if (examData) {
        setExam(examData)
        setTimeRemaining(examData.duration_minutes * 60)
      }

      if (questionsData) {
        setQuestions(questionsData)
      }
    } catch (error) {
      console.error("Error fetching exam data:", error)
    }
  }

  const startExam = () => {
    setIsExamStarted(true)
    setQuestionStartTime(Date.now())
  }

  const handleAnswerChange = (questionNumber: number, answer: string) => {
    setAnswers((prev) => ({ ...prev, [questionNumber]: answer }))
  }

  const handleQuestionNavigation = (direction: "prev" | "next" | number) => {
    // Track time spent on current question
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000)
    updateQuestionTimeSpent(questions[currentQuestionIndex].id, timeSpent)

    let newIndex: number
    if (typeof direction === "number") {
      newIndex = direction
    } else {
      newIndex = direction === "next" ? currentQuestionIndex + 1 : currentQuestionIndex - 1
    }

    if (newIndex >= 0 && newIndex < questions.length) {
      setCurrentQuestionIndex(newIndex)
      setQuestionStartTime(Date.now())
    }
  }

  const updateQuestionTimeSpent = async (questionId: string, timeSpent: number) => {
    try {
      await supabase.from("exam_simulation_questions").update({ time_spent_seconds: timeSpent }).eq("id", questionId)
    } catch (error) {
      console.error("Error updating question time:", error)
    }
  }

  const toggleFlag = (questionNumber: number) => {
    setFlaggedQuestions((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(questionNumber)) {
        newSet.delete(questionNumber)
      } else {
        newSet.add(questionNumber)
      }
      return newSet
    })
  }

  const handleSubmitExam = async () => {
    try {
      setIsExamCompleted(true)

      // Update all answers in the database
      for (const [questionNumber, answer] of Object.entries(answers)) {
        const question = questions.find((q) => q.question_number === Number.parseInt(questionNumber))
        if (question) {
          await supabase
            .from("exam_simulation_questions")
            .update({
              user_answer: answer,
              is_correct: answer === question.correct_answer,
            })
            .eq("id", question.id)
        }
      }

      // Calculate final score
      const correctAnswers = Object.entries(answers).filter(([questionNumber, answer]) => {
        const question = questions.find((q) => q.question_number === Number.parseInt(questionNumber))
        return question && answer === question.correct_answer
      }).length

      const scorePercentage = (correctAnswers / questions.length) * 100

      // Update exam simulation
      await supabase
        .from("exam_simulations")
        .update({
          end_time: new Date().toISOString(),
          duration_minutes: exam ? exam.duration_minutes - Math.floor(timeRemaining / 60) : 0,
          questions_answered: Object.keys(answers).length,
          correct_answers: correctAnswers,
          score_percentage: scorePercentage,
          is_completed: true,
        })
        .eq("id", examId)

      // Navigate to results page
      window.location.href = `/exam-results/${examId}`
    } catch (error) {
      console.error("Error submitting exam:", error)
    }
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const getAnsweredCount = () => Object.keys(answers).length
  const getUnansweredCount = () => questions.length - getAnsweredCount()

  if (!exam || questions.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p>Loading exam...</p>
        </div>
      </div>
    )
  }

  if (!isExamStarted) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{exam.title}</CardTitle>
            <CardDescription>Exam Instructions and Guidelines</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <Clock className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <p className="font-semibold">Duration</p>
                <p className="text-sm text-muted-foreground">{exam.duration_minutes} minutes</p>
              </div>
              <div className="text-center">
                <CheckCircle className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <p className="font-semibold">Questions</p>
                <p className="text-sm text-muted-foreground">{exam.total_questions} questions</p>
              </div>
              <div className="text-center">
                <AlertTriangle className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                <p className="font-semibold">Passing Score</p>
                <p className="text-sm text-muted-foreground">50%</p>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="font-semibold text-yellow-800 mb-2">Important Instructions:</h3>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li>• Read each question carefully before selecting your answer</li>
                <li>• You can flag questions for review and return to them later</li>
                <li>• The exam will auto-submit when time expires</li>
                <li>• Ensure stable internet connection throughout the exam</li>
                <li>• Calculator and reference materials are not allowed unless specified</li>
              </ul>
            </div>

            <div className="text-center">
              <Button onClick={startExam} size="lg" className="bg-indigo-600 hover:bg-indigo-700">
                Start Exam
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (isExamCompleted) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Exam Completed!</CardTitle>
            <CardDescription>Your responses have been submitted successfully</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <p className="mb-4">Processing your results...</p>
            <Button onClick={() => (window.location.href = `/exam-results/${examId}`)}>View Results</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold">{exam.title}</h1>
              <p className="text-sm text-muted-foreground">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Time Remaining</p>
                <p className={`font-mono text-lg ${timeRemaining < 300 ? "text-red-600" : "text-gray-900"}`}>
                  {formatTime(timeRemaining)}
                </p>
              </div>
              <Button variant="outline" onClick={() => setShowSubmitDialog(true)}>
                Submit Exam
              </Button>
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
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">
                    Question {currentQuestion.question_number}
                    {flaggedQuestions.has(currentQuestion.question_number) && (
                      <Flag className="inline h-4 w-4 text-orange-500 ml-2" />
                    )}
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleFlag(currentQuestion.question_number)}
                    className={flaggedQuestions.has(currentQuestion.question_number) ? "bg-orange-50" : ""}
                  >
                    <Flag className="h-4 w-4" />
                    {flaggedQuestions.has(currentQuestion.question_number) ? "Unflag" : "Flag"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="prose max-w-none">
                  <p className="text-lg leading-relaxed">{currentQuestion.question_text}</p>
                </div>

                {currentQuestion.question_type === "multiple_choice" && currentQuestion.options && (
                  <RadioGroup
                    value={answers[currentQuestion.question_number] || ""}
                    onValueChange={(value) => handleAnswerChange(currentQuestion.question_number, value)}
                  >
                    {Object.entries(currentQuestion.options).map(([key, value]) => (
                      <div key={key} className="flex items-center space-x-2 p-3 rounded-lg border hover:bg-gray-50">
                        <RadioGroupItem value={key} id={`option-${key}`} />
                        <Label htmlFor={`option-${key}`} className="flex-1 cursor-pointer">
                          <span className="font-medium">{key}.</span> {value}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                )}

                {currentQuestion.question_type === "short_answer" && (
                  <Textarea
                    placeholder="Enter your answer here..."
                    value={answers[currentQuestion.question_number] || ""}
                    onChange={(e) => handleAnswerChange(currentQuestion.question_number, e.target.value)}
                    className="min-h-[100px]"
                  />
                )}

                {/* Navigation */}
                <div className="flex items-center justify-between pt-6 border-t">
                  <Button
                    variant="outline"
                    onClick={() => handleQuestionNavigation("prev")}
                    disabled={currentQuestionIndex === 0}
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Previous
                  </Button>
                  <Button
                    onClick={() => handleQuestionNavigation("next")}
                    disabled={currentQuestionIndex === questions.length - 1}
                  >
                    Next
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Navigation Panel */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <Progress value={(getAnsweredCount() / questions.length) * 100} className="mb-2" />
                <div className="text-xs text-muted-foreground">
                  {getAnsweredCount()} of {questions.length} answered
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Question Navigator</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2">
                  {questions.map((question, index) => (
                    <Button
                      key={question.id}
                      variant={index === currentQuestionIndex ? "default" : "outline"}
                      size="sm"
                      className={`relative ${
                        answers[question.question_number]
                          ? "bg-green-100 border-green-300"
                          : flaggedQuestions.has(question.question_number)
                            ? "bg-orange-100 border-orange-300"
                            : ""
                      }`}
                      onClick={() => handleQuestionNavigation(index)}
                    >
                      {question.question_number}
                      {flaggedQuestions.has(question.question_number) && (
                        <Flag className="absolute -top-1 -right-1 h-3 w-3 text-orange-500" />
                      )}
                    </Button>
                  ))}
                </div>
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
                    <span>Answered ({getAnsweredCount()})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 bg-orange-100 border border-orange-300 rounded"></div>
                    <span>Flagged ({flaggedQuestions.size})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border border-gray-300 rounded"></div>
                    <span>Not answered ({getUnansweredCount()})</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Submit Dialog */}
      <AlertDialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit Exam?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to submit your exam? You have answered {getAnsweredCount()} out of{" "}
              {questions.length} questions. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Continue Exam</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmitExam}>Submit Exam</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
