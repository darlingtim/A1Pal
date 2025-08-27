"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, ImageIcon, Upload, Loader2 } from "lucide-react"
import { ContentUpload } from "@/components/content-upload"

export function CreateStudySetCard() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5 text-indigo-600" />
          Create New Study Set
        </CardTitle>
        <CardDescription>Upload content or paste text to generate flashcards and quizzes</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Study Set Info */}
        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Study Set Title</Label>
            <Input
              id="title"
              placeholder="e.g., Biology Chapter 5: Cell Structure"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Brief description of what this study set covers..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
          </div>
        </div>

        {/* Content Input Tabs */}
        <Tabs defaultValue="text" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="text" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Text Input
            </TabsTrigger>
            <TabsTrigger value="image" className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              Image Upload
            </TabsTrigger>
          </TabsList>

          <TabsContent value="text" className="mt-4">
            <ContentUpload type="text" title={title} description={description} onProcessingChange={setIsProcessing} />
          </TabsContent>

          <TabsContent value="image" className="mt-4">
            <ContentUpload type="image" title={title} description={description} onProcessingChange={setIsProcessing} />
          </TabsContent>
        </Tabs>

        {isProcessing && (
          <div className="flex items-center justify-center py-8">
            <div className="flex items-center gap-2 text-indigo-600">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Processing content with AI...</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
