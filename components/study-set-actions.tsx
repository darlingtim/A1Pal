"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { MoreHorizontal, Edit, Download, Trash2, Copy } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface StudySetActionsProps {
  studySetId: string
}

export function StudySetActions({ studySetId }: StudySetActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const router = useRouter()

  const handleEdit = () => {
    router.push(`/study-sets/${studySetId}/edit`)
  }

  const handleDuplicate = async () => {
    try {
      const response = await fetch(`/api/study-sets/${studySetId}/duplicate`, {
        method: "POST",
      })

      if (!response.ok) {
        throw new Error("Failed to duplicate study set")
      }

      const { studySetId: newId } = await response.json()
      toast.success("Study set duplicated successfully")
      router.refresh()
    } catch (error) {
      console.error("Error duplicating study set:", error)
      toast.error("Failed to duplicate study set")
    }
  }

  const handleExport = async () => {
    try {
      const response = await fetch(`/api/study-sets/${studySetId}/export`)

      if (!response.ok) {
        throw new Error("Failed to export study set")
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `study-set-${studySetId}.json`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success("Study set exported successfully")
    } catch (error) {
      console.error("Error exporting study set:", error)
      toast.error("Failed to export study set")
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      const response = await fetch(`/api/study-sets/${studySetId}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete study set")
      }

      toast.success("Study set deleted successfully")
      router.refresh()
    } catch (error) {
      console.error("Error deleting study set:", error)
      toast.error("Failed to delete study set")
    } finally {
      setIsDeleting(false)
      setShowDeleteDialog(false)
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleEdit}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDuplicate}>
            <Copy className="mr-2 h-4 w-4" />
            Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setShowDeleteDialog(true)} className="text-red-600">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Study Set</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this study set? This action cannot be undone and will permanently delete
              all flashcards in this set.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={isDeleting} className="bg-red-600 hover:bg-red-700">
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
