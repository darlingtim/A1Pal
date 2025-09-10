"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"
import { Clock, Target, AlertTriangle, Zap } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"

interface AnalyticsData {
  studySessions: any[]
  learningVelocity: any[]
  performancePatterns: any[]
  knowledgeGaps: any[]
  recommendations: any[]
  predictions: any[]
}

export function AdvancedAnalyticsDashboard() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    studySessions: [],
    learningVelocity: [],
    performancePatterns: [],
    knowledgeGaps: [],
    recommendations: [],
    predictions: [],
  })
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState("7d")

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchAnalyticsData()
  }, [timeRange])

  const fetchAnalyticsData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const dateFilter = getDateFilter(timeRange)

      // Fetch study sessions with performance data
      const { data: sessions } = await supabase
        .from("study_sessions")
        .select("*")
        .eq("user_id", user.id)
        .gte("start_time", dateFilter)
        .order("start_time", { ascending: true })

      // Fetch learning velocity
      const { data: velocity } = await supabase
        .from("learning_velocity")
        .select("*, subjects(name)")
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(10)

      // Fetch performance patterns
      const { data: patterns } = await supabase
        .from("performance_patterns")
        .select("*")
        .eq("user_id", user.id)
        .order("performance_score", { ascending: false })

      // Fetch knowledge gaps
      const { data: gaps } = await supabase
        .from("knowledge_gaps")
        .select("*, subjects(name)")
        .eq("user_id", user.id)
        .eq("is_resolved", false)
        .order("severity", { ascending: false })

      // Fetch recommendations
      const { data: recommendations } = await supabase
        .from("study_recommendations")
        .select("*")
        .eq("user_id", user.id)
        .is("is_dismissed", false)
        .order("priority", { ascending: false })
        .limit(5)

      // Fetch predictions
      const { data: predictions } = await supabase
        .from("performance_predictions")
        .select("*")
        .eq("user_id", user.id)
        .order("prediction_date", { ascending: false })
        .limit(3)

      setAnalyticsData({
        studySessions: sessions || [],
        learningVelocity: velocity || [],
        performancePatterns: patterns || [],
        knowledgeGaps: gaps || [],
        recommendations: recommendations || [],
        predictions: predictions || [],
      })
    } catch (error) {
      console.error("Error fetching analytics data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getDateFilter = (range: string) => {
    const now = new Date()
    switch (range) {
      case "7d":
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
      case "30d":
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString()
      case "90d":
        return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString()
      default:
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()
    }
  }

  const getPerformanceTrend = () => {
    return analyticsData.studySessions.map((session, index) => ({
      session: index + 1,
      accuracy: session.accuracy_percentage || 0,
      focus: session.focus_score || 5,
      date: new Date(session.start_time).toLocaleDateString(),
    }))
  }

  const getStudyTimeDistribution = () => {
    const timeSlots = {
      "Morning (6-12)": 0,
      "Afternoon (12-18)": 0,
      "Evening (18-24)": 0,
      "Night (0-6)": 0,
    }

    analyticsData.studySessions.forEach((session) => {
      const hour = new Date(session.start_time).getHours()
      if (hour >= 6 && hour < 12) timeSlots["Morning (6-12)"]++
      else if (hour >= 12 && hour < 18) timeSlots["Afternoon (12-18)"]++
      else if (hour >= 18 && hour < 24) timeSlots["Evening (18-24)"]++
      else timeSlots["Night (0-6)"]++
    })

    return Object.entries(timeSlots).map(([name, value]) => ({ name, value }))
  }

  const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300"]

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const avgAccuracy =
    analyticsData.studySessions.reduce((acc, session) => acc + (session.accuracy_percentage || 0), 0) /
    (analyticsData.studySessions.length || 1)

  const totalStudyTime = analyticsData.studySessions.reduce((acc, session) => acc + (session.duration_minutes || 0), 0)

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="flex gap-2">
        {["7d", "30d", "90d"].map((range) => (
          <Button
            key={range}
            variant={timeRange === range ? "default" : "outline"}
            size="sm"
            onClick={() => setTimeRange(range)}
          >
            {range === "7d" ? "7 Days" : range === "30d" ? "30 Days" : "90 Days"}
          </Button>
        ))}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Accuracy</CardTitle>
            <Target className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgAccuracy.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              {avgAccuracy > 80 ? "Excellent performance" : avgAccuracy > 60 ? "Good progress" : "Needs improvement"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Time</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round(totalStudyTime / 60)}h</div>
            <p className="text-xs text-muted-foreground">
              {Math.round(totalStudyTime / analyticsData.studySessions.length || 0)} min avg/session
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Learning Velocity</CardTitle>
            <Zap className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {analyticsData.learningVelocity.length > 0
                ? (
                    (analyticsData.learningVelocity.reduce((acc, item) => acc + (item.mastery_level || 0), 0) /
                      analyticsData.learningVelocity.length) *
                    100
                  ).toFixed(0)
                : 0}
              %
            </div>
            <p className="text-xs text-muted-foreground">Average mastery level</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Knowledge Gaps</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData.knowledgeGaps.length}</div>
            <p className="text-xs text-muted-foreground">
              {
                analyticsData.knowledgeGaps.filter((gap) => gap.severity === "high" || gap.severity === "critical")
                  .length
              }{" "}
              high priority
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="patterns">Patterns</TabsTrigger>
          <TabsTrigger value="velocity">Velocity</TabsTrigger>
          <TabsTrigger value="gaps">Knowledge Gaps</TabsTrigger>
          <TabsTrigger value="recommendations">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Trend</CardTitle>
                <CardDescription>Accuracy and focus over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={getPerformanceTrend()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="session" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="accuracy" stroke="#8884d8" name="Accuracy %" />
                    <Line type="monotone" dataKey="focus" stroke="#82ca9d" name="Focus Score" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Study Time Distribution</CardTitle>
                <CardDescription>When you study most effectively</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={getStudyTimeDistribution()}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {getStudyTimeDistribution().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {analyticsData.performancePatterns.map((pattern, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-sm">{pattern.pattern_type.replace("_", " ").toUpperCase()}</CardTitle>
                  <CardDescription>{pattern.pattern_value}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">{pattern.performance_score.toFixed(1)}%</span>
                    <Badge variant={pattern.performance_score > 80 ? "default" : "secondary"}>
                      {pattern.session_count} sessions
                    </Badge>
                  </div>
                  <Progress value={pattern.performance_score} className="mt-2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="velocity" className="space-y-4">
          <div className="space-y-4">
            {analyticsData.learningVelocity.map((item, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-sm">{item.topic_name}</CardTitle>
                  <CardDescription>{item.subjects?.name || "General"}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Mastery Level</span>
                      <span>{(item.mastery_level * 100).toFixed(0)}%</span>
                    </div>
                    <Progress value={item.mastery_level * 100} />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Reviews: {item.review_count}</span>
                      <span>Retention: {(item.retention_rate * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="gaps" className="space-y-4">
          <div className="space-y-4">
            {analyticsData.knowledgeGaps.map((gap, index) => (
              <Card
                key={index}
                className={`border-l-4 ${
                  gap.severity === "critical"
                    ? "border-red-500"
                    : gap.severity === "high"
                      ? "border-orange-500"
                      : gap.severity === "medium"
                        ? "border-yellow-500"
                        : "border-green-500"
                }`}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">{gap.topic_name}</CardTitle>
                    <Badge
                      variant={gap.severity === "critical" || gap.severity === "high" ? "destructive" : "secondary"}
                    >
                      {gap.severity}
                    </Badge>
                  </div>
                  <CardDescription>
                    {gap.subjects?.name || "General"} • {gap.gap_type}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {gap.recommended_actions && (
                      <div className="text-sm">
                        <strong>Recommended Actions:</strong>
                        <ul className="list-disc list-inside mt-1 text-muted-foreground">
                          {Object.values(gap.recommended_actions).map((action: any, i) => (
                            <li key={i}>{action}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <div className="space-y-4">
            {analyticsData.recommendations.map((rec, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">{rec.title}</CardTitle>
                    <Badge variant={rec.priority === "urgent" || rec.priority === "high" ? "destructive" : "default"}>
                      {rec.priority}
                    </Badge>
                  </div>
                  <CardDescription>{rec.recommendation_type.replace("_", " ")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm mb-3">{rec.description}</p>
                  <div className="flex gap-2">
                    <Button size="sm">Accept</Button>
                    <Button size="sm" variant="outline">
                      Dismiss
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
