import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardHeader } from "@/components/dashboard-header"
import { CreateStudySetCard } from "@/components/create-study-set-card"
import { RecentStudySets } from "@/components/recent-study-sets"

export default async function ProtectedPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <DashboardHeader user={data.user} />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Welcome Section */}
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back to A1Pal</h1>
            <p className="text-gray-600">Transform your study materials into interactive learning experiences</p>
          </div>

          {/* Create New Study Set */}
          <CreateStudySetCard />

          {/* Recent Study Sets */}
          <RecentStudySets userId={data.user.id} />
        </div>
      </main>
    </div>
  )
}
