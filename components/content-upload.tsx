"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Upload, FileText, X, AlertCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"

interface ContentUploadProps {
  type: "text" | "image"
  title: string
  description: string
  onProcessingChange: (processing: boolean) => void
}

export function ContentUpload({ type, title, description, onProcessingChange }: ContentUploadProps) {
  const [textContent, setTextContent] = useState("")
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const validFiles = files.filter((file) => {
      if (type === "image") {
        return file.type.startsWith("image/")
      }
      return file.type === "text/plain" || file.name.endsWith(".txt")
    })

    if (validFiles.length !== files.length) {
      setError(`Some files were skipped. Only ${type === "image" ? "image" : "text"} files are allowed.`)
    } else {
      setError(null)
    }

    setSelectedFiles((prev) => [...prev, ...validFiles])
  }

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError("Please enter a title for your study set")
      return
    }

    if (type === "text" && !textContent.trim()) {
      setError("Please enter some text content")
      return
    }

    if (type === "image" && selectedFiles.length === 0) {
      setError("Please select at least one image")
      return
    }

    setError(null)
    onProcessingChange(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      let content = ""

      if (type === "text") {
        content = textContent
      } else {
        // Process images with OCR
        const formData = new FormData()
        selectedFiles.forEach((file) => formData.append("images", file))

        const ocrResponse = await fetch("/api/process-images", {
          method: "POST",
          body: formData,
        })

        if (!ocrResponse.ok) {
          throw new Error("Failed to process images")
        }

        const { extractedText } = await ocrResponse.json()
        content = extractedText
      }

      // Generate study set with AI
      const response = await fetch("/api/generate-study-set", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          content,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to generate study set")
      }

      const { studySetId } = await response.json()
      router.push(`/study-set/${studySetId}`)
    } catch (error) {
      console.error("Error creating study set:", error)
      setError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      onProcessingChange(false)
    }
  }

  return (
    <div className="space-y-4">
      {type === "text" ? (
        <div className="grid gap-2">
          <Label htmlFor="content">Paste your text content</Label>
          <Textarea
            id="content"
            placeholder="Paste your lecture notes, textbook content, or any text you want to study..."
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            rows={8}
            className="resize-none"
          />
          <p className="text-sm text-gray-500">
            Tip: The more detailed your content, the better the generated flashcards will be
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-2">
            <Label>Upload Images</Label>
            <Card className="border-2 border-dashed border-gray-300 hover:border-indigo-400 transition-colors">
              <CardContent className="p-6">
                <div className="text-center">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-sm text-gray-600 mb-2">Click to upload images or drag and drop</p>
                  <p className="text-xs text-gray-500">Supports JPG, PNG, GIF, WebP</p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-4 bg-transparent"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Select Images
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Selected Files */}
          {selectedFiles.length > 0 && (
            <div className="space-y-2">
              <Label>Selected Images ({selectedFiles.length})</Label>
              <div className="grid gap-2">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-700">{file.name}</span>
                      <span className="text-xs text-gray-500">({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
                    </div>
                    <Button type="button" variant="ghost" size="sm" onClick={() => removeFile(index)}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
          <AlertCircle className="h-4 w-4 text-red-500" />
          <span className="text-sm text-red-700">{error}</span>
        </div>
      )}

      <Button
        onClick={handleSubmit}
        className="w-full"
        disabled={
          !title.trim() || (type === "text" && !textContent.trim()) || (type === "image" && selectedFiles.length === 0)
        }
      >
        Generate Study Set with AI
      </Button>
    </div>
  )
}
