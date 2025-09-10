"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { BookOpen, Clock, CheckCircle, Heart, MessageSquare } from "lucide-react"
import { createClient } from "@/lib/supabase/client"

interface BibleBook {
  id: string
  name: string
  abbreviation: string
  testament: string
  chapter_count: number
  theme: string
}

interface BibleChapter {
  id: string
  book_id: string
  chapter_number: number
  title?: string
  summary?: string
  key_themes: string[]
  verse_count: number
}

interface BibleVerse {
  id: string
  chapter_id: string
  verse_number: number
  text: string
  version: string
}

interface StudyProgress {
  id: string
  chapter_id: string
  completion_status: string
  study_duration?: number
  comprehension_score?: number
  notes?: string
  favorite_verses: string[]
}

interface BibleStudyInterfaceProps {
  userId: string
}

export default function BibleStudyInterface({ userId }: BibleStudyInterfaceProps) {
  const [books, setBooks] = useState<BibleBook[]>([])
  const [chapters, setChapters] = useState<BibleChapter[]>([])
  const [verses, setVerses] = useState<BibleVerse[]>([])
  const [progress, setProgress] = useState<StudyProgress[]>([])

  const [selectedBook, setSelectedBook] = useState<string>("")
  const [selectedChapter, setSelectedChapter] = useState<string>("")
  const [currentProgress, setCurrentProgress] = useState<StudyProgress | null>(null)
  const [studyNotes, setStudyNotes] = useState<string>("")
  const [studyStartTime, setStudyStartTime] = useState<Date | null>(null)
  const [favoriteVerses, setFavoriteVerses] = useState<string[]>([])

  const supabase = createClient()

  useEffect(() => {
    fetchBooks()
    fetchUserProgress()
  }, [])

  useEffect(() => {
    if (selectedBook) {
      fetchChapters(selectedBook)
    }
  }, [selectedBook])

  useEffect(() => {
    if (selectedChapter) {
      fetchVerses(selectedChapter)
      fetchChapterProgress(selectedChapter)
      setStudyStartTime(new Date())
    }
  }, [selectedChapter])

  const fetchBooks = async () => {
    const { data } = await supabase.from("bible_books").select("*").order("book_number")

    if (data) setBooks(data)
  }

  const fetchChapters = async (bookId: string) => {
    const { data } = await supabase.from("bible_chapters").select("*").eq("book_id", bookId).order("chapter_number")

    if (data) setChapters(data)
  }

  const fetchVerses = async (chapterId: string) => {
    const { data } = await supabase
      .from("bible_verses")
      .select("*")
      .eq("chapter_id", chapterId)
      .eq("version", "KJV")
      .order("verse_number")

    if (data) setVerses(data)
  }

  const fetchUserProgress = async () => {
    const { data } = await supabase.from("user_bible_progress").select("*").eq("user_id", userId)

    if (data) setProgress(data)
  }

  const fetchChapterProgress = async (chapterId: string) => {
    const { data } = await supabase
      .from("user_bible_progress")
      .select("*")
      .eq("user_id", userId)
      .eq("chapter_id", chapterId)
      .single()

    if (data) {
      setCurrentProgress(data)
      setStudyNotes(data.notes || "")
      setFavoriteVerses(data.favorite_verses || [])
    } else {
      setCurrentProgress(null)
      setStudyNotes("")
      setFavoriteVerses([])
    }
  }

  const saveProgress = async (status: string) => {
    if (!selectedChapter) return

    const studyDuration = studyStartTime ? Math.floor((new Date().getTime() - studyStartTime.getTime()) / 60000) : 0

    const progressData = {
      user_id: userId,
      chapter_id: selectedChapter,
      completion_status: status,
      study_duration: studyDuration,
      notes: studyNotes,
      favorite_verses: favoriteVerses,
      updated_at: new Date().toISOString(),
    }

    if (currentProgress) {
      await supabase.from("user_bible_progress").update(progressData).eq("id", currentProgress.id)
    } else {
      await supabase.from("user_bible_progress").insert(progressData)
    }

    // Record study session
    await supabase.from("bible_study_sessions").insert({
      user_id: userId,
      chapter_id: selectedChapter,
      session_type: "chapter",
      start_time: studyStartTime?.toISOString(),
      end_time: new Date().toISOString(),
      verses_read: verses.map((v) => v.id),
      reflection_notes: studyNotes,
    })

    fetchChapterProgress(selectedChapter)
    fetchUserProgress()
  }

  const toggleFavoriteVerse = (verseId: string) => {
    setFavoriteVerses((prev) => (prev.includes(verseId) ? prev.filter((id) => id !== verseId) : [...prev, verseId]))
  }

  const generateStudyMaterials = async () => {
    if (!selectedChapter || verses.length === 0) return

    const chapterText = verses.map((v) => `${v.verse_number}. ${v.text}`).join(" ")
    const selectedBook_obj = books.find((b) => b.id === selectedBook)
    const selectedChapter_obj = chapters.find((c) => c.id === selectedChapter)

    try {
      const response = await fetch("/api/generate-study-set", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `${selectedBook_obj?.name} Chapter ${selectedChapter_obj?.chapter_number}`,
          content: chapterText,
          studyType: "bible",
          bibleChapterId: selectedChapter,
        }),
      })

      if (response.ok) {
        const result = await response.json()
        // Redirect to the new study set or show success message
        window.location.href = `/study/${result.studySetId}`
      }
    } catch (error) {
      console.error("Error generating study materials:", error)
    }
  }

  const selectedBookObj = books.find((b) => b.id === selectedBook)
  const selectedChapterObj = chapters.find((c) => c.id === selectedChapter)
  const completedChapters = progress.filter((p) => p.completion_status === "completed").length
  const totalChapters = selectedBookObj?.chapter_count || 0
  const bookProgress = totalChapters > 0 ? (completedChapters / totalChapters) * 100 : 0

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Bible Study
          </CardTitle>
          <CardDescription>Study the Bible chapter by chapter with AI-powered learning tools</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Book Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Book</label>
              <Select value={selectedBook} onValueChange={setSelectedBook}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a Bible book" />
                </SelectTrigger>
                <SelectContent>
                  <div className="p-2 text-xs font-medium text-muted-foreground">Old Testament</div>
                  {books
                    .filter((book) => book.testament === "Old")
                    .map((book) => (
                      <SelectItem key={book.id} value={book.id}>
                        <div>
                          <div className="font-medium">{book.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {book.chapter_count} chapters • {book.theme}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  <div className="p-2 text-xs font-medium text-muted-foreground">New Testament</div>
                  {books
                    .filter((book) => book.testament === "New")
                    .map((book) => (
                      <SelectItem key={book.id} value={book.id}>
                        <div>
                          <div className="font-medium">{book.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {book.chapter_count} chapters • {book.theme}
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            {/* Chapter Selection */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Chapter</label>
              <Select value={selectedChapter} onValueChange={setSelectedChapter} disabled={!selectedBook}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a chapter" />
                </SelectTrigger>
                <SelectContent>
                  {chapters.map((chapter) => {
                    const chapterProgress = progress.find((p) => p.chapter_id === chapter.id)
                    return (
                      <SelectItem key={chapter.id} value={chapter.id}>
                        <div className="flex items-center justify-between w-full">
                          <span>Chapter {chapter.chapter_number}</span>
                          {chapterProgress?.completion_status === "completed" && (
                            <CheckCircle className="h-4 w-4 text-green-500 ml-2" />
                          )}
                        </div>
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Progress Bar */}
          {selectedBook && (
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Book Progress</span>
                <span>
                  {completedChapters} / {totalChapters} chapters
                </span>
              </div>
              <Progress value={bookProgress} className="h-2" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Chapter Study Interface */}
      {selectedChapter && (
        <Tabs defaultValue="read" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="read">Read</TabsTrigger>
            <TabsTrigger value="notes">Notes</TabsTrigger>
            <TabsTrigger value="study">Study Tools</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
          </TabsList>

          <TabsContent value="read" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>
                  {selectedBookObj?.name} Chapter {selectedChapterObj?.chapter_number}
                </CardTitle>
                {selectedChapterObj?.summary && <CardDescription>{selectedChapterObj.summary}</CardDescription>}
                {selectedChapterObj?.key_themes && selectedChapterObj.key_themes.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedChapterObj.key_themes.map((theme, index) => (
                      <Badge key={index} variant="secondary">
                        {theme}
                      </Badge>
                    ))}
                  </div>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {verses.map((verse) => (
                    <div key={verse.id} className="flex gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                      <span className="text-sm font-medium text-muted-foreground min-w-[2rem]">
                        {verse.verse_number}
                      </span>
                      <p className="flex-1 leading-relaxed">{verse.text}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleFavoriteVerse(verse.id)}
                        className={favoriteVerses.includes(verse.id) ? "text-red-500" : "text-muted-foreground"}
                      >
                        <Heart className={`h-4 w-4 ${favoriteVerses.includes(verse.id) ? "fill-current" : ""}`} />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Study Notes
                </CardTitle>
                <CardDescription>Record your thoughts and insights from this chapter</CardDescription>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Write your study notes, reflections, and insights here..."
                  value={studyNotes}
                  onChange={(e) => setStudyNotes(e.target.value)}
                  className="min-h-[200px]"
                />
                <div className="mt-4 flex gap-2">
                  <Button onClick={() => saveProgress("in_progress")}>Save Notes</Button>
                  <Button variant="outline" onClick={() => setStudyNotes("")}>
                    Clear
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="study" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>AI Study Tools</CardTitle>
                <CardDescription>Generate flashcards, quizzes, and summaries for this chapter</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Button onClick={generateStudyMaterials} className="w-full">
                    Generate Study Materials
                  </Button>
                  <p className="text-sm text-muted-foreground">
                    This will create flashcards and quizzes based on the chapter content to help you memorize key verses
                    and concepts.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="progress" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Study Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-2xl font-bold">{favoriteVerses.length}</div>
                      <div className="text-sm text-muted-foreground">Favorite Verses</div>
                    </div>
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-2xl font-bold">
                        {currentProgress?.study_duration || 0}
                        <span className="text-sm">min</span>
                      </div>
                      <div className="text-sm text-muted-foreground">Study Time</div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={() => saveProgress("completed")} className="flex-1">
                      Mark as Completed
                    </Button>
                    <Button variant="outline" onClick={() => saveProgress("reviewed")} className="flex-1">
                      Mark as Reviewed
                    </Button>
                  </div>

                  {currentProgress && (
                    <div className="p-4 bg-muted rounded-lg">
                      <div className="text-sm font-medium">Current Status</div>
                      <Badge variant={currentProgress.completion_status === "completed" ? "default" : "secondary"}>
                        {currentProgress.completion_status.replace("_", " ").toUpperCase()}
                      </Badge>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}
