"use client"

import React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Clock, FileText, Settings } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"

interface ExamTemplate {
  id: string
  name: string
  exam_type: string
  duration_minutes: number
  total_questions: number
  passing_score: number
}

export function ExamCreationWizard() {
  const [step, setStep] = useState(1)
  const [examData, setExamData] = useState({
    title: "",
    exam_template_id: "",
    custom_duration: "",
    custom_questions: "",
    is_timed: true,
    calculator_allowed: false,
    reference_materials: false,
    topics: [] as string[],
  })
  const [templates, setTemplates] = useState<ExamTemplate[]>([])
  const [loading, setLoading] = useState(false)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const fetchTemplates = async () => {
    const { data } = await supabase.from("exam_templates").select("*").eq("is_active", true)
    if (data) setTemplates(data)
  }

  const handleCreateExam = async () => {
    try {
      setLoading(true)
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const selectedTemplate = templates.find((t) => t.id === examData.exam_template_id)
      if (!selectedTemplate) return

      // Create exam simulation
      const { data: exam, error } = await supabase
        .from("exam_simulations")
        .insert({
          user_id: user.id,
          exam_template_id: examData.exam_template_id,
          title: examData.title,
          duration_minutes: examData.custom_duration
            ? Number.parseInt(examData.custom_duration)
            : selectedTemplate.duration_minutes,
          total_questions: examData.custom_questions
            ? Number.parseInt(examData.custom_questions)
            : selectedTemplate.total_questions,
          is_timed: examData.is_timed,
          exam_conditions: {
            calculator_allowed: examData.calculator_allowed,
            reference_materials: examData.reference_materials,
          },
        })
        .select()
        .single()

      if (error) throw error

      // Generate questions for the exam
      await generateExamQuestions(exam.id, selectedTemplate, examData.topics)

      // Redirect to exam
      window.location.href = `/exam-simulation/${exam.id}`
    } catch (error) {
      console.error("Error creating exam:", error)
    } finally {
      setLoading(false)
    }
  }

  const generateExamQuestions = async (examId: string, template: ExamTemplate, topics: string[]) => {
    // This would typically call an AI service to generate questions
    // For now, we'll create sample questions
    const sampleQuestions = Array.from({ length: template.total_questions }, (_, index) => ({
      exam_simulation_id: examId,
      question_number: index + 1,
      question_text: `Sample question ${index + 1} for ${template.name}`,
      question_type: "multiple_choice",
      options: {
        A: "Option A",
        B: "Option B",
        C: "Option C",
        D: "Option D",
      },
      correct_answer: "A",
      difficulty_level: index % 3 === 0 ? "easy" : index % 3 === 1 ? "medium" : "hard",
      topic_tags: topics.length > 0 ? [topics[index % topics.length]] : ["general"],
      explanation: `This is the explanation for question ${index + 1}`,
    }))

    await supabase.from("exam_simulation_questions").insert(sampleQuestions)
  }

  React.useEffect(() => {
    fetchTemplates()
  }, [])

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Progress Steps */}
      <div className="flex items-center justify-center space-x-4 mb-8">
        {[1, 2, 3].map((stepNumber) => (
          <div key={stepNumber} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= stepNumber ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-600"
              }`}
            >
              {stepNumber}
            </div>
            {stepNumber < 3 && <div className="w-16 h-0.5 bg-gray-200 mx-2" />}
          </div>
        ))}
      </div>

      {/* Step 1: Select Exam Type */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Select Exam Type
            </CardTitle>
            <CardDescription>Choose the type of exam you want to simulate</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {templates.map((template) => (
                <Card
                  key={template.id}
                  className={`cursor-pointer transition-colors ${
                    examData.exam_template_id === template.id ? "border-indigo-500 bg-indigo-50" : "hover:bg-gray-50"
                  }`}
                  onClick={() => setExamData({ ...examData, exam_template_id: template.id })}
                >
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">{template.name}</CardTitle>
                    <Badge variant="outline">{template.exam_type}</Badge>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <div className="flex justify-between">
                        <span>Duration:</span>
                        <span>{template.duration_minutes} minutes</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Questions:</span>
                        <span>{template.total_questions}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Passing Score:</span>
                        <span>{template.passing_score}%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="flex justify-end">
              <Button onClick={() => setStep(2)} disabled={!examData.exam_template_id}>
                Next
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Customize Settings */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Customize Exam Settings
            </CardTitle>
            <CardDescription>Adjust the exam parameters to your needs</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Exam Title</Label>
                  <Input
                    id="title"
                    placeholder="My Practice Exam"
                    value={examData.title}
                    onChange={(e) => setExamData({ ...examData, title: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="duration">Custom Duration (minutes)</Label>
                  <Input
                    id="duration"
                    type="number"
                    placeholder="Leave empty for default"
                    value={examData.custom_duration}
                    onChange={(e) => setExamData({ ...examData, custom_duration: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="questions">Custom Question Count</Label>
                  <Input
                    id="questions"
                    type="number"
                    placeholder="Leave empty for default"
                    value={examData.custom_questions}
                    onChange={(e) => setExamData({ ...examData, custom_questions: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-4">
                <div className="space-y-3">
                  <Label>Exam Conditions</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="timed"
                        checked={examData.is_timed}
                        onCheckedChange={(checked) => setExamData({ ...examData, is_timed: checked as boolean })}
                      />
                      <Label htmlFor="timed">Timed exam</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="calculator"
                        checked={examData.calculator_allowed}
                        onCheckedChange={(checked) =>
                          setExamData({ ...examData, calculator_allowed: checked as boolean })
                        }
                      />
                      <Label htmlFor="calculator">Allow calculator</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="reference"
                        checked={examData.reference_materials}
                        onCheckedChange={(checked) =>
                          setExamData({ ...examData, reference_materials: checked as boolean })
                        }
                      />
                      <Label htmlFor="reference">Allow reference materials</Label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button onClick={() => setStep(3)} disabled={!examData.title}>
                Next
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Review and Create */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Review and Create
            </CardTitle>
            <CardDescription>Review your exam settings before creating</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <h3 className="font-medium">Exam Summary</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Title:</span>
                  <p className="font-medium">{examData.title}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Type:</span>
                  <p className="font-medium">{templates.find((t) => t.id === examData.exam_template_id)?.name}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Duration:</span>
                  <p className="font-medium">
                    {examData.custom_duration ||
                      templates.find((t) => t.id === examData.exam_template_id)?.duration_minutes}{" "}
                    minutes
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Questions:</span>
                  <p className="font-medium">
                    {examData.custom_questions ||
                      templates.find((t) => t.id === examData.exam_template_id)?.total_questions}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                {examData.is_timed && <Badge variant="outline">Timed</Badge>}
                {examData.calculator_allowed && <Badge variant="outline">Calculator Allowed</Badge>}
                {examData.reference_materials && <Badge variant="outline">Reference Materials</Badge>}
              </div>
            </div>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button onClick={handleCreateExam} disabled={loading}>
                {loading ? "Creating..." : "Create Exam"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
