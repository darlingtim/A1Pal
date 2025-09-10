"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BookOpen, GraduationCap, Target } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface EducationalLevel {
  id: string
  name: string
  description: string
}

interface Class {
  id: string
  name: string
  code: string
  level_id: string
}

interface Subject {
  id: string
  name: string
  code: string
  description: string
}

interface Examination {
  id: string
  name: string
  full_name: string
  exam_body: {
    name: string
    full_name: string
  }
}

interface CurriculumSelectorProps {
  onSelectionChange: (selection: {
    levelId?: string
    classId?: string
    subjectId?: string
    examinationId?: string
    studyType: "curriculum" | "exam_prep"
  }) => void
}

export default function NigerianCurriculumSelector({ onSelectionChange }: CurriculumSelectorProps) {
  const [levels, setLevels] = useState<EducationalLevel[]>([])
  const [classes, setClasses] = useState<Class[]>([])
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [examinations, setExaminations] = useState<Examination[]>([])

  const [selectedLevel, setSelectedLevel] = useState<string>("")
  const [selectedClass, setSelectedClass] = useState<string>("")
  const [selectedSubject, setSelectedSubject] = useState<string>("")
  const [selectedExamination, setSelectedExamination] = useState<string>("")
  const [studyType, setStudyType] = useState<"curriculum" | "exam_prep">("curriculum")

  const supabase = createClient()

  useEffect(() => {
    fetchLevels()
    fetchExaminations()
  }, [])

  useEffect(() => {
    if (selectedLevel) {
      fetchClasses(selectedLevel)
    }
  }, [selectedLevel])

  useEffect(() => {
    if (selectedClass) {
      fetchSubjects(selectedClass)
    }
  }, [selectedClass])

  useEffect(() => {
    onSelectionChange({
      levelId: selectedLevel || undefined,
      classId: selectedClass || undefined,
      subjectId: selectedSubject || undefined,
      examinationId: selectedExamination || undefined,
      studyType,
    })
  }, [selectedLevel, selectedClass, selectedSubject, selectedExamination, studyType, onSelectionChange])

  const fetchLevels = async () => {
    const { data } = await supabase.from("educational_levels").select("*").order("name")

    if (data) setLevels(data)
  }

  const fetchClasses = async (levelId: string) => {
    const { data } = await supabase.from("classes").select("*").eq("level_id", levelId).order("name")

    if (data) setClasses(data)
  }

  const fetchSubjects = async (classId: string) => {
    const { data } = await supabase
      .from("class_subjects")
      .select(`
        subject_id,
        subjects (
          id,
          name,
          code,
          description
        )
      `)
      .eq("class_id", classId)

    if (data) {
      const subjectList = data.map((item) => item.subjects).filter(Boolean)
      setSubjects(subjectList as Subject[])
    }
  }

  const fetchExaminations = async () => {
    const { data } = await supabase
      .from("examinations")
      .select(`
        id,
        name,
        full_name,
        exam_bodies (
          name,
          full_name
        )
      `)
      .order("name")

    if (data) {
      const examList = data.map((exam) => ({
        ...exam,
        exam_body: exam.exam_bodies,
      }))
      setExaminations(examList as Examination[])
    }
  }

  const resetSelections = () => {
    setSelectedLevel("")
    setSelectedClass("")
    setSelectedSubject("")
    setSelectedExamination("")
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5" />
          Nigerian Education System
        </CardTitle>
        <CardDescription>
          Select your educational level, class, and subject to access curriculum-aligned study materials
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Study Type Selection */}
        <div className="flex gap-2">
          <Button
            variant={studyType === "curriculum" ? "default" : "outline"}
            onClick={() => setStudyType("curriculum")}
            className="flex items-center gap-2"
          >
            <BookOpen className="h-4 w-4" />
            Curriculum Study
          </Button>
          <Button
            variant={studyType === "exam_prep" ? "default" : "outline"}
            onClick={() => setStudyType("exam_prep")}
            className="flex items-center gap-2"
          >
            <Target className="h-4 w-4" />
            Exam Preparation
          </Button>
        </div>

        {studyType === "curriculum" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Educational Level */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Educational Level</label>
              <Select
                value={selectedLevel}
                onValueChange={(value) => {
                  setSelectedLevel(value)
                  setSelectedClass("")
                  setSelectedSubject("")
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select level" />
                </SelectTrigger>
                <SelectContent>
                  {levels.map((level) => (
                    <SelectItem key={level.id} value={level.id}>
                      <div>
                        <div className="font-medium">{level.name}</div>
                        <div className="text-xs text-muted-foreground">{level.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Class */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Class</label>
              <Select
                value={selectedClass}
                onValueChange={(value) => {
                  setSelectedClass(value)
                  setSelectedSubject("")
                }}
                disabled={!selectedLevel}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select class" />
                </SelectTrigger>
                <SelectContent>
                  {classes.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Subject */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject} disabled={!selectedClass}>
                <SelectTrigger>
                  <SelectValue placeholder="Select subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.map((subject) => (
                    <SelectItem key={subject.id} value={subject.id}>
                      <div>
                        <div className="font-medium">{subject.name}</div>
                        <div className="text-xs text-muted-foreground">{subject.code}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {studyType === "exam_prep" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Examination</label>
              <Select value={selectedExamination} onValueChange={setSelectedExamination}>
                <SelectTrigger>
                  <SelectValue placeholder="Select examination" />
                </SelectTrigger>
                <SelectContent>
                  {examinations.map((exam) => (
                    <SelectItem key={exam.id} value={exam.id}>
                      <div>
                        <div className="font-medium">{exam.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {exam.full_name} - {exam.exam_body?.name}
                        </div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedExamination && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Subject (Optional)</label>
                  <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                    <SelectTrigger>
                      <SelectValue placeholder="All subjects" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Subjects</SelectItem>
                      {subjects.map((subject) => (
                        <SelectItem key={subject.id} value={subject.id}>
                          {subject.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Selection Summary */}
        {(selectedLevel || selectedExamination) && (
          <div className="flex flex-wrap gap-2 p-4 bg-muted rounded-lg">
            <Badge variant="secondary">{studyType === "curriculum" ? "Curriculum Study" : "Exam Preparation"}</Badge>
            {selectedLevel && <Badge variant="outline">{levels.find((l) => l.id === selectedLevel)?.name}</Badge>}
            {selectedClass && <Badge variant="outline">{classes.find((c) => c.id === selectedClass)?.name}</Badge>}
            {selectedSubject && <Badge variant="outline">{subjects.find((s) => s.id === selectedSubject)?.name}</Badge>}
            {selectedExamination && (
              <Badge variant="outline">{examinations.find((e) => e.id === selectedExamination)?.name}</Badge>
            )}
            <Button variant="ghost" size="sm" onClick={resetSelections}>
              Clear
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
