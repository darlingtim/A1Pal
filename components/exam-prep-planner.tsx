"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Calendar, Target, BookOpen, Plus } from "lucide-react"

interface ExamPlan {
  id: string
  examName: string
  examDate: string
  studySets: string[]
  targetScore: number
  currentReadiness: number
}

interface ExamPrepPlannerProps {
  examPlans: ExamPlan[]
  availableStudySets: Array<{ id: string; title: string; flashcards: number }>
  onCreatePlan: (plan: Omit<ExamPlan, "id" | "currentReadiness">) => void
}

export function ExamPrepPlanner({ examPlans, availableStudySets, onCreatePlan }: ExamPrepPlannerProps) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newPlan, setNewPlan] = useState({
    examName: "",
    examDate: "",
    studySets: [] as string[],
    targetScore: 85,
  })

  const handleCreatePlan = () => {
    if (newPlan.examName && newPlan.examDate) {
      onCreatePlan(newPlan)
      setNewPlan({ examName: "", examDate: "", studySets: [], targetScore: 85 })
      setShowCreateForm(false)
    }
  }

  const toggleStudySet = (studySetId: string) => {
    setNewPlan((prev) => ({
      ...prev,
      studySets: prev.studySets.includes(studySetId)
        ? prev.studySets.filter((id) => id !== studySetId)
        : [...prev.studySets, studySetId],
    }))
  }

  const getDaysUntilExam = (examDate: string) => {
    const today = new Date()
    const exam = new Date(examDate)
    const diffTime = exam.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const getReadinessColor = (readiness: number) => {
    if (readiness >= 80) return "text-green-600 bg-green-100"
    if (readiness >= 60) return "text-blue-600 bg-blue-100"
    if (readiness >= 40) return "text-yellow-600 bg-yellow-100"
    return "text-red-600 bg-red-100"
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Target className="w-6 h-6 text-blue-600" />
          <h2 className="text-2xl font-bold text-gray-900">Exam Preparation</h2>
        </div>
        <Button onClick={() => setShowCreateForm(true)} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          New Exam Plan
        </Button>
      </div>

      {/* Create New Plan Form */}
      {showCreateForm && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Exam Plan</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="examName">Exam Name</Label>
                <Input
                  id="examName"
                  value={newPlan.examName}
                  onChange={(e) => setNewPlan((prev) => ({ ...prev, examName: e.target.value }))}
                  placeholder="e.g., SAT, GRE, Final Exam"
                />
              </div>
              <div>
                <Label htmlFor="examDate">Exam Date</Label>
                <Input
                  id="examDate"
                  type="date"
                  value={newPlan.examDate}
                  onChange={(e) => setNewPlan((prev) => ({ ...prev, examDate: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="targetScore">Target Score (%)</Label>
              <Input
                id="targetScore"
                type="number"
                min="0"
                max="100"
                value={newPlan.targetScore}
                onChange={(e) =>
                  setNewPlan((prev) => ({ ...prev, targetScore: Number.parseInt(e.target.value) || 85 }))
                }
              />
            </div>

            <div>
              <Label>Select Study Sets</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                {availableStudySets.map((studySet) => (
                  <div
                    key={studySet.id}
                    onClick={() => toggleStudySet(studySet.id)}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      newPlan.studySets.includes(studySet.id)
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{studySet.title}</span>
                      <Badge variant="outline">{studySet.flashcards} cards</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleCreatePlan}>Create Plan</Button>
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Existing Exam Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {examPlans.map((plan) => {
          const daysUntil = getDaysUntilExam(plan.examDate)
          const isUpcoming = daysUntil > 0 && daysUntil <= 30

          return (
            <Card key={plan.id} className="p-6">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{plan.examName}</h3>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(plan.examDate).toLocaleDateString()}
                      {isUpcoming && (
                        <Badge variant="outline" className="text-xs">
                          {daysUntil} days left
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Badge className={getReadinessColor(plan.currentReadiness)}>{plan.currentReadiness}% Ready</Badge>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Readiness Progress</span>
                    <span className="font-medium">
                      {plan.currentReadiness}% / {plan.targetScore}%
                    </span>
                  </div>
                  <Progress value={plan.currentReadiness} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <BookOpen className="w-4 h-4" />
                    {plan.studySets.length} Study Sets
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Target className="w-4 h-4" />
                    Target: {plan.targetScore}%
                  </div>
                </div>

                <Button className="w-full" size="sm">
                  Continue Studying
                </Button>
              </div>
            </Card>
          )
        })}
      </div>

      {examPlans.length === 0 && !showCreateForm && (
        <Card className="p-8 text-center">
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center">
              <Target className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Exam Plans Yet</h3>
              <p className="text-gray-600">
                Create your first exam preparation plan to get started with structured studying.
              </p>
            </div>
            <Button onClick={() => setShowCreateForm(true)} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Your First Plan
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
