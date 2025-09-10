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

    const formData = await request.formData()
    const images = formData.getAll("images") as File[]

    if (images.length === 0) {
      return NextResponse.json({ error: "No images provided" }, { status: 400 })
    }

    let extractedText = ""

    // Process each image with GitHub Models Vision API
    for (const image of images) {
      const buffer = await image.arrayBuffer()
      const base64Image = Buffer.from(buffer).toString("base64")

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
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Extract all text content from this image. Focus on educational content like lecture notes, textbook pages, or study materials. Return only the extracted text without any additional commentary.",
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${image.type};base64,${base64Image}`,
                  },
                },
              ],
            },
          ],
          max_tokens: 2000,
        }),
      })

      if (!response.ok) {
        console.error("GitHub Models API error:", await response.text())
        continue // Skip this image and continue with others
      }

      const result = await response.json()
      const imageText = result.choices[0]?.message?.content || ""

      if (imageText.trim()) {
        extractedText += imageText + "\n\n"
      }
    }

    if (!extractedText.trim()) {
      return NextResponse.json(
        {
          error: "No text could be extracted from the images",
        },
        { status: 400 },
      )
    }

    return NextResponse.json({
      extractedText: extractedText.trim(),
      processedImages: images.length,
    })
  } catch (error) {
    console.error("Error processing images:", error)
    return NextResponse.json(
      {
        error: "Failed to process images",
      },
      { status: 500 },
    )
  }
}
