"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, Check, X, Clock, AlertCircle, CheckCircle } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface Notification {
  id: string
  title: string
  message: string
  action_url?: string
  action_label?: string
  metadata?: any
  is_read: boolean
  is_dismissed: boolean
  expires_at?: string
  created_at: string
  notification_types: {
    name: string
    display_name: string
  }
}

interface ConsentRequest {
  id: string
  church_id: string
  request_type: string
  status: string
  message?: string
  expires_at: string
  created_at: string
  churches: {
    name: string
    pastor_name: string
  }
}

interface NotificationCenterProps {
  userId: string
}

export default function NotificationCenter({ userId }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [consentRequests, setConsentRequests] = useState<ConsentRequest[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const supabase = createClient()

  useEffect(() => {
    fetchNotifications()
    fetchConsentRequests()
  }, [])

  const fetchNotifications = async () => {
    const { data } = await supabase
      .from("notifications")
      .select(`
        *,
        notification_types (
          name,
          display_name
        )
      `)
      .eq("user_id", userId)
      .eq("is_dismissed", false)
      .order("created_at", { ascending: false })
      .limit(50)

    if (data) {
      setNotifications(data)
      setUnreadCount(data.filter((n) => !n.is_read).length)
    }
    setLoading(false)
  }

  const fetchConsentRequests = async () => {
    const { data } = await supabase
      .from("consent_requests")
      .select(`
        *,
        churches (
          name,
          pastor_name
        )
      `)
      .eq("user_id", userId)
      .eq("status", "pending")
      .order("created_at", { ascending: false })

    if (data) setConsentRequests(data)
  }

  const markAsRead = async (notificationId: string) => {
    await supabase
      .from("notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("id", notificationId)

    fetchNotifications()
  }

  const dismissNotification = async (notificationId: string) => {
    await supabase
      .from("notifications")
      .update({ is_dismissed: true, dismissed_at: new Date().toISOString() })
      .eq("id", notificationId)

    fetchNotifications()
  }

  const respondToConsentRequest = async (requestId: string, approved: boolean) => {
    const status = approved ? "approved" : "denied"

    await supabase
      .from("consent_requests")
      .update({
        status,
        responded_at: new Date().toISOString(),
      })
      .eq("id", requestId)

    // If approved, update church member analytics consent
    if (approved) {
      const request = consentRequests.find((r) => r.id === requestId)
      if (request) {
        await supabase
          .from("church_members")
          .update({
            analytics_consent: true,
            consent_date: new Date().toISOString(),
          })
          .eq("user_id", userId)
          .eq("church_id", request.church_id)
      }
    }

    fetchConsentRequests()
  }

  const markAllAsRead = async () => {
    await supabase
      .from("notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("is_read", false)

    fetchNotifications()
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "church_analytics_request":
        return <AlertCircle className="h-4 w-4 text-blue-500" />
      case "achievement_unlocked":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "study_reminder":
        return <Clock className="h-4 w-4 text-orange-500" />
      default:
        return <Bell className="h-4 w-4 text-gray-500" />
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours}h ago`
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays}d ago`
    return date.toLocaleDateString()
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
            {unreadCount > 0 && (
              <Badge variant="destructive" className="text-xs">
                {unreadCount}
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              Mark all read
            </Button>
          )}
        </CardTitle>
        <CardDescription>Stay updated with your study progress and church activities</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="notifications" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="notifications">
              Notifications
              {unreadCount > 0 && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="consent">
              Consent Requests
              {consentRequests.length > 0 && (
                <Badge variant="destructive" className="ml-2 text-xs">
                  {consentRequests.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="notifications">
            <ScrollArea className="h-[400px]">
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Loading notifications...</div>
              ) : notifications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No notifications yet</div>
              ) : (
                <div className="space-y-3">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 border rounded-lg transition-colors ${
                        notification.is_read ? "bg-muted/30" : "bg-background border-blue-200"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1">
                          {getNotificationIcon(notification.notification_types.name)}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-sm">{notification.title}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-xs">
                                {notification.notification_types.display_name}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {formatTimeAgo(notification.created_at)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          {!notification.is_read && (
                            <Button variant="ghost" size="sm" onClick={() => markAsRead(notification.id)}>
                              <Check className="h-4 w-4" />
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => dismissNotification(notification.id)}>
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      {notification.action_url && notification.action_label && (
                        <div className="mt-3">
                          <Button variant="outline" size="sm" asChild>
                            <a href={notification.action_url}>{notification.action_label}</a>
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="consent">
            <ScrollArea className="h-[400px]">
              {consentRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No pending consent requests</div>
              ) : (
                <div className="space-y-4">
                  {consentRequests.map((request) => (
                    <Card key={request.id} className="border-orange-200">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <AlertCircle className="h-5 w-5 text-orange-500" />
                          Analytics Sharing Request
                        </CardTitle>
                        <CardDescription>
                          {request.churches.name} • Pastor {request.churches.pastor_name}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="p-3 bg-muted rounded-lg">
                          <p className="text-sm">
                            {request.message ||
                              "Your church would like permission to view your Bible study analytics to better support your spiritual growth and provide personalized guidance."}
                          </p>
                        </div>

                        <div className="text-xs text-muted-foreground">
                          <p>This will allow your church admin to see:</p>
                          <ul className="list-disc list-inside mt-1 space-y-1">
                            <li>Chapters you've completed</li>
                            <li>Total study time</li>
                            <li>Study streaks and consistency</li>
                            <li>Favorite Bible books</li>
                          </ul>
                          <p className="mt-2">Expires: {new Date(request.expires_at).toLocaleDateString()}</p>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            onClick={() => respondToConsentRequest(request.id, true)}
                            className="flex-1"
                            size="sm"
                          >
                            <Check className="h-4 w-4 mr-2" />
                            Approve
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => respondToConsentRequest(request.id, false)}
                            className="flex-1"
                            size="sm"
                          >
                            <X className="h-4 w-4 mr-2" />
                            Decline
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
