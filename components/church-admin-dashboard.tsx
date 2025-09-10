"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users, BookOpen, Mail, Phone, CheckCircle, Clock, BarChart3, UserPlus, Settings } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Church {
  id: string
  name: string
  denomination: string
  pastor_name: string
  contact_email: string
  contact_phone: string
}

interface ChurchMember {
  id: string
  user_id: string
  member_name: string
  member_email: string
  member_phone: string
  join_date: string
  is_active: boolean
  analytics_consent: boolean
  consent_date: string
  profiles?: {
    display_name: string
  }
}

interface BibleAnalytics {
  member_id: string
  member_name: string
  chapters_completed: number
  total_study_time: number
  current_streak: number
  last_study_date: string
  favorite_books: string[]
}

interface ChurchAdminDashboardProps {
  church: Church
  userId: string
}

export function ChurchAdminDashboard({ church, userId }: ChurchAdminDashboardProps) {
  const [members, setMembers] = useState<ChurchMember[]>([])
  const [bibleAnalytics, setBibleAnalytics] = useState<BibleAnalytics[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMember, setSelectedMember] = useState<string>("all")
  const [newMemberEmail, setNewMemberEmail] = useState("")

  const supabase = createClient()

  useEffect(() => {
    fetchChurchMembers()
    fetchBibleAnalytics()
  }, [])

  const fetchChurchMembers = async () => {
    const { data } = await supabase
      .from("church_members")
      .select(`
        *,
        profiles (
          display_name
        )
      `)
      .eq("church_id", church.id)
      .order("join_date", { ascending: false })

    if (data) setMembers(data)
  }

  const fetchBibleAnalytics = async () => {
    // Get analytics for members who have given consent
    const { data: consentedMembers } = await supabase
      .from("church_members")
      .select("user_id, member_name")
      .eq("church_id", church.id)
      .eq("analytics_consent", true)

    if (!consentedMembers) return

    const analyticsPromises = consentedMembers.map(async (member) => {
      // Get Bible study progress
      const { data: progress } = await supabase
        .from("user_bible_progress")
        .select(`
          *,
          bible_chapters (
            bible_books (
              name
            )
          )
        `)
        .eq("user_id", member.user_id)

      // Get study sessions
      const { data: sessions } = await supabase.from("bible_study_sessions").select("*").eq("user_id", member.user_id)

      // Get study streaks
      const { data: streaks } = await supabase.from("study_streaks").select("*").eq("user_id", member.user_id).single()

      const completedChapters = progress?.filter((p) => p.completion_status === "completed").length || 0
      const totalStudyTime =
        sessions?.reduce((total, session) => {
          const duration =
            session.end_time && session.start_time
              ? Math.floor((new Date(session.end_time).getTime() - new Date(session.start_time).getTime()) / 60000)
              : 0
          return total + duration
        }, 0) || 0

      const favoriteBooks =
        progress?.reduce((books: string[], p: any) => {
          const bookName = p.bible_chapters?.bible_books?.name
          if (bookName && !books.includes(bookName)) {
            books.push(bookName)
          }
          return books
        }, []) || []

      return {
        member_id: member.user_id,
        member_name: member.member_name,
        chapters_completed: completedChapters,
        total_study_time: totalStudyTime,
        current_streak: streaks?.current_streak || 0,
        last_study_date: sessions?.[0]?.start_time || "",
        favorite_books: favoriteBooks.slice(0, 3),
      }
    })

    const analytics = await Promise.all(analyticsPromises)
    setBibleAnalytics(analytics)
    setLoading(false)
  }

  const inviteMember = async () => {
    if (!newMemberEmail) return

    try {
      const response = await fetch("/api/church/invite-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          churchId: church.id,
          memberEmail: newMemberEmail,
        }),
      })

      if (response.ok) {
        setNewMemberEmail("")
        fetchChurchMembers()
      }
    } catch (error) {
      console.error("Error inviting member:", error)
    }
  }

  const toggleMemberStatus = async (memberId: string, isActive: boolean) => {
    await supabase.from("church_members").update({ is_active: !isActive }).eq("id", memberId)

    fetchChurchMembers()
  }

  const consentedMembers = members.filter((m) => m.analytics_consent)
  const activeMembers = members.filter((m) => m.is_active)
  const totalStudyTime = bibleAnalytics.reduce((total, analytics) => total + analytics.total_study_time, 0)
  const totalChaptersCompleted = bibleAnalytics.reduce((total, analytics) => total + analytics.chapters_completed, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{church.name}</h1>
          <p className="text-gray-600">Church Administration Dashboard</p>
        </div>
        <Badge variant="secondary" className="text-sm">
          {church.denomination}
        </Badge>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Members</p>
                <p className="text-2xl font-bold">{members.length}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Members</p>
                <p className="text-2xl font-bold">{activeMembers.length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Chapters Completed</p>
                <p className="text-2xl font-bold">{totalChaptersCompleted}</p>
              </div>
              <BookOpen className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Study Hours</p>
                <p className="text-2xl font-bold">{Math.round(totalStudyTime / 60)}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="members" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="analytics">Bible Analytics</TabsTrigger>
          <TabsTrigger value="groups">Study Groups</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="space-y-6">
          {/* Add Member */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5" />
                Invite New Member
              </CardTitle>
              <CardDescription>Send an invitation to join your church's Bible study program</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter member's email address"
                  value={newMemberEmail}
                  onChange={(e) => setNewMemberEmail(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={inviteMember}>Send Invitation</Button>
              </div>
            </CardContent>
          </Card>

          {/* Members List */}
          <Card>
            <CardHeader>
              <CardTitle>Church Members</CardTitle>
              <CardDescription>Manage your church members and their Bible study participation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {members.map((member) => (
                  <div key={member.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div>
                        <h3 className="font-medium">{member.member_name}</h3>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Mail className="h-4 w-4" />
                          {member.member_email}
                          {member.member_phone && (
                            <>
                              <Phone className="h-4 w-4 ml-2" />
                              {member.member_phone}
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant={member.is_active ? "default" : "secondary"}>
                            {member.is_active ? "Active" : "Inactive"}
                          </Badge>
                          {member.analytics_consent && (
                            <Badge variant="outline" className="text-green-600">
                              Analytics Consent
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleMemberStatus(member.id, member.is_active)}
                      >
                        {member.is_active ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Bible Study Analytics
              </CardTitle>
              <CardDescription>
                View Bible study progress for members who have given consent ({consentedMembers.length} of{" "}
                {members.length} members)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8">Loading analytics...</div>
              ) : bibleAnalytics.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No analytics available. Members need to give consent to share their study data.
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Member Selection */}
                  <Select value={selectedMember} onValueChange={setSelectedMember}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="View all members or select specific member" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Members</SelectItem>
                      {bibleAnalytics.map((analytics) => (
                        <SelectItem key={analytics.member_id} value={analytics.member_id}>
                          {analytics.member_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Analytics Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {bibleAnalytics
                      .filter((analytics) => selectedMember === "all" || analytics.member_id === selectedMember)
                      .map((analytics) => (
                        <Card key={analytics.member_id}>
                          <CardHeader className="pb-3">
                            <CardTitle className="text-lg">{analytics.member_name}</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground">Chapters</p>
                                <p className="text-xl font-bold">{analytics.chapters_completed}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Study Time</p>
                                <p className="text-xl font-bold">{Math.round(analytics.total_study_time / 60)}h</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Streak</p>
                                <p className="text-xl font-bold">{analytics.current_streak} days</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Last Study</p>
                                <p className="text-sm">
                                  {analytics.last_study_date
                                    ? new Date(analytics.last_study_date).toLocaleDateString()
                                    : "Never"}
                                </p>
                              </div>
                            </div>

                            {analytics.favorite_books.length > 0 && (
                              <div>
                                <p className="text-sm text-muted-foreground mb-2">Favorite Books</p>
                                <div className="flex flex-wrap gap-1">
                                  {analytics.favorite_books.map((book, index) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {book}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="groups" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Bible Study Groups</CardTitle>
              <CardDescription>Manage Bible study groups and track group progress</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">Bible study groups feature coming soon...</div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Church Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Church Name</label>
                  <Input value={church.name} readOnly />
                </div>
                <div>
                  <label className="text-sm font-medium">Denomination</label>
                  <Input value={church.denomination} readOnly />
                </div>
                <div>
                  <label className="text-sm font-medium">Pastor Name</label>
                  <Input value={church.pastor_name} readOnly />
                </div>
                <div>
                  <label className="text-sm font-medium">Contact Email</label>
                  <Input value={church.contact_email} readOnly />
                </div>
              </div>
              <Button variant="outline">Edit Church Information</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
