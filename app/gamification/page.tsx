import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { GamificationDashboard } from "@/components/gamification-dashboard"

export default async function GamificationPage() {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Progress</h1>
        <p className="text-gray-600">Track your achievements, compete with others, and stay motivated!</p>
      </div>

      <GamificationDashboard />
    </div>
  )
}
