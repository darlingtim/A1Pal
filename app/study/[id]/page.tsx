import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import { StudyInterface } from "@/components/study-interface"

interface StudyPageProps {
  params: {
    id: string
  }
}

export default async function StudyPage({ params }: StudyPageProps) {
  const supabase = await createClient()

  // Check authentication
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/auth/login")
  }

  // Fetch study set with flashcards
  const { data: studySet, error: studySetError } = await supabase
    .from("study_sets")
    .select(`
      *,
      flashcards (*)
    `)
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single()

  if (studySetError || !studySet) {
    notFound()
  }

  if (!studySet.flashcards || studySet.flashcards.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">No Flashcards Found</h1>
          <p className="text-gray-600 mb-6">This study set doesn't have any flashcards yet.</p>
          <a
            href="/protected"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Back to Dashboard
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <StudyInterface studySet={studySet} />
    </div>
  )
}
