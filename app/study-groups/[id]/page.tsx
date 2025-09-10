import { createServerClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { StudyGroupInterface } from "@/components/study-group-interface"

interface StudyGroupPageProps {
  params: {
    id: string
  }
}

export default async function StudyGroupPage({ params }: StudyGroupPageProps) {
  const supabase = await createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  // Verify user is a member of this group
  const { data: membership } = await supabase
    .from("study_group_members")
    .select("*")
    .eq("group_id", params.id)
    .eq("user_id", user.id)
    .eq("is_active", true)
    .single()

  if (!membership) {
    redirect("/study-groups")
  }

  return <StudyGroupInterface groupId={params.id} />
}
