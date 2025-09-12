"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Brain, TrendingUp, Target, AlertTriangle, Lightbulb, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"

interface LearningAnalytics {
  subject_area: string
  topic: string
  difficulty_level: number
  accuracy_rate: number
  response_time_avg: number
  learning_velocity: number
  confidence_score: number
}

interface DetectedWeakness {
  id: string
  weakness_type: string
  subject_area: string
  topic: string
  severity_level: number
  detection_confidence: number
  recommended_actions: string[]
  status: string
}

interface AdaptiveRecommendation {
  id: string
  recommendation_type: string
  title: string
  description: string
  priority_level: number
  recommendation_data: any
  status: string
}

interface LearningStyleProfile {
  visual_preference: number
  auditory_preference: number
  kinesthetic_preference: number
  reading_preference: number
  preferred_difficulty_progression: string
  optimal_session_length: number
  best_study_times: number[]
}

interface AdaptiveLearningEngineProps {
  userId: string
  analytics: LearningAnalytics[]
  weaknesses: DetectedWeakness[]
  recommendations: AdaptiveRecommendation[]
  learningStyle: LearningStyleProfile
  onUpdateLearningStyle: (style: Partial<LearningStyleProfile>) => void
  onAcceptRecommendation: (id: string) => void
  onDismissRecommendation: (id: string) => void
}

export function AdaptiveLearningEngine({
  userId,
  analytics,
  weaknesses,
  recommendations,
  learningStyle,
  onUpdateLearningStyle,
  onAcceptRecommendation,
  onDismissRecommendation,
}: AdaptiveLearningEngineProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>("")

  // Calculate overall learning metrics
  const overallAccuracy =
    analytics.length > 0 ? analytics.reduce((sum, a) => sum + a.accuracy_rate, 0) / analytics.length : 0

  const averageLearningVelocity =
    analytics.length > 0 ? analytics.reduce((sum, a) => sum + a.learning_velocity, 0) / analytics.length : 1

  const activeWeaknesses = weaknesses.filter((w) => w.status === "active")
  const pendingRecommendations = recommendations.filter((r) => r.status === "pending")

  const getDifficultyColor = (level: number) => {
    if (level <= 2) return "bg-green-100 text-green-800"
    if (level <= 3) return "bg-yellow-100 text-yellow-800"
    if (level <= 4) return "bg-orange-100 text-orange-800"
    return "bg-red-100 text-red-800"
  }

  const getSeverityColor = (level: number) => {
    if (level <= 2) return "text-yellow-600"
    if (level <= 3) return "text-orange-600"
    return "text-red-600"
  }

  const getPriorityColor = (level: number) => {
    if (level <= 2) return "border-gray-200"
    if (level <= 3) return "border-yellow-200"
    if (level <= 4) return "border-orange-200"
    return "border-red-200"
  }

  const getDominantLearningStyle = () => {
    const styles = [
      { name: "Visual", value: learningStyle.visual_preference },
      { name: "Auditory", value: learningStyle.auditory_preference },
      { name: "Kinesthetic", value: learningStyle.kinesthetic_preference },
      { name: "Reading", value: learningStyle.reading_preference },
    ]
    return styles.reduce((max, style) => (style.value > max.value ? style : max))
  }

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Accuracy</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallAccuracy.toFixed(1)}%</div>
            <Progress value={overallAccuracy} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Learning Velocity</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageLearningVelocity.toFixed(2)}x</div>
            <p className="text-xs text-muted-foreground">Rate of improvement</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Weaknesses</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeWeaknesses.length}</div>
            <p className="text-xs text-muted-foreground">Areas needing attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Learning Style</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getDominantLearningStyle().name}</div>
            <p className="text-xs text-muted-foreground">Dominant preference</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="analytics" className="space-y-4">
        <TabsList>
          <TabsTrigger value="analytics">Performance Analytics</TabsTrigger>
          <TabsTrigger value="weaknesses">Weakness Detection</TabsTrigger>
          <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
          <TabsTrigger value="learning-style">Learning Style</TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Subject Performance Analytics
              </CardTitle>
              <CardDescription>
                Detailed breakdown of your performance across different subjects and topics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.map((analytic, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <div className="font-medium">{analytic.subject_area}</div>
                      <div className="text-sm text-muted-foreground">{analytic.topic}</div>
                      <div className="flex items-center gap-2">
                        <Badge className={getDifficultyColor(analytic.difficulty_level)}>
                          Level {analytic.difficulty_level}
                        </Badge>
                        <span className="text-sm">Velocity: {analytic.learning_velocity.toFixed(2)}x</span>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-lg font-semibold">{analytic.accuracy_rate.toFixed(1)}%</div>
                      <div className="text-sm text-muted-foreground">Avg: {analytic.response_time_avg}ms</div>
                      <Progress value={analytic.confidence_score} className="w-20" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="weaknesses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Detected Learning Weaknesses
              </CardTitle>
              <CardDescription>AI-identified areas where you might need additional focus and practice</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeWeaknesses.map((weakness) => (
                  <div key={weakness.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-medium">
                          {weakness.subject_area} - {weakness.topic}
                        </div>
                        <div className="text-sm text-muted-foreground capitalize">{weakness.weakness_type}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <AlertTriangle className={cn("h-4 w-4", getSeverityColor(weakness.severity_level))} />
                        <span className="text-sm">Severity: {weakness.severity_level}/5</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm">
                        <strong>Confidence:</strong> {weakness.detection_confidence.toFixed(1)}%
                      </div>
                      <div className="text-sm">
                        <strong>Recommended Actions:</strong>
                        <ul className="list-disc list-inside mt-1 space-y-1">
                          {weakness.recommended_actions.map((action, idx) => (
                            <li key={idx} className="text-muted-foreground">
                              {action}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
                {activeWeaknesses.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No active weaknesses detected. Great job!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                AI-Powered Recommendations
              </CardTitle>
              <CardDescription>Personalized suggestions to optimize your learning experience</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingRecommendations.map((recommendation) => (
                  <div
                    key={recommendation.id}
                    className={cn("p-4 border rounded-lg", getPriorityColor(recommendation.priority_level))}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="space-y-1">
                        <div className="font-medium">{recommendation.title}</div>
                        <div className="text-sm text-muted-foreground">{recommendation.description}</div>
                        <Badge variant="outline" className="text-xs">
                          {recommendation.recommendation_type.replace("_", " ")}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          Priority: {recommendation.priority_level}/5
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" onClick={() => onAcceptRecommendation(recommendation.id)}>
                        Accept
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => onDismissRecommendation(recommendation.id)}>
                        Dismiss
                      </Button>
                    </div>
                  </div>
                ))}
                {pendingRecommendations.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Lightbulb className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No new recommendations at this time.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="learning-style" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Learning Style Profile
              </CardTitle>
              <CardDescription>
                Your personalized learning preferences based on AI analysis of your study patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Visual Learning</label>
                    <Progress value={learningStyle.visual_preference * 100} />
                    <span className="text-xs text-muted-foreground">
                      {(learningStyle.visual_preference * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Auditory Learning</label>
                    <Progress value={learningStyle.auditory_preference * 100} />
                    <span className="text-xs text-muted-foreground">
                      {(learningStyle.auditory_preference * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Kinesthetic Learning</label>
                    <Progress value={learningStyle.kinesthetic_preference * 100} />
                    <span className="text-xs text-muted-foreground">
                      {(learningStyle.kinesthetic_preference * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Reading/Writing</label>
                    <Progress value={learningStyle.reading_preference * 100} />
                    <span className="text-xs text-muted-foreground">
                      {(learningStyle.reading_preference * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Optimal Session Length</label>
                    <div className="text-lg font-semibold">{learningStyle.optimal_session_length} minutes</div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Difficulty Progression</label>
                    <Badge variant="outline" className="capitalize">
                      {learningStyle.preferred_difficulty_progression}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Best Study Times</label>
                  <div className="flex flex-wrap gap-2">
                    {learningStyle.best_study_times.map((hour, index) => (
                      <Badge key={index} variant="secondary">
                        {hour}:00 - {hour + 1}:00
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
