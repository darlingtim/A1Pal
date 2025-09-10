import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch study set with flashcards
    const { data: studySet, error: fetchError } = await supabase
      .from("study_sets")
      .select(`
        id,
        title,
        description,
        created_at,
        flashcards (
          question,
          answer,
          difficulty
        )
      `)
      .eq("id", params.id)
      .eq("user_id", user.id)
      .single()

    if (fetchError || !studySet) {
      return NextResponse.json({ error: "Study set not found" }, { status: 404 })
    }

    // Create export data
    const exportData = {
      title: studySet.title,
      description: studySet.description,
      created_at: studySet.created_at,
      flashcards: studySet.flashcards || [],
      exported_at: new Date().toISOString(),
      exported_by: "A1Pal",
    }

    // Return as JSON file download
    const jsonString = JSON.stringify(exportData, null, 2)
    const buffer = Buffer.from(jsonString, "utf-8")

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="study-set-${studySet.title.replace(/[^a-z0-9]/gi, "_").toLowerCase()}.json"`,
      },
    })
  } catch (error) {
    console.error("Error exporting study set:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
