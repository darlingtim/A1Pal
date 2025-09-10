"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Star, Flame, Target, Award } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"

interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  category: string
  points: number
  is_completed: boolean
  progress: number
  requirement_value: number
}

interface UserStats {
  total_points: number
  current_level: number
  study_streak: number
  longest_streak: number
  weekly_goal: number
  monthly_goal: number
}

interface LeaderboardEntry {
  user_id: string
  points: number
  rank: number
  profiles: {
    full_name: string
  }
}

export function GamificationDashboard() {
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [userStats, setUserStats] = useState<UserStats | null>(null)
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchGamificationData()
  }, [])

  const fetchGamificationData = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Fetch user achievements
      const { data: achievementsData } = await supabase
        .from("achievements")
        .select(`
          *,
          user_achievements!left (
            progress,
            is_completed
          )
        `)
        .order("points", { ascending: false })

      // Fetch user stats
      const { data: statsData } = await supabase.from("user_gamification").select("*").eq("user_id", user.id).single()

      // Fetch leaderboard
      const { data: leaderboardData } = await supabase
        .from("leaderboard_entries")
        .select(`
          user_id,
          points,
          rank,
          profiles!inner (
            full_name
          )
        `)
        .eq("period_type", "weekly")
        .order("rank", { ascending: true })
        .limit(10)

      if (achievementsData) {
        const processedAchievements = achievementsData.map((achievement) => ({
          ...achievement,
          is_completed: achievement.user_achievements?.[0]?.is_completed || false,
          progress: achievement.user_achievements?.[0]?.progress || 0,
        }))
        setAchievements(processedAchievements)
      }

      setUserStats(statsData)
      setLeaderboard(leaderboardData || [])
    } catch (error) {
      console.error("Error fetching gamification data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getLevelProgress = () => {
    if (!userStats) return 0
    const pointsForCurrentLevel = (userStats.current_level - 1) * 100
    const pointsForNextLevel = userStats.current_level * 100
    const progressPoints = userStats.total_points - pointsForCurrentLevel
    return (progressPoints / (pointsForNextLevel - pointsForCurrentLevel)) * 100
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Level & Points</CardTitle>
            <Star className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Level {userStats?.current_level || 1}</div>
            <p className="text-xs text-muted-foreground">{userStats?.total_points || 0} total points</p>
            <Progress value={getLevelProgress()} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userStats?.study_streak || 0} days</div>
            <p className="text-xs text-muted-foreground">Best: {userStats?.longest_streak || 0} days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weekly Goal</CardTitle>
            <Target className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3/{userStats?.weekly_goal || 5}</div>
            <p className="text-xs text-muted-foreground">Study sessions this week</p>
            <Progress value={60} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Tabs for different sections */}
      <Tabs defaultValue="achievements" className="space-y-4">
        <TabsList>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="challenges">Challenges</TabsTrigger>
        </TabsList>

        <TabsContent value="achievements" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((achievement) => (
              <Card
                key={achievement.id}
                className={`${achievement.is_completed ? "border-green-500 bg-green-50" : ""}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{achievement.icon}</span>
                      <div>
                        <CardTitle className="text-sm">{achievement.name}</CardTitle>
                        <Badge variant={achievement.is_completed ? "default" : "secondary"} className="text-xs">
                          {achievement.points} pts
                        </Badge>
                      </div>
                    </div>
                    {achievement.is_completed && <Award className="h-5 w-5 text-green-500" />}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <CardDescription className="text-xs mb-2">{achievement.description}</CardDescription>
                  {!achievement.is_completed && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Progress</span>
                        <span>
                          {achievement.progress}/{achievement.requirement_value}
                        </span>
                      </div>
                      <Progress value={(achievement.progress / achievement.requirement_value) * 100} className="h-2" />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Weekly Leaderboard
              </CardTitle>
              <CardDescription>Top performers this week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {leaderboard.map((entry, index) => (
                  <div key={entry.user_id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          index === 0
                            ? "bg-yellow-500 text-white"
                            : index === 1
                              ? "bg-gray-400 text-white"
                              : index === 2
                                ? "bg-orange-500 text-white"
                                : "bg-gray-200 text-gray-700"
                        }`}
                      >
                        {entry.rank}
                      </div>
                      <span className="font-medium">{entry.profiles.full_name}</span>
                    </div>
                    <Badge variant="outline">{entry.points} pts</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="challenges" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Daily Dedication</CardTitle>
                <CardDescription>Study every day this week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>3/7 days</span>
                  </div>
                  <Progress value={43} />
                  <div className="flex justify-between items-center">
                    <Badge variant="outline">50 pts reward</Badge>
                    <Button size="sm" variant="outline">
                      Join
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Flashcard Frenzy</CardTitle>
                <CardDescription>Review 50 flashcards today</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>23/50 cards</span>
                  </div>
                  <Progress value={46} />
                  <div className="flex justify-between items-center">
                    <Badge variant="outline">20 pts reward</Badge>
                    <Button size="sm" variant="outline">
                      Join
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
