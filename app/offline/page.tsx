import { OfflineIndicator } from "@/components/offline-indicator"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Download, Wifi, BookOpen, Users } from "lucide-react"

export default function OfflinePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Offline Mode</h1>
        <p className="text-gray-600">Continue studying even without an internet connection</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5 text-blue-500" />
              Offline Features
            </CardTitle>
            <CardDescription>What works without internet</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-green-500" />
                Study cached flashcard sets
              </li>
              <li className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-green-500" />
                Take offline quizzes
              </li>
              <li className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-green-500" />
                View downloaded Bible chapters
              </li>
              <li className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-green-500" />
                Access saved notes
              </li>
              <li className="flex items-center gap-2">
                <Wifi className="h-4 w-4 text-orange-500" />
                Limited: New content creation
              </li>
              <li className="flex items-center gap-2">
                <Users className="h-4 w-4 text-orange-500" />
                Limited: Study group features
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sync Status</CardTitle>
            <CardDescription>Data synchronization information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Last sync:</span>
                <span className="text-sm text-gray-600">2 minutes ago</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Cached study sets:</span>
                <span className="text-sm text-gray-600">12 sets</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Pending uploads:</span>
                <span className="text-sm text-gray-600">3 items</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Storage Usage</CardTitle>
            <CardDescription>Local storage information</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Used space:</span>
                <span className="text-sm text-gray-600">45 MB</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Available:</span>
                <span className="text-sm text-gray-600">2.1 GB</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full" style={{ width: "2%" }}></div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <OfflineIndicator />
    </div>
  )
}
