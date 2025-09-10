import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { churchId, userId, requestType, message } = await request.json()

    if (!churchId || !userId || !requestType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = await createClient()

    // Verify the requester is a church admin
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data: church } = await supabase
      .from("churches")
      .select("*")
      .eq("id", churchId)
      .eq("admin_user_id", user.id)
      .single()

    if (!church) {
      return NextResponse.json({ error: "Church not found or unauthorized" }, { status: 404 })
    }

    // Create consent request
    const { data: consentRequest, error } = await supabase
      .from("consent_requests")
      .insert({
        church_id: churchId,
        user_id: userId,
        requested_by: user.id,
        request_type: requestType,
        message,
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating consent request:", error)
      return NextResponse.json({ error: "Failed to create consent request" }, { status: 500 })
    }

    // Send notification to user
    await fetch(`${request.nextUrl.origin}/api/notifications/send`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        type: "church_analytics_request",
        title: "Church Analytics Request",
        message: `${church.name} has requested permission to view your Bible study analytics.`,
        actionUrl: "/notifications",
        actionLabel: "Review Request",
        metadata: {
          church_id: churchId,
          consent_request_id: consentRequest.id,
        },
      }),
    })

    return NextResponse.json({ consentRequest })
  } catch (error) {
    console.error("Error in consent request API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
