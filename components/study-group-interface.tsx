"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { MessageCircle, Users, BookOpen, Trophy, Send, Pin, Calendar, Settings } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"

interface StudyGroupInterfaceProps {
  groupId: string
}

interface GroupMember {
  id: string
  role: string
  contribution_score: number
  profiles: {
    full_name: string
    avatar_url?: string
  }
}

interface Discussion {
  id: string
  title: string
  description: string
  is_pinned: boolean
  created_by: string
  created_at: string
  message_count: number
  profiles: {
    full_name: string
  }
}

interface Message {
  id: string
  content: string
  created_at: string
  profiles: {
    full_name: string
    avatar_url?: string
  }
}

export function StudyGroupInterface({ groupId }: StudyGroupInterfaceProps) {
  const [group, setGroup] = useState<any>(null)
  const [members, setMembers] = useState<GroupMember[]>([])
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [selectedDiscussion, setSelectedDiscussion] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [newDiscussion, setNewDiscussion] = useState({ title: "", description: "" })
  const [loading, setLoading] = useState(true)

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    fetchGroupData()
  }, [groupId])

  useEffect(() => {
    if (selectedDiscussion) {
      fetchMessages(selectedDiscussion)
    }
  }, [selectedDiscussion])

  const fetchGroupData = async () => {
    try {
      // Fetch group details
      const { data: groupData } = await supabase
        .from("study_groups")
        .select(`
          *,
          subjects(name),
          profiles!creator_id(full_name)
        `)
        .eq("id", groupId)
        .single()

      // Fetch group members
      const { data: membersData } = await supabase
        .from("study_group_members")
        .select(`
          *,
          profiles(full_name, avatar_url)
        `)
        .eq("group_id", groupId)
        .eq("is_active", true)
        .order("role", { ascending: true })

      // Fetch discussions
      const { data: discussionsData } = await supabase
        .from("group_discussions")
        .select(`
          *,
          profiles!created_by(full_name)
        `)
        .eq("group_id", groupId)
        .order("is_pinned", { ascending: false })
        .order("updated_at", { ascending: false })

      // Get message counts for discussions
      if (discussionsData) {
        const discussionIds = discussionsData.map((d) => d.id)
        const { data: messageCounts } = await supabase
          .from("discussion_messages")
          .select("discussion_id")
          .in("discussion_id", discussionIds)

        const messageCountMap =
          messageCounts?.reduce(
            (acc, msg) => {
              acc[msg.discussion_id] = (acc[msg.discussion_id] || 0) + 1
              return acc
            },
            {} as Record<string, number>,
          ) || {}

        const discussionsWithCounts = discussionsData.map((discussion) => ({
          ...discussion,
          message_count: messageCountMap[discussion.id] || 0,
        }))

        setDiscussions(discussionsWithCounts)
      }

      setGroup(groupData)
      setMembers(membersData || [])
    } catch (error) {
      console.error("Error fetching group data:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMessages = async (discussionId: string) => {
    try {
      const { data: messagesData } = await supabase
        .from("discussion_messages")
        .select(`
          *,
          profiles(full_name, avatar_url)
        `)
        .eq("discussion_id", discussionId)
        .order("created_at", { ascending: true })

      setMessages(messagesData || [])
    } catch (error) {
      console.error("Error fetching messages:", error)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedDiscussion) return

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { error } = await supabase.from("discussion_messages").insert({
        discussion_id: selectedDiscussion,
        user_id: user.id,
        content: newMessage.trim(),
      })

      if (error) throw error

      setNewMessage("")
      fetchMessages(selectedDiscussion)
    } catch (error) {
      console.error("Error sending message:", error)
    }
  }

  const createDiscussion = async () => {
    if (!newDiscussion.title.trim()) return

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) return

      const { error } = await supabase.from("group_discussions").insert({
        group_id: groupId,
        title: newDiscussion.title.trim(),
        description: newDiscussion.description.trim(),
        created_by: user.id,
      })

      if (error) throw error

      setNewDiscussion({ title: "", description: "" })
      fetchGroupData()
    } catch (error) {
      console.error("Error creating discussion:", error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p>Loading study group...</p>
        </div>
      </div>
    )
  }

  if (!group) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Group not found</h2>
        <p className="text-gray-600">
          The study group you're looking for doesn't exist or you don't have access to it.
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{group.name}</h1>
              <div className="flex items-center gap-4 mt-1">
                <Badge variant="outline">{group.exam_focus}</Badge>
                <span className="text-sm text-gray-600">{members.length} members</span>
                <span className="text-sm text-gray-600">Code: {group.group_code}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Calendar className="h-4 w-4 mr-2" />
                Schedule
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="discussions" className="space-y-4">
              <TabsList>
                <TabsTrigger value="discussions">Discussions</TabsTrigger>
                <TabsTrigger value="shared-sets">Study Sets</TabsTrigger>
                <TabsTrigger value="challenges">Challenges</TabsTrigger>
              </TabsList>

              <TabsContent value="discussions" className="space-y-4">
                {selectedDiscussion ? (
                  // Chat Interface
                  <Card className="h-[600px] flex flex-col">
                    <CardHeader className="border-b">
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg">
                            {discussions.find((d) => d.id === selectedDiscussion)?.title}
                          </CardTitle>
                          <CardDescription>
                            {discussions.find((d) => d.id === selectedDiscussion)?.description}
                          </CardDescription>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setSelectedDiscussion(null)}>
                          Back to Discussions
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col p-0">
                      <ScrollArea className="flex-1 p-4">
                        <div className="space-y-4">
                          {messages.map((message) => (
                            <div key={message.id} className="flex gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={message.profiles.avatar_url || "/placeholder.svg"} />
                                <AvatarFallback>
                                  {message.profiles.full_name
                                    .split(" ")
                                    .map((n) => n[0])
                                    .join("")}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-sm">{message.profiles.full_name}</span>
                                  <span className="text-xs text-gray-500">
                                    {new Date(message.created_at).toLocaleTimeString()}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-700">{message.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                      <div className="border-t p-4">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Type your message..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                          />
                          <Button onClick={sendMessage} disabled={!newMessage.trim()}>
                            <Send className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  // Discussions List
                  <div className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Start New Discussion</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <Input
                          placeholder="Discussion title..."
                          value={newDiscussion.title}
                          onChange={(e) => setNewDiscussion({ ...newDiscussion, title: e.target.value })}
                        />
                        <Textarea
                          placeholder="What would you like to discuss?"
                          value={newDiscussion.description}
                          onChange={(e) => setNewDiscussion({ ...newDiscussion, description: e.target.value })}
                        />
                        <Button onClick={createDiscussion} disabled={!newDiscussion.title.trim()}>
                          Create Discussion
                        </Button>
                      </CardContent>
                    </Card>

                    <div className="space-y-3">
                      {discussions.map((discussion) => (
                        <Card
                          key={discussion.id}
                          className="cursor-pointer hover:shadow-md transition-shadow"
                          onClick={() => setSelectedDiscussion(discussion.id)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  {discussion.is_pinned && <Pin className="h-4 w-4 text-orange-500" />}
                                  <h3 className="font-medium">{discussion.title}</h3>
                                </div>
                                <p className="text-sm text-gray-600 mb-2">{discussion.description}</p>
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                  <span>By {discussion.profiles.full_name}</span>
                                  <span>{discussion.message_count} messages</span>
                                  <span>{new Date(discussion.created_at).toLocaleDateString()}</span>
                                </div>
                              </div>
                              <Button variant="ghost" size="sm">
                                <MessageCircle className="h-4 w-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="shared-sets">
                <Card>
                  <CardContent className="text-center py-12">
                    <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Shared Study Sets</h3>
                    <p className="text-gray-600">Group members can share their study sets here</p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="challenges">
                <Card>
                  <CardContent className="text-center py-12">
                    <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Group Challenges</h3>
                    <p className="text-gray-600">Compete with group members in study challenges</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Members ({members.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {members.map((member) => (
                    <div key={member.id} className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage src={member.profiles.avatar_url || "/placeholder.svg"} />
                        <AvatarFallback>
                          {member.profiles.full_name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{member.profiles.full_name}</p>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {member.role}
                          </Badge>
                          <span className="text-xs text-gray-500">{member.contribution_score} pts</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Group Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Created by:</span>
                  <span>{group.profiles?.full_name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Focus:</span>
                  <span>{group.exam_focus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Privacy:</span>
                  <span>{group.is_public ? "Public" : "Private"}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
