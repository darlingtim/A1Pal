import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, Clock, FileText } from "lucide-react"
import Link from "next/link"
import { StudySetActions } from "@/components/study-set-actions"

interface RecentStudySetsProps {
  userId: string
}

export async function RecentStudySets({ userId }: RecentStudySetsProps) {
  const supabase = await createClient()

  const { data: studySets, error } = await supabase
    .from("study_sets")
    .select(`
      id,
      title,
      description,
      created_at,
      flashcards(count)
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(6)

  if (error) {
    console.error("Error fetching study sets:", error)
    return null
  }

  if (!studySets || studySets.length === 0) {
    return (
      <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            Your Study Sets
          </CardTitle>
          <CardDescription>Your created study sets will appear here</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No study sets yet</p>
            <p className="text-sm text-gray-400">Create your first study set above to get started</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-indigo-600" />
            Your Study Sets
          </CardTitle>
          <CardDescription>Recent study sets you've created</CardDescription>
        </div>
        <Link href="/study-sets">
          <Button variant="outline" size="sm">
            View All
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {studySets.map((studySet) => (
            <Card key={studySet.id} className="border border-gray-200 hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg line-clamp-2">{studySet.title}</CardTitle>
                    {studySet.description && (
                      <CardDescription className="line-clamp-2">{studySet.description}</CardDescription>
                    )}
                  </div>
                  <StudySetActions studySetId={studySet.id} />
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                  <span className="flex items-center gap-1">
                    <FileText className="h-4 w-4" />
                    {studySet.flashcards?.[0]?.count || 0} cards
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {new Date(studySet.created_at).toLocaleDateString()}
                  </span>
                </div>
                <Link href={`/study/${studySet.id}`}>
                  <Button variant="outline" size="sm" className="w-full bg-transparent">
                    Study Now
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
