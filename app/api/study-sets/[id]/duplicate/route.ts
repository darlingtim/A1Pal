import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Fetch original study set with flashcards
    const { data: originalSet, error: fetchError } = await supabase
      .from("study_sets")
      .select(`
        title,
        description,
        source_content,
        flashcards (
          question,
          answer,
          difficulty
        )
      `)
      .eq("id", params.id)
      .eq("user_id", user.id)
      .single()

    if (fetchError || !originalSet) {
      return NextResponse.json({ error: "Study set not found" }, { status: 404 })
    }

    // Create duplicate study set
    const { data: newSet, error: createError } = await supabase
      .from("study_sets")
      .insert({
        user_id: user.id,
        title: `${originalSet.title} (Copy)`,
        description: originalSet.description,
        source_content: originalSet.source_content,
      })
      .select()
      .single()

    if (createError) {
      console.error("Error creating duplicate study set:", createError)
      return NextResponse.json({ error: "Failed to duplicate study set" }, { status: 500 })
    }

    // Duplicate flashcards
    if (originalSet.flashcards && originalSet.flashcards.length > 0) {
      const flashcardInserts = originalSet.flashcards.map((card) => ({
        study_set_id: newSet.id,
        question: card.question,
        answer: card.answer,
        difficulty: card.difficulty,
      }))

      const { error: flashcardsError } = await supabase.from("flashcards").insert(flashcardInserts)

      if (flashcardsError) {
        console.error("Error duplicating flashcards:", flashcardsError)
        // Clean up the study set if flashcards failed
        await supabase.from("study_sets").delete().eq("id", newSet.id)
        return NextResponse.json({ error: "Failed to duplicate flashcards" }, { status: 500 })
      }
    }

    return NextResponse.json({ studySetId: newSet.id })
  } catch (error) {
    console.error("Error duplicating study set:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
