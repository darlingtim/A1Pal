"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Calendar, Clock, Target, TrendingUp, Award, Users, Play, BarChart3, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"

interface ExamTemplate {
  id: string
  exam_name: string
  exam_type: string
  subject: string
  total_questions: number
  duration_minutes: number
  passing_score: number
  question_distribution: any
}

interface SimulatedExam {
  id: string
  exam_title: string
  status: string
  start_time?: string
  end_time?: string
  current_question: number
  total_score: number
  percentage_score: number
  exam_template: ExamTemplate
}

interface ExamAttempt {
  id: string
  attempt_number: number
  completed_at: string
  score: number
  percentage: number
  correct_answers: number
  wrong_answers: number
  unanswered: number
  time_taken: number
  rank_percentile?: number
}

interface ExamAnalytics {
  exam_type: string
  subject: string
  total_attempts: number
  best_score: number
  average_score: number
  latest_score: number
  improvement_rate: number
  weak_topics: string[]
  strong_topics: string[]
  readiness_level: string
  predicted_exam_score?: number
}

interface MockExamSession {
  id: string
  session_name: string
  scheduled_start: string
  duration_minutes: number
  current_participants: number
  max_participants: number
  session_code: string
  exam_template: ExamTemplate
  status: string
}

interface ExamSimulationDashboardProps {
  examTemplates: ExamTemplate[]
  userExams: SimulatedExam[]
  recentAttempts: ExamAttempt[]
  analytics: ExamAnalytics[]
  mockSessions: MockExamSession[]
  onStartExam: (templateId: string, examConfig: any) => void
  onResumeExam: (examId: string) => void
  onJoinMockSession: (sessionId: string) => void
  onCreateMockSession: (sessionData: any) => void
}

export function ExamSimulationDashboard({
  examTemplates,
  userExams,
  recentAttempts,
  analytics,
  mockSessions,
  onStartExam,
  onResumeExam,
  onJoinMockSession,
  onCreateMockSession,
}: ExamSimulationDashboardProps) {
  const [selectedExamType, setSelectedExamType] = useState<string>("all")
  const [selectedSubject, setSelectedSubject] = useState<string>("all")
  const [showCreateExam, setShowCreateExam] = useState(false)
  const [showCreateMockSession, setShowCreateMockSession] = useState(false)

  const [examConfig, setExamConfig] = useState({
    template_id: "",
    exam_title: "",
    strict_timing: true,
    shuffle_questions: true,
    show_results_immediately: false,
    allow_review: true,
  })

  const [mockSessionConfig, setMockSessionConfig] = useState({
    session_name: "",
    template_id: "",
    scheduled_start: "",
    max_participants: 50,
    is_public: true,
  })

  const filteredTemplates = examTemplates.filter((template) => {
    const matchesType = selectedExamType === "all" || template.exam_type === selectedExamType
    const matchesSubject = selectedSubject === "all" || template.subject === selectedSubject
    return matchesType && matchesSubject
  })

  const inProgressExams = userExams.filter((exam) => exam.status === "in_progress" || exam.status === "paused")
  const completedExams = userExams.filter((exam) => exam.status === "completed")

  const getExamTypeColor = (type: string) => {
    switch (type) {
      case "utme":
        return "bg-blue-100 text-blue-800"
      case "ssce":
        return "bg-green-100 text-green-800"
      case "entrance":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "in_progress":
        return "bg-yellow-100 text-yellow-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "paused":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getReadinessColor = (level: string) => {
    switch (level) {
      case "expert":
        return "text-green-600"
      case "advanced":
        return "text-blue-600"
      case "intermediate":
        return "text-yellow-600"
      case "beginner":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  const handleStartExam = () => {
    onStartExam(examConfig.template_id, examConfig)
    setExamConfig({
      template_id: "",
      exam_title: "",
      strict_timing: true,
      shuffle_questions: true,
      show_results_immediately: false,
      allow_review: true,
    })
    setShowCreateExam(false)
  }

  const handleCreateMockSession = () => {
    onCreateMockSession(mockSessionConfig)
    setMockSessionConfig({
      session_name: "",
      template_id: "",
      scheduled_start: "",
      max_participants: 50,
      is_public: true,
    })
    setShowCreateMockSession(false)
  }

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return hours > 0
      ? `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
      : `${minutes}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Exam Simulation</h1>
          <p className="text-muted-foreground">Practice with realistic Nigerian exam conditions</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showCreateMockSession} onOpenChange={setShowCreateMockSession}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Users className="h-4 w-4 mr-2" />
                Create Mock Session
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Mock Exam Session</DialogTitle>
                <DialogDescription>Schedule a timed exam session for multiple participants</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Session Name</label>
                  <Input
                    value={mockSessionConfig.session_name}
                    onChange={(e) => setMockSessionConfig({ ...mockSessionConfig, session_name: e.target.value })}
                    placeholder="e.g., JAMB Mathematics Mock Exam"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Exam Template</label>
                  <Select
                    value={mockSessionConfig.template_id}
                    onValueChange={(value) => setMockSessionConfig({ ...mockSessionConfig, template_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select exam template" />
                    </SelectTrigger>
                    <SelectContent>
                      {examTemplates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.exam_name} - {template.subject} ({formatDuration(template.duration_minutes)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Start Time</label>
                    <Input
                      type="datetime-local"
                      value={mockSessionConfig.scheduled_start}
                      onChange={(e) => setMockSessionConfig({ ...mockSessionConfig, scheduled_start: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Max Participants</label>
                    <Input
                      type="number"
                      value={mockSessionConfig.max_participants}
                      onChange={(e) =>
                        setMockSessionConfig({
                          ...mockSessionConfig,
                          max_participants: Number.parseInt(e.target.value),
                        })
                      }
                      min="5"
                      max="200"
                    />
                  </div>
                </div>
                <Button onClick={handleCreateMockSession} className="w-full">
                  Create Session
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={showCreateExam} onOpenChange={setShowCreateExam}>
            <DialogTrigger asChild>
              <Button>
                <Play className="h-4 w-4 mr-2" />
                Start Practice Exam
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Configure Practice Exam</DialogTitle>
                <DialogDescription>Set up your exam simulation with realistic conditions</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Exam Template</label>
                  <Select
                    value={examConfig.template_id}
                    onValueChange={(value) => setExamConfig({ ...examConfig, template_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select exam template" />
                    </SelectTrigger>
                    <SelectContent>
                      {examTemplates.map((template) => (
                        <SelectItem key={template.id} value={template.id}>
                          {template.exam_name} - {template.subject} ({template.total_questions} questions,{" "}
                          {formatDuration(template.duration_minutes)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Exam Title</label>
                  <Input
                    value={examConfig.exam_title}
                    onChange={(e) => setExamConfig({ ...examConfig, exam_title: e.target.value })}
                    placeholder="e.g., JAMB Mathematics Practice Test 1"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-medium">Exam Conditions</label>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={examConfig.strict_timing}
                        onChange={(e) => setExamConfig({ ...examConfig, strict_timing: e.target.checked })}
                      />
                      <span className="text-sm">Strict timing (auto-submit when time expires)</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={examConfig.shuffle_questions}
                        onChange={(e) => setExamConfig({ ...examConfig, shuffle_questions: e.target.checked })}
                      />
                      <span className="text-sm">Shuffle questions</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={examConfig.show_results_immediately}
                        onChange={(e) => setExamConfig({ ...examConfig, show_results_immediately: e.target.checked })}
                      />
                      <span className="text-sm">Show results immediately after completion</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={examConfig.allow_review}
                        onChange={(e) => setExamConfig({ ...examConfig, allow_review: e.target.checked })}
                      />
                      <span className="text-sm">Allow review of answers before submission</span>
                    </label>
                  </div>
                </div>
                <Button onClick={handleStartExam} className="w-full">
                  Start Exam
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="practice" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="practice">Practice Exams</TabsTrigger>
          <TabsTrigger value="mock-sessions">Mock Sessions</TabsTrigger>
          <TabsTrigger value="analytics">Performance</TabsTrigger>
          <TabsTrigger value="history">Exam History</TabsTrigger>
          <TabsTrigger value="preparation">Prep Plans</TabsTrigger>
        </TabsList>

        <TabsContent value="practice" className="space-y-4">
          {/* In Progress Exams */}
          {inProgressExams.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Continue Your Exams
                </CardTitle>
                <CardDescription>Resume your in-progress exam simulations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {inProgressExams.map((exam) => (
                    <div key={exam.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="space-y-1">
                        <div className="font-medium">{exam.exam_title}</div>
                        <div className="text-sm text-muted-foreground">
                          {exam.exam_template.exam_name} - {exam.exam_template.subject}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>
                            Question {exam.current_question} of {exam.exam_template.total_questions}
                          </span>
                          <Badge className={getStatusColor(exam.status)}>{exam.status.replace("_", " ")}</Badge>
                        </div>
                      </div>
                      <Button onClick={() => onResumeExam(exam.id)}>Resume</Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Available Exam Templates */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Available Practice Exams
              </CardTitle>
              <CardDescription>Choose from Nigerian exam formats and start practicing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Filters */}
                <div className="flex gap-4">
                  <Select value={selectedExamType} onValueChange={setSelectedExamType}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by exam type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="utme">UTME (JAMB)</SelectItem>
                      <SelectItem value="ssce">SSCE (WAEC/NECO)</SelectItem>
                      <SelectItem value="entrance">Entrance Exams</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Subjects</SelectItem>
                      <SelectItem value="Mathematics">Mathematics</SelectItem>
                      <SelectItem value="English Language">English Language</SelectItem>
                      <SelectItem value="Physics">Physics</SelectItem>
                      <SelectItem value="Chemistry">Chemistry</SelectItem>
                      <SelectItem value="Biology">Biology</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Exam Templates Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredTemplates.map((template) => (
                    <Card key={template.id} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <CardTitle className="text-lg">{template.exam_name}</CardTitle>
                            <CardDescription>{template.subject}</CardDescription>
                          </div>
                          <Badge className={getExamTypeColor(template.exam_type)}>
                            {template.exam_type.toUpperCase()}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center gap-1">
                              <Target className="h-3 w-3 text-muted-foreground" />
                              <span>{template.total_questions} questions</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              <span>{formatDuration(template.duration_minutes)}</span>
                            </div>
                          </div>
                          <div className="text-sm text-muted-foreground">Passing Score: {template.passing_score}%</div>
                          <Button
                            onClick={() => {
                              setExamConfig({
                                ...examConfig,
                                template_id: template.id,
                                exam_title: `${template.exam_name} ${template.subject} Practice`,
                              })
                              setShowCreateExam(true)
                            }}
                            className="w-full"
                            size="sm"
                          >
                            <Play className="h-4 w-4 mr-2" />
                            Start Practice
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="mock-sessions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Upcoming Mock Exam Sessions
              </CardTitle>
              <CardDescription>Join scheduled group exam sessions with real-time rankings</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockSessions.map((session) => (
                  <div key={session.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{session.session_name}</h3>
                          <Badge className={getStatusColor(session.status)}>{session.status}</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {session.exam_template.exam_name} - {session.exam_template.subject}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(session.scheduled_start).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{new Date(session.scheduled_start).toLocaleTimeString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            <span>
                              {session.current_participants}/{session.max_participants}
                            </span>
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Session Code: <code className="bg-gray-100 px-1 rounded">{session.session_code}</code>
                        </div>
                      </div>
                      <Button
                        onClick={() => onJoinMockSession(session.id)}
                        disabled={session.status !== "scheduled"}
                        size="sm"
                      >
                        Join Session
                      </Button>
                    </div>
                  </div>
                ))}
                {mockSessions.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No upcoming mock sessions.</p>
                    <p className="text-sm">Create a session to practice with others!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {analytics.map((analytic, index) => (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {analytic.exam_type.toUpperCase()} {analytic.subject}
                  </CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="text-2xl font-bold">{analytic.best_score.toFixed(1)}%</div>
                    <div className="text-xs text-muted-foreground">Best Score</div>
                    <div className="flex justify-between text-sm">
                      <span>Average:</span>
                      <span>{analytic.average_score.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Attempts:</span>
                      <span>{analytic.total_attempts}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Readiness:</span>
                      <span className={cn("font-medium capitalize", getReadinessColor(analytic.readiness_level))}>
                        {analytic.readiness_level}
                      </span>
                    </div>
                    {analytic.improvement_rate !== 0 && (
                      <div className="flex items-center gap-1 text-sm">
                        <TrendingUp className="h-3 w-3 text-green-600" />
                        <span className="text-green-600">+{analytic.improvement_rate.toFixed(1)}% improvement</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {analytics.length === 0 && (
            <Card>
              <CardContent className="text-center py-8">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">No exam analytics available yet.</p>
                <p className="text-sm text-muted-foreground">
                  Complete some practice exams to see your performance data!
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Recent Exam Attempts
              </CardTitle>
              <CardDescription>Your exam performance history and progress tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAttempts.map((attempt) => (
                  <div key={attempt.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="space-y-1">
                      <div className="font-medium">Attempt #{attempt.attempt_number}</div>
                      <div className="text-sm text-muted-foreground">
                        Completed: {new Date(attempt.completed_at).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>Time: {formatTime(attempt.time_taken)}</span>
                        <span>
                          Correct: {attempt.correct_answers}, Wrong: {attempt.wrong_answers}, Unanswered:{" "}
                          {attempt.unanswered}
                        </span>
                        {attempt.rank_percentile && (
                          <span>Rank: {attempt.rank_percentile.toFixed(1)}th percentile</span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-semibold">{attempt.percentage.toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">{attempt.score.toFixed(1)} points</div>
                    </div>
                  </div>
                ))}
                {recentAttempts.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No exam attempts yet.</p>
                    <p className="text-sm">Start practicing to build your exam history!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preparation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Exam Preparation Plans
              </CardTitle>
              <CardDescription>Structured study plans to help you achieve your target scores</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Preparation plans coming soon!</p>
                <p className="text-sm">We're building personalized study schedules based on your exam goals.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
