import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { userId, type, title, message, actionUrl, actionLabel, metadata } = await request.json()

    if (!userId || !type || !title || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = await createClient()

    // Get notification type
    const { data: notificationType } = await supabase.from("notification_types").select("id").eq("name", type).single()

    if (!notificationType) {
      return NextResponse.json({ error: "Invalid notification type" }, { status: 400 })
    }

    // Create notification
    const { data: notification, error } = await supabase
      .from("notifications")
      .insert({
        user_id: userId,
        type_id: notificationType.id,
        title,
        message,
        action_url: actionUrl,
        action_label: actionLabel,
        metadata,
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating notification:", error)
      return NextResponse.json({ error: "Failed to create notification" }, { status: 500 })
    }

    return NextResponse.json({ notification })
  } catch (error) {
    console.error("Error in send notification API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
