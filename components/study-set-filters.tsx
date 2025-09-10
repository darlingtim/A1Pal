"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface StudySetFiltersProps {
  currentSort?: string
}

export function StudySetFilters({ currentSort }: StudySetFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("sort", value)
    router.push(`/study-sets?${params.toString()}`)
  }

  return (
    <Select value={currentSort || "created_at"} onValueChange={handleSortChange}>
      <SelectTrigger className="w-48">
        <SelectValue placeholder="Sort by..." />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="created_at">Newest First</SelectItem>
        <SelectItem value="title">Alphabetical</SelectItem>
        <SelectItem value="updated_at">Recently Updated</SelectItem>
      </SelectContent>
    </Select>
  )
}
