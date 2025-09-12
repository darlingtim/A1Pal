"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Trophy, Star, Flame, Target, Crown, Zap, Heart, Battery, TrendingUp, Calendar, Award } from "lucide-react"
import { cn } from "@/lib/utils"

interface UserProgress {
  total_xp: number
  current_level: number
  xp_to_next_level: number
  study_streak_days: number
  longest_streak: number
  total_study_time: number
  cards_reviewed: number
  quizzes_completed: number
  perfect_scores: number
}

interface Achievement {
  id: string
  name: string
  description: string
  category: string
  icon: string
  xp_reward: number
  rarity: string
  unlocked_at?: string
  progress?: number
  requirements: any
}

interface LeaderboardEntry {
  rank: number
  display_name: string
  score: number
  is_anonymous: boolean
  user_id: string
}

interface Challenge {
  id: string
  title: string
  description: string
  challenge_type: string
  target_value: number
  xp_reward: number
  current_progress: number
  is_completed: boolean
  end_date: string
}

interface StudyPet {
  pet_name: string
  pet_type: string
  level: number
  happiness: number
  energy: number
  evolution_stage: number
  accessories: string[]
}

interface GamificationDashboardProps {
  userProgress: UserProgress
  achievements: Achievement[]
  leaderboardEntries: LeaderboardEntry[]
  challenges: Challenge[]
  studyPet: StudyPet
  onFeedPet: () => void
  onPlayWithPet: () => void
  onJoinChallenge: (challengeId: string) => void
}

export function GamificationDashboard({
  userProgress,
  achievements,
  leaderboardEntries,
  challenges,
  studyPet,
  onFeedPet,
  onPlayWithPet,
  onJoinChallenge,
}: GamificationDashboardProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all")

  const unlockedAchievements = achievements.filter((a) => a.unlocked_at)
  const lockedAchievements = achievements.filter((a) => !a.unlocked_at)

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "common":
        return "bg-gray-100 text-gray-800 border-gray-300"
      case "rare":
        return "bg-blue-100 text-blue-800 border-blue-300"
      case "epic":
        return "bg-purple-100 text-purple-800 border-purple-300"
      case "legendary":
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"
    }
  }

  const getChallengeTypeColor = (type: string) => {
    switch (type) {
      case "daily":
        return "bg-green-100 text-green-800"
      case "weekly":
        return "bg-blue-100 text-blue-800"
      case "monthly":
        return "bg-purple-100 text-purple-800"
      case "special":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPetEmoji = (petType: string, evolutionStage: number) => {
    const pets = {
      owl: ["🐣", "🦉", "🦉", "🦅", "🦅"],
      cat: ["🐱", "🐱", "🐈", "🐈‍⬛", "🦁"],
      dog: ["🐶", "🐕", "🐕‍🦺", "🐺", "🐺"],
      dragon: ["🥚", "🐲", "🐉", "🐉", "🐲"],
      phoenix: ["🐣", "🐦", "🦅", "🔥🦅", "🔥🦅🔥"],
    }
    return pets[petType as keyof typeof pets]?.[evolutionStage - 1] || "🐾"
  }

  const getXPProgress = () => {
    const currentLevelXP = userProgress.current_level * 100
    const nextLevelXP = (userProgress.current_level + 1) * 100
    const progressXP = userProgress.total_xp - currentLevelXP
    const neededXP = nextLevelXP - currentLevelXP
    return (progressXP / neededXP) * 100
  }

  return (
    <div className="space-y-6">
      {/* User Progress Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Level & XP</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Level {userProgress.current_level}</div>
            <Progress value={getXPProgress()} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {userProgress.total_xp} XP total • {userProgress.xp_to_next_level} to next level
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Streak</CardTitle>
            <Flame className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userProgress.study_streak_days} days</div>
            <p className="text-xs text-muted-foreground">Best: {userProgress.longest_streak} days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Time</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.floor(userProgress.total_study_time / 60)}h</div>
            <p className="text-xs text-muted-foreground">{userProgress.total_study_time % 60}m total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Achievements</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unlockedAchievements.length}</div>
            <p className="text-xs text-muted-foreground">of {achievements.length} unlocked</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="achievements" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="challenges">Challenges</TabsTrigger>
          <TabsTrigger value="pet">Study Pet</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
        </TabsList>

        <TabsContent value="achievements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Achievement Gallery
              </CardTitle>
              <CardDescription>Track your learning milestones and unlock rewards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Unlocked Achievements */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-yellow-600" />
                    Unlocked ({unlockedAchievements.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {unlockedAchievements.map((achievement) => (
                      <div
                        key={achievement.id}
                        className={cn(
                          "p-4 rounded-lg border-2 bg-gradient-to-br from-yellow-50 to-orange-50",
                          getRarityColor(achievement.rarity),
                        )}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="text-2xl">{achievement.icon}</div>
                          <Badge className={getRarityColor(achievement.rarity)} variant="outline">
                            {achievement.rarity}
                          </Badge>
                        </div>
                        <div className="space-y-1">
                          <div className="font-semibold">{achievement.name}</div>
                          <div className="text-sm text-muted-foreground">{achievement.description}</div>
                          <div className="flex items-center gap-2 text-sm">
                            <Zap className="h-3 w-3 text-yellow-600" />
                            <span>{achievement.xp_reward} XP</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Locked Achievements */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Target className="h-5 w-5 text-gray-600" />
                    In Progress ({lockedAchievements.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {lockedAchievements.map((achievement) => (
                      <div key={achievement.id} className="p-4 rounded-lg border bg-gray-50">
                        <div className="flex items-start justify-between mb-2">
                          <div className="text-2xl grayscale">{achievement.icon}</div>
                          <Badge variant="outline">{achievement.rarity}</Badge>
                        </div>
                        <div className="space-y-2">
                          <div className="font-semibold text-gray-700">{achievement.name}</div>
                          <div className="text-sm text-muted-foreground">{achievement.description}</div>
                          {achievement.progress !== undefined && (
                            <Progress value={achievement.progress} className="h-2" />
                          )}
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Zap className="h-3 w-3" />
                            <span>{achievement.xp_reward} XP</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="h-5 w-5" />
                Global Leaderboard
              </CardTitle>
              <CardDescription>See how you rank against other learners</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {leaderboardEntries.map((entry, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-lg",
                      entry.rank <= 3 ? "bg-gradient-to-r from-yellow-50 to-orange-50 border" : "bg-gray-50",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center font-bold",
                          entry.rank === 1
                            ? "bg-yellow-500 text-white"
                            : entry.rank === 2
                              ? "bg-gray-400 text-white"
                              : entry.rank === 3
                                ? "bg-orange-500 text-white"
                                : "bg-gray-200 text-gray-700",
                        )}
                      >
                        {entry.rank <= 3 ? (
                          <Crown className="h-4 w-4" />
                        ) : (
                          <span className="text-sm">{entry.rank}</span>
                        )}
                      </div>
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>{entry.display_name?.charAt(0) || "?"}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{entry.is_anonymous ? "Anonymous User" : entry.display_name}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">{entry.score.toLocaleString()} XP</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="challenges" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Active Challenges
              </CardTitle>
              <CardDescription>Complete challenges to earn bonus XP and rewards</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {challenges.map((challenge) => (
                  <div key={challenge.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <div className="font-semibold">{challenge.title}</div>
                          <Badge className={getChallengeTypeColor(challenge.challenge_type)}>
                            {challenge.challenge_type}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">{challenge.description}</div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-sm text-yellow-600">
                          <Zap className="h-3 w-3" />
                          <span>{challenge.xp_reward} XP</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>
                          {challenge.current_progress} / {challenge.target_value}
                        </span>
                      </div>
                      <Progress value={(challenge.current_progress / challenge.target_value) * 100} />
                      <div className="flex justify-between items-center">
                        <div className="text-xs text-muted-foreground">
                          Ends: {new Date(challenge.end_date).toLocaleDateString()}
                        </div>
                        {challenge.is_completed ? (
                          <Badge className="bg-green-100 text-green-800">Completed</Badge>
                        ) : (
                          <Button size="sm" onClick={() => onJoinChallenge(challenge.id)}>
                            Join Challenge
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pet" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Study Pet: {studyPet.pet_name}
              </CardTitle>
              <CardDescription>Take care of your virtual study companion</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Pet Display */}
                <div className="text-center">
                  <div className="text-8xl mb-4">{getPetEmoji(studyPet.pet_type, studyPet.evolution_stage)}</div>
                  <div className="space-y-2">
                    <div className="text-xl font-semibold">{studyPet.pet_name}</div>
                    <Badge variant="outline">Level {studyPet.level}</Badge>
                    <Badge variant="outline">Stage {studyPet.evolution_stage}</Badge>
                  </div>
                </div>

                {/* Pet Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-red-500" />
                      <span className="text-sm font-medium">Happiness</span>
                    </div>
                    <Progress value={studyPet.happiness} className="h-3" />
                    <div className="text-xs text-muted-foreground">{studyPet.happiness}/100</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Battery className="h-4 w-4 text-blue-500" />
                      <span className="text-sm font-medium">Energy</span>
                    </div>
                    <Progress value={studyPet.energy} className="h-3" />
                    <div className="text-xs text-muted-foreground">{studyPet.energy}/100</div>
                  </div>
                </div>

                {/* Pet Actions */}
                <div className="flex gap-2 justify-center">
                  <Button onClick={onFeedPet} disabled={studyPet.happiness >= 100}>
                    <Heart className="h-4 w-4 mr-2" />
                    Feed Pet
                  </Button>
                  <Button onClick={onPlayWithPet} disabled={studyPet.energy <= 10}>
                    <Zap className="h-4 w-4 mr-2" />
                    Play
                  </Button>
                </div>

                {/* Pet Care Tips */}
                <div className="text-sm text-muted-foreground text-center space-y-1">
                  <p>💡 Study regularly to keep your pet happy and energized!</p>
                  <p>🎯 Complete challenges to unlock new accessories and evolutions.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Detailed Statistics
              </CardTitle>
              <CardDescription>Your complete learning journey overview</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">Study Metrics</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Cards Reviewed</span>
                      <span className="font-medium">{userProgress.cards_reviewed.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Quizzes Completed</span>
                      <span className="font-medium">{userProgress.quizzes_completed.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Perfect Scores</span>
                      <span className="font-medium">{userProgress.perfect_scores.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Study Time</span>
                      <span className="font-medium">
                        {Math.floor(userProgress.total_study_time / 60)}h {userProgress.total_study_time % 60}m
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold">Achievement Progress</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Common Achievements</span>
                      <span className="font-medium">
                        {unlockedAchievements.filter((a) => a.rarity === "common").length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Rare Achievements</span>
                      <span className="font-medium">
                        {unlockedAchievements.filter((a) => a.rarity === "rare").length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Epic Achievements</span>
                      <span className="font-medium">
                        {unlockedAchievements.filter((a) => a.rarity === "epic").length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Legendary Achievements</span>
                      <span className="font-medium">
                        {unlockedAchievements.filter((a) => a.rarity === "legendary").length}
                      </span>
                    </div>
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
