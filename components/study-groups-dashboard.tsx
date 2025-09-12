"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Users, Plus, Search, Calendar, MessageCircle, UserPlus, Clock, Target, Crown } from "lucide-react"

interface StudyGroup {
  id: string
  name: string
  description: string
  group_type: string
  subject_focus: string
  exam_target: string
  current_members: number
  max_members: number
  group_code: string
  created_by: string
  created_at: string
  member_role?: string
}

interface GroupSession {
  id: string
  session_name: string
  description: string
  session_type: string
  scheduled_start: string
  scheduled_end: string
  current_participants: number
  max_participants: number
  created_by: string
}

interface GroupDiscussion {
  id: string
  title: string
  description: string
  discussion_type: string
  created_by: string
  reply_count: number
  last_activity: string
  is_pinned: boolean
}

interface StudyBuddy {
  id: string
  name: string
  subject_focus: string
  study_goals: string
  compatibility_score: number
  avatar?: string
}

interface StudyGroupsDashboardProps {
  userGroups: StudyGroup[]
  availableGroups: StudyGroup[]
  groupSessions: GroupSession[]
  discussions: GroupDiscussion[]
  studyBuddies: StudyBuddy[]
  onCreateGroup: (groupData: any) => void
  onJoinGroup: (groupId: string) => void
  onLeaveGroup: (groupId: string) => void
  onCreateSession: (sessionData: any) => void
  onJoinSession: (sessionId: string) => void
  onCreateDiscussion: (discussionData: any) => void
  onSendBuddyRequest: (buddyId: string, message: string) => void
}

export function StudyGroupsDashboard({
  userGroups,
  availableGroups,
  groupSessions,
  discussions,
  studyBuddies,
  onCreateGroup,
  onJoinGroup,
  onLeaveGroup,
  onCreateSession,
  onJoinSession,
  onCreateDiscussion,
  onSendBuddyRequest,
}: StudyGroupsDashboardProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedSubject, setSelectedSubject] = useState<string>("")
  const [showCreateGroup, setShowCreateGroup] = useState(false)
  const [showCreateSession, setShowCreateSession] = useState(false)
  const [showCreateDiscussion, setShowCreateDiscussion] = useState(false)

  const [newGroup, setNewGroup] = useState({
    name: "",
    description: "",
    group_type: "public",
    subject_focus: "",
    exam_target: "",
    max_members: 50,
  })

  const [newSession, setNewSession] = useState({
    session_name: "",
    description: "",
    session_type: "flashcards",
    scheduled_start: "",
    scheduled_end: "",
    max_participants: 20,
    group_id: "",
  })

  const [newDiscussion, setNewDiscussion] = useState({
    title: "",
    description: "",
    discussion_type: "general",
    group_id: "",
  })

  const filteredGroups = availableGroups.filter((group) => {
    const matchesSearch =
      group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      group.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSubject = !selectedSubject || group.subject_focus === selectedSubject
    return matchesSearch && matchesSubject
  })

  const getGroupTypeColor = (type: string) => {
    switch (type) {
      case "public":
        return "bg-green-100 text-green-800"
      case "private":
        return "bg-blue-100 text-blue-800"
      case "invite_only":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getSessionTypeIcon = (type: string) => {
    switch (type) {
      case "flashcards":
        return "📚"
      case "quiz":
        return "🧠"
      case "discussion":
        return "💬"
      case "peer_review":
        return "👥"
      default:
        return "📖"
    }
  }

  const getDiscussionTypeColor = (type: string) => {
    switch (type) {
      case "question":
        return "bg-blue-100 text-blue-800"
      case "study_help":
        return "bg-green-100 text-green-800"
      case "announcement":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleCreateGroup = () => {
    onCreateGroup(newGroup)
    setNewGroup({
      name: "",
      description: "",
      group_type: "public",
      subject_focus: "",
      exam_target: "",
      max_members: 50,
    })
    setShowCreateGroup(false)
  }

  const handleCreateSession = () => {
    onCreateSession(newSession)
    setNewSession({
      session_name: "",
      description: "",
      session_type: "flashcards",
      scheduled_start: "",
      scheduled_end: "",
      max_participants: 20,
      group_id: "",
    })
    setShowCreateSession(false)
  }

  const handleCreateDiscussion = () => {
    onCreateDiscussion(newDiscussion)
    setNewDiscussion({
      title: "",
      description: "",
      discussion_type: "general",
      group_id: "",
    })
    setShowCreateDiscussion(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Study Groups</h1>
          <p className="text-muted-foreground">Collaborate with peers and enhance your learning experience</p>
        </div>
        <Dialog open={showCreateGroup} onOpenChange={setShowCreateGroup}>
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
                <label className="text-sm font-medium">Group Name</label>
                <Input
                  value={newGroup.name}
                  onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })}
                  placeholder="e.g., JAMB Mathematics 2024"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea
                  value={newGroup.description}
                  onChange={(e) => setNewGroup({ ...newGroup, description: e.target.value })}
                  placeholder="Describe your group's focus and goals"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Group Type</label>
                  <Select
                    value={newGroup.group_type}
                    onValueChange={(value) => setNewGroup({ ...newGroup, group_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                      <SelectItem value="invite_only">Invite Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Max Members</label>
                  <Input
                    type="number"
                    value={newGroup.max_members}
                    onChange={(e) => setNewGroup({ ...newGroup, max_members: Number.parseInt(e.target.value) })}
                    min="5"
                    max="100"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Subject Focus</label>
                  <Select
                    value={newGroup.subject_focus}
                    onValueChange={(value) => setNewGroup({ ...newGroup, subject_focus: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Mathematics">Mathematics</SelectItem>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Physics">Physics</SelectItem>
                      <SelectItem value="Chemistry">Chemistry</SelectItem>
                      <SelectItem value="Biology">Biology</SelectItem>
                      <SelectItem value="Economics">Economics</SelectItem>
                      <SelectItem value="Government">Government</SelectItem>
                      <SelectItem value="Literature">Literature</SelectItem>
                      <SelectItem value="Geography">Geography</SelectItem>
                      <SelectItem value="History">History</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Exam Target</label>
                  <Select
                    value={newGroup.exam_target}
                    onValueChange={(value) => setNewGroup({ ...newGroup, exam_target: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select exam" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="JAMB">JAMB</SelectItem>
                      <SelectItem value="WAEC">WAEC</SelectItem>
                      <SelectItem value="NECO">NECO</SelectItem>
                      <SelectItem value="Common Entrance">Common Entrance</SelectItem>
                      <SelectItem value="Post-UTME">Post-UTME</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button onClick={handleCreateGroup} className="w-full">
                Create Group
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="my-groups" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="my-groups">My Groups</TabsTrigger>
          <TabsTrigger value="discover">Discover</TabsTrigger>
          <TabsTrigger value="sessions">Study Sessions</TabsTrigger>
          <TabsTrigger value="discussions">Discussions</TabsTrigger>
          <TabsTrigger value="study-buddies">Study Buddies</TabsTrigger>
        </TabsList>

        <TabsContent value="my-groups" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {userGroups.map((group) => (
              <Card key={group.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{group.name}</CardTitle>
                      <div className="flex items-center gap-2">
                        <Badge className={getGroupTypeColor(group.group_type)}>{group.group_type}</Badge>
                        {group.member_role === "admin" && <Crown className="h-4 w-4 text-yellow-600" />}
                      </div>
                    </div>
                  </div>
                  <CardDescription className="line-clamp-2">{group.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Subject:</span>
                      <Badge variant="outline">{group.subject_focus}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Exam:</span>
                      <Badge variant="outline">{group.exam_target}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Members:</span>
                      <span>
                        {group.current_members}/{group.max_members}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Code:</span>
                      <code className="bg-gray-100 px-2 py-1 rounded text-xs">{group.group_code}</code>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" className="flex-1">
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Open
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => onLeaveGroup(group.id)}>
                        Leave
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {userGroups.length === 0 && (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>You haven't joined any study groups yet.</p>
                <p className="text-sm">Discover groups or create your own to get started!</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="discover" className="space-y-4">
          <div className="flex gap-4 items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search groups..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by subject" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                <SelectItem value="Mathematics">Mathematics</SelectItem>
                <SelectItem value="English">English</SelectItem>
                <SelectItem value="Physics">Physics</SelectItem>
                <SelectItem value="Chemistry">Chemistry</SelectItem>
                <SelectItem value="Biology">Biology</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGroups.map((group) => (
              <Card key={group.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{group.name}</CardTitle>
                      <Badge className={getGroupTypeColor(group.group_type)}>{group.group_type}</Badge>
                    </div>
                  </div>
                  <CardDescription className="line-clamp-2">{group.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Subject:</span>
                      <Badge variant="outline">{group.subject_focus}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Exam:</span>
                      <Badge variant="outline">{group.exam_target}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Members:</span>
                      <span>
                        {group.current_members}/{group.max_members}
                      </span>
                    </div>
                    <Button onClick={() => onJoinGroup(group.id)} className="w-full" size="sm">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Join Group
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Upcoming Study Sessions</h2>
            <Dialog open={showCreateSession} onOpenChange={setShowCreateSession}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Schedule Session
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Schedule Study Session</DialogTitle>
                  <DialogDescription>Create a collaborative study session for your group</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Session Name</label>
                    <Input
                      value={newSession.session_name}
                      onChange={(e) => setNewSession({ ...newSession, session_name: e.target.value })}
                      placeholder="e.g., Mathematics Quiz Battle"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={newSession.description}
                      onChange={(e) => setNewSession({ ...newSession, description: e.target.value })}
                      placeholder="Describe what you'll study together"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Session Type</label>
                      <Select
                        value={newSession.session_type}
                        onValueChange={(value) => setNewSession({ ...newSession, session_type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="flashcards">Flashcards Review</SelectItem>
                          <SelectItem value="quiz">Quiz Competition</SelectItem>
                          <SelectItem value="discussion">Group Discussion</SelectItem>
                          <SelectItem value="peer_review">Peer Review</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Max Participants</label>
                      <Input
                        type="number"
                        value={newSession.max_participants}
                        onChange={(e) =>
                          setNewSession({ ...newSession, max_participants: Number.parseInt(e.target.value) })
                        }
                        min="2"
                        max="50"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Start Time</label>
                      <Input
                        type="datetime-local"
                        value={newSession.scheduled_start}
                        onChange={(e) => setNewSession({ ...newSession, scheduled_start: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium">End Time</label>
                      <Input
                        type="datetime-local"
                        value={newSession.scheduled_end}
                        onChange={(e) => setNewSession({ ...newSession, scheduled_end: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Group</label>
                    <Select
                      value={newSession.group_id}
                      onValueChange={(value) => setNewSession({ ...newSession, group_id: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select group" />
                      </SelectTrigger>
                      <SelectContent>
                        {userGroups.map((group) => (
                          <SelectItem key={group.id} value={group.id}>
                            {group.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleCreateSession} className="w-full">
                    Schedule Session
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {groupSessions.map((session) => (
              <Card key={session.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{getSessionTypeIcon(session.session_type)}</span>
                        <div>
                          <h3 className="font-semibold">{session.session_name}</h3>
                          <p className="text-sm text-muted-foreground">{session.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(session.scheduled_start).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>
                            {new Date(session.scheduled_start).toLocaleTimeString()} -{" "}
                            {new Date(session.scheduled_end).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>
                            {session.current_participants}/{session.max_participants}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button onClick={() => onJoinSession(session.id)} size="sm">
                      Join Session
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {groupSessions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No upcoming study sessions.</p>
                <p className="text-sm">Schedule a session to study with your group!</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="discussions" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Group Discussions</h2>
            <Dialog open={showCreateDiscussion} onOpenChange={setShowCreateDiscussion}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Start Discussion
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Start New Discussion</DialogTitle>
                  <DialogDescription>Ask questions or share knowledge with your study group</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Title</label>
                    <Input
                      value={newDiscussion.title}
                      onChange={(e) => setNewDiscussion({ ...newDiscussion, title: e.target.value })}
                      placeholder="What would you like to discuss?"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Description</label>
                    <Textarea
                      value={newDiscussion.description}
                      onChange={(e) => setNewDiscussion({ ...newDiscussion, description: e.target.value })}
                      placeholder="Provide more details about your question or topic"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium">Discussion Type</label>
                      <Select
                        value={newDiscussion.discussion_type}
                        onValueChange={(value) => setNewDiscussion({ ...newDiscussion, discussion_type: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General Discussion</SelectItem>
                          <SelectItem value="question">Question</SelectItem>
                          <SelectItem value="study_help">Study Help</SelectItem>
                          <SelectItem value="announcement">Announcement</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Group</label>
                      <Select
                        value={newDiscussion.group_id}
                        onValueChange={(value) => setNewDiscussion({ ...newDiscussion, group_id: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select group" />
                        </SelectTrigger>
                        <SelectContent>
                          {userGroups.map((group) => (
                            <SelectItem key={group.id} value={group.id}>
                              {group.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button onClick={handleCreateDiscussion} className="w-full">
                    Start Discussion
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="space-y-4">
            {discussions.map((discussion) => (
              <Card key={discussion.id} className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{discussion.title}</h3>
                        <Badge className={getDiscussionTypeColor(discussion.discussion_type)}>
                          {discussion.discussion_type.replace("_", " ")}
                        </Badge>
                        {discussion.is_pinned && <Badge variant="outline">Pinned</Badge>}
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2">{discussion.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{discussion.reply_count} replies</span>
                        <span>Last activity: {new Date(discussion.last_activity).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <MessageCircle className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            {discussions.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No discussions yet.</p>
                <p className="text-sm">Start a conversation with your study group!</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="study-buddies" className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold mb-4">Find Study Buddies</h2>
            <p className="text-muted-foreground mb-6">Connect with like-minded learners who share your study goals</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {studyBuddies.map((buddy) => (
              <Card key={buddy.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={buddy.avatar || "/placeholder.svg"} />
                      <AvatarFallback>{buddy.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <div>
                        <h3 className="font-semibold">{buddy.name}</h3>
                        <p className="text-sm text-muted-foreground">{buddy.subject_focus}</p>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">{buddy.study_goals}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Target className="h-3 w-3 text-green-600" />
                          <span className="text-xs text-green-600">{buddy.compatibility_score}% match</span>
                        </div>
                        <Button size="sm" onClick={() => onSendBuddyRequest(buddy.id, "")}>
                          <UserPlus className="h-3 w-3 mr-1" />
                          Connect
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            {studyBuddies.length === 0 && (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                <UserPlus className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No study buddy suggestions available.</p>
                <p className="text-sm">Complete your profile to get personalized matches!</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
