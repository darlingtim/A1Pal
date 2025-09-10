import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { AdvancedAnalyticsDashboard } from "@/components/advanced-analytics-dashboard"

export default async function AnalyticsPage() {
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
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Learning Analytics</h1>
        <p className="text-gray-600">Deep insights into your learning patterns and performance</p>
      </div>

      <AdvancedAnalyticsDashboard />
    </div>
  )
}
