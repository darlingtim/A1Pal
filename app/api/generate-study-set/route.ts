import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

interface FlashcardData {
  question: string
  answer: string
  difficulty: number
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { title, description, content } = await request.json()

    if (!title || !content) {
      return NextResponse.json(
        {
          error: "Title and content are required",
        },
        { status: 400 },
      )
    }

    // Generate flashcards using GitHub Models
    const response = await fetch("https://models.inference.ai.azure.com/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an expert educational content creator. Generate comprehensive flashcards from the provided content. 

Create 8-15 flashcards that:
1. Cover key concepts, definitions, and important facts
2. Use clear, concise questions
3. Provide detailed but focused answers
4. Vary in difficulty (1=easy, 2=medium, 3=hard)
5. Include different question types (definitions, explanations, applications)

Return ONLY a valid JSON array of objects with this exact structure:
[
  {
    "question": "What is...",
    "answer": "...",
    "difficulty": 1
  }
]

Do not include any other text or formatting.`,
          },
          {
            role: "user",
            content: `Create flashcards from this content:\n\n${content}`,
          },
        ],
        max_tokens: 3000,
        temperature: 0.7,
      }),
    })

    if (!response.ok) {
      console.error("GitHub Models API error:", await response.text())
      return NextResponse.json(
        {
          error: "Failed to generate flashcards",
        },
        { status: 500 },
      )
    }

    const result = await response.json()
    const flashcardsText = result.choices[0]?.message?.content || ""

    let flashcards: FlashcardData[]
    try {
      flashcards = JSON.parse(flashcardsText)
    } catch (parseError) {
      console.error("Failed to parse flashcards JSON:", parseError)
      return NextResponse.json(
        {
          error: "Failed to generate valid flashcards",
        },
        { status: 500 },
      )
    }

    // Create study set in database
    const { data: studySet, error: studySetError } = await supabase
      .from("study_sets")
      .insert({
        user_id: user.id,
        title,
        description: description || null,
        source_content: content,
      })
      .select()
      .single()

    if (studySetError) {
      console.error("Error creating study set:", studySetError)
      return NextResponse.json(
        {
          error: "Failed to create study set",
        },
        { status: 500 },
      )
    }

    // Insert flashcards
    const flashcardInserts = flashcards.map((card) => ({
      study_set_id: studySet.id,
      question: card.question,
      answer: card.answer,
      difficulty: card.difficulty || 1,
    }))

    const { error: flashcardsError } = await supabase.from("flashcards").insert(flashcardInserts)

    if (flashcardsError) {
      console.error("Error creating flashcards:", flashcardsError)
      return NextResponse.json(
        {
          error: "Failed to create flashcards",
        },
        { status: 500 },
      )
    }

    return NextResponse.json({
      studySetId: studySet.id,
      flashcardsCount: flashcards.length,
    })
  } catch (error) {
    console.error("Error generating study set:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
