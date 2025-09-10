import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ExamCreationWizard } from "@/components/exam-creation-wizard"

export default async function CreateExamPage() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Exam Simulation</h1>
        <p className="text-gray-600">Practice with realistic exam conditions and timing</p>
      </div>

      <ExamCreationWizard />
    </div>
  )
}
