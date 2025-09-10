import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Plus, FileText, Clock } from "lucide-react"
import Link from "next/link"
import { StudySetActions } from "@/components/study-set-actions"
import { StudySetFilters } from "@/components/study-set-filters"

export default async function StudySetsPage({
  searchParams,
}: {
  searchParams: { search?: string; sort?: string }
}) {
  const supabase = await createClient()

  // Check authentication
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect("/auth/login")
  }

  // Build query
  let query = supabase
    .from("study_sets")
    .select(`
      id,
      title,
      description,
      created_at,
      flashcards(count)
    `)
    .eq("user_id", user.id)

  // Apply search filter
  if (searchParams.search) {
    query = query.or(`title.ilike.%${searchParams.search}%,description.ilike.%${searchParams.search}%`)
  }

  // Apply sorting
  const sortBy = searchParams.sort || "created_at"
  const ascending = sortBy === "title"
  query = query.order(sortBy, { ascending })

  const { data: studySets, error } = await query

  if (error) {
    console.error("Error fetching study sets:", error)
    return <div>Error loading study sets</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Study Sets</h1>
            <p className="text-gray-600 mt-2">Manage and organize your study materials</p>
          </div>
          <Link href="/protected">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create New
            </Button>
          </Link>
        </div>

        {/* Filters and Search */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search study sets..."
                    defaultValue={searchParams.search}
                    className="pl-10"
                    name="search"
                  />
                </div>
              </div>
              <StudySetFilters currentSort={searchParams.sort} />
            </div>
          </CardContent>
        </Card>

        {/* Study Sets Grid */}
        {!studySets || studySets.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {searchParams.search ? "No matching study sets" : "No study sets yet"}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchParams.search ? "Try adjusting your search terms" : "Create your first study set to get started"}
              </p>
              <Link href="/protected">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Create Study Set
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {studySets.map((studySet) => (
              <Card key={studySet.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg line-clamp-2">{studySet.title}</CardTitle>
                      {studySet.description && (
                        <CardDescription className="line-clamp-2 mt-1">{studySet.description}</CardDescription>
                      )}
                    </div>
                    <StudySetActions studySetId={studySet.id} />
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span className="flex items-center gap-1">
                      <FileText className="h-4 w-4" />
                      {studySet.flashcards?.[0]?.count || 0} cards
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {new Date(studySet.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/study/${studySet.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full bg-transparent">
                        Study
                      </Button>
                    </Link>
                    <Link href={`/study-sets/${studySet.id}/edit`}>
                      <Button variant="ghost" size="sm">
                        Edit
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
