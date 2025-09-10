import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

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

    const { content, summaryType = "comprehensive" } = await request.json()

    if (!content) {
      return NextResponse.json({ error: "Content is required" }, { status: 400 })
    }

    // Generate summary using GitHub Models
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
            content: `You are an expert educational content summarizer. Create ${summaryType} summaries that help students understand and retain key information.

Based on the summary type requested:

COMPREHENSIVE: Create a detailed summary with:
- Main concepts and key points (bullet points)
- Important definitions and terminology
- Key relationships and connections
- Critical facts and figures
- Study tips and memory aids

CONCISE: Create a brief summary with:
- 3-5 main points only
- Essential concepts in simple language
- Key takeaways for quick review

CONCEPT_MAP: Create a structured outline with:
- Hierarchical organization of topics
- Main themes and subtopics
- Relationships between concepts
- Visual structure using indentation

Return a well-formatted summary that's easy to read and study from.`,
          },
          {
            role: "user",
            content: `Create a ${summaryType} summary from this content:\n\n${content}`,
          },
        ],
        max_tokens: 2000,
        temperature: 0.3,
      }),
    })

    if (!response.ok) {
      console.error("GitHub Models API error:", await response.text())
      return NextResponse.json({ error: "Failed to generate summary" }, { status: 500 })
    }

    const result = await response.json()
    const summary = result.choices[0]?.message?.content || ""

    return NextResponse.json({ summary, summaryType })
  } catch (error) {
    console.error("Error generating summary:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
