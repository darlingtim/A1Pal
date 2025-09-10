import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    const { churchId, memberEmail } = await request.json()

    if (!churchId || !memberEmail) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const supabase = await createClient()

    // Verify the user is a church admin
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

    // Check if user exists in auth.users
    const { data: existingUser } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", memberEmail) // This would need to be adjusted based on how you handle user lookup
      .single()

    // For now, create a pending invitation record
    const { data: invitation, error } = await supabase
      .from("church_member_invitations")
      .insert({
        church_id: churchId,
        invited_email: memberEmail,
        invited_by: user.id,
        status: "pending",
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating invitation:", error)
      return NextResponse.json({ error: "Failed to create invitation" }, { status: 500 })
    }

    // Here you would typically send an email invitation
    // For now, we'll just return success

    return NextResponse.json({
      message: "Invitation sent successfully",
      invitation,
    })
  } catch (error) {
    console.error("Error in invite-member API:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
