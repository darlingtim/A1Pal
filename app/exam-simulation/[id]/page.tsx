import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { ExamSimulationInterface } from "@/components/exam-simulation-interface"

interface ExamSimulationPageProps {
  params: {
    id: string
  }
}

export default async function ExamSimulationPage({ params }: ExamSimulationPageProps) {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Verify exam exists and belongs to user
  const { data: exam } = await supabase
    .from("exam_simulations")
    .select("*")
    .eq("id", params.id)
    .eq("user_id", user.id)
    .single()

  if (!exam) {
    redirect("/protected")
  }

  return <ExamSimulationInterface examId={params.id} />
}
