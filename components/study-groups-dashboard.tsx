"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users, Plus, Search, MessageCircle, UserPlus, Calendar } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"

interface StudyGroup {
  id: string
  name: string
  description: string
  group_code: string
  subject_id: string
  exam_focus: string
  max_members: number
  is_public: boolean
  member_count: number
  creator_name: string
  subjects?: { name: string }
}

interface GroupMember {
  id: string
  role: string
  contribution_score: number
  profiles: { full_name: string }
}

export function StudyGroupsDashboard() {
  const [myGroups, setMyGroups] = useState<StudyGroup[]>([])
  const [publicGroups, setPublicGroups] = useState<StudyGroup[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showJoinDialog, setShowJoinDialog] = useState(false)
  const [loading, setLoading] = useState(true)
  const [newGroup, setNewGroup] = useState({
    name: "",
    description: "",
    exam_focus: "",
    is_public: true,
    max_members: 20,
  })
  const [joinCode, setJoinCode] = useState("")

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchStudyGroups()
  }, [])

  const fetchStudyGroups = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      // Fetch user's groups
      const { data: userGroups } = await supabase
        .from("study_groups")
        .select(`
          *,
          subjects(name),
          study_group_members!inner(role),
          profiles!creator_id(full_name)
        `)
        .eq("study_group_members.user_id", user.id)
        .eq("is_active", true)

      // Fetch public groups (excluding user's groups)
      const { data: publicGroupsData } = await supabase
        .from("study_groups")
        .select(`
          *,
          subjects(name),
          profiles!creator_id(full_name)
        `)
        .eq("is_public", true)
        .eq("is_active", true)
        .not("id", "in", `(${userGroups?.map((g) => g.id).join(",") || "''"}`)
        .limit(10)

      // Get member counts for all groups
      const allGroupIds = [...(userGroups || []), ...(publicGroupsData || [])].map((g) => g.id)
      const { data: memberCounts } = await supabase
        .from("study_group_members")
        .select("group_id")
        .in("group_id", allGroupIds)
        .eq("is_active", true)

      const memberCountMap =
        memberCounts?.reduce(
          (acc, member) => {
            acc[member.group_id] = (acc[member.group_id] || 0) + 1
            return acc
          },
          {} as Record<string, number>,
        ) || {}

      const processGroups = (groups: any[]) =>
        groups?.map((group) => ({
          ...group,
          member_count: memberCountMap[group.id] || 0,
          creator_name: group.profiles?.full_name || "Unknown",
        })) || []

      setMyGroups(processGroups(userGroups))
      setPublicGroups(processGroups(publicGroupsData))
    } catch (error) {
      console.error("Error fetching study groups:", error)
    } finally {
      setLoading(false)
    }
  }

  const createStudyGroup = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { data: group, error } = await supabase
        .from("study_groups")
        .insert({
          name: newGroup.name,
          description: newGroup.description,
          creator_id: user.id,
          exam_focus: newGroup.exam_focus,
          is_public: newGroup.is_public,
          max_members: newGroup.max_members,
        })
        .select()
        .single()

      if (error) throw error

      // Add creator as admin member
      await supabase.from("study_group_members").insert({
        group_id: group.id,
        user_id: user.id,
        role: "admin",
      })

      setShowCreateDialog(false)
      setNewGroup({ name: "", description: "", exam_focus: "", is_public: true, max_members: 20 })
      fetchStudyGroups()
    } catch (error) {
      console.error("Error creating study group:", error)
    }
  }

  const joinStudyGroup = async (groupId?: string, code?: string) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      let targetGroupId = groupId

      if (code) {
        const { data: group } = await supabase
          .from("study_groups")
          .select("id")
          .eq("group_code", code.toUpperCase())
          .single()

        if (!group) {
          alert("Invalid group code")
          return
        }
        targetGroupId = group.id
      }

      if (!targetGroupId) return

      const { error } = await supabase.from("study_group_members").insert({
        group_id: targetGroupId,
        user_id: user.id,
        role: "member",
      })

      if (error) throw error

      setShowJoinDialog(false)
      setJoinCode("")
      fetchStudyGroups()
    } catch (error) {
      console.error("Error joining study group:", error)
    }
  }

  const filteredPublicGroups = publicGroups.filter(
    (group) =>
      group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      group.exam_focus.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Study Groups</h2>
          <p className="text-gray-600">Collaborate and learn together with fellow students</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showJoinDialog} onOpenChange={setShowJoinDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <UserPlus className="h-4 w-4 mr-2" />
                Join Group
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Join Study Group</DialogTitle>
                <DialogDescription>Enter the group code to join an existing study group</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="groupCode">Group Code</Label>
                  <Input
                    id="groupCode"
                    placeholder="Enter 8-character code"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    maxLength={8}
                  />
                </div>
                <Button onClick={() => joinStudyGroup(undefined, joinCode)} className="w-full">
                  Join Group
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Group
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create Study Group</DialogTitle>
                <DialogDescription>Start a new study group and invite others to join</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Group Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., JAMB Mathematics 2024"
                    value={newGroup.name}
                    onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="What will this group focus on?"
                    value={newGroup.description}
                    onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="examFocus">Exam Focus</Label>
                  <Select
                    value={newGroup.exam_focus}
                    onValueChange={(value) => setNewGroup({ ...newGroup, exam_focus: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select exam type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="JAMB">JAMB</SelectItem>
                      <SelectItem value="WAEC">WAEC</SelectItem>
                      <SelectItem value="NECO">NECO</SelectItem>
                      <SelectItem value="COMMON_ENTRANCE">Common Entrance</SelectItem>
                      <SelectItem value="POST_UTME">Post-UTME</SelectItem>
                      <SelectItem value="GENERAL">General Studies</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isPublic"
                    checked={newGroup.is_public}
                    onChange={(e) => setNewGroup({ ...newGroup, is_public: e.target.checked })}
                  />
                  <Label htmlFor="isPublic">Make group public (others can discover and join)</Label>
                </div>
                <Button onClick={createStudyGroup} className="w-full">
                  Create Group
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="my-groups" className="space-y-4">
        <TabsList>
          <TabsTrigger value="my-groups">My Groups ({myGroups.length})</TabsTrigger>
          <TabsTrigger value="discover">Discover Groups</TabsTrigger>
          <TabsTrigger value="buddy-matching">Study Buddies</TabsTrigger>
        </TabsList>

        <TabsContent value="my-groups" className="space-y-4">
          {myGroups.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No study groups yet</h3>
                <p className="text-gray-600 mb-4">Create or join a study group to start collaborating with others</p>
                <Button onClick={() => setShowCreateDialog(true)}>Create Your First Group</Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myGroups.map((group) => (
                <Card key={group.id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{group.name}</CardTitle>
                        <CardDescription className="mt-1">{group.description}</CardDescription>
                      </div>
                      <Badge variant="outline">{group.exam_focus}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Members</span>
                        <span className="font-medium">
                          {group.member_count}/{group.max_members}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Group Code</span>
                        <code className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">{group.group_code}</code>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => (window.location.href = `/study-groups/${group.id}`)}
                        >
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Open
                        </Button>
                        <Button size="sm" variant="outline">
                          <Calendar className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="discover" className="space-y-4">
          <div className="flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search groups by name or exam type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPublicGroups.map((group) => (
              <Card key={group.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{group.name}</CardTitle>
                      <CardDescription className="mt-1">{group.description}</CardDescription>
                    </div>
                    <Badge variant="outline">{group.exam_focus}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Created by</span>
                      <span className="font-medium">{group.creator_name}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Members</span>
                      <span className="font-medium">
                        {group.member_count}/{group.max_members}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => joinStudyGroup(group.id)}
                      disabled={group.member_count >= group.max_members}
                    >
                      {group.member_count >= group.max_members ? "Group Full" : "Join Group"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="buddy-matching" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Find Study Buddies</CardTitle>
              <CardDescription>Connect with individual students for one-on-one study sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Study Buddy Matching</h3>
                <p className="text-gray-600 mb-4">
                  Get matched with students who have similar study goals and schedules
                </p>
                <Button>Find Study Buddies</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
