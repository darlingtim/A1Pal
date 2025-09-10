import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Verify ownership and delete study set (cascades to flashcards)
    const { error: deleteError } = await supabase.from("study_sets").delete().eq("id", params.id).eq("user_id", user.id)

    if (deleteError) {
      console.error("Error deleting study set:", deleteError)
      return NextResponse.json({ error: "Failed to delete study set" }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting study set:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
