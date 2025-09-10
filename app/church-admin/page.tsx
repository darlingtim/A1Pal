import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardHeader } from "@/components/dashboard-header"
import { ChurchAdminDashboard } from "@/components/church-admin-dashboard"

export default async function ChurchAdminPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Check if user is a church admin
  const { data: church } = await supabase.from("churches").select("*").eq("admin_user_id", data.user.id).single()

  if (!church) {
    redirect("/protected?error=not_church_admin")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <DashboardHeader user={data.user} />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <ChurchAdminDashboard church={church} userId={data.user.id} />
        </div>
      </main>
    </div>
  )
}
