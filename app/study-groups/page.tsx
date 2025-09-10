import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { StudyGroupsDashboard } from "@/components/study-groups-dashboard"

export default async function StudyGroupsPage() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <StudyGroupsDashboard />
    </div>
  )
}
