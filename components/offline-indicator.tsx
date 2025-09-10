"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { WifiOff, Wifi, Upload, AlertCircle } from "lucide-react"
import { useOfflineStorage } from "@/hooks/use-offline-storage"

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(true)
  const [showDetails, setShowDetails] = useState(false)

  const { pendingSync, syncPendingData } = useOfflineStorage({
    key: "offline_data",
    defaultValue: [],
    syncToServer: true,
  })

  useEffect(() => {
    setIsOnline(navigator.onLine)

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  const handleSync = async () => {
    try {
      await syncPendingData(async (data) => {
        // This would sync with your actual API
        console.log("Syncing offline data:", data)
        // await api.syncOfflineData(data)
      })
    } catch (error) {
      console.error("Sync failed:", error)
    }
  }

  if (isOnline && pendingSync.length === 0) {
    return null
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <Card className={`${!isOnline ? "border-orange-500 bg-orange-50" : "border-blue-500 bg-blue-50"}`}>
        <CardContent className="p-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              {isOnline ? <Wifi className="h-4 w-4 text-green-600" /> : <WifiOff className="h-4 w-4 text-orange-600" />}
              <Badge variant={isOnline ? "default" : "secondary"}>{isOnline ? "Online" : "Offline"}</Badge>
            </div>

            {pendingSync.length > 0 && (
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-orange-500" />
                <span className="text-sm text-orange-700">{pendingSync.length} items to sync</span>
                {isOnline && (
                  <Button size="sm" variant="outline" onClick={handleSync}>
                    <Upload className="h-3 w-3 mr-1" />
                    Sync
                  </Button>
                )}
              </div>
            )}

            <Button size="sm" variant="ghost" onClick={() => setShowDetails(!showDetails)}>
              {showDetails ? "Hide" : "Details"}
            </Button>
          </div>

          {showDetails && (
            <div className="mt-3 pt-3 border-t space-y-2">
              <div className="text-xs text-gray-600">
                <p>
                  <strong>Status:</strong> {isOnline ? "Connected" : "Offline mode active"}
                </p>
                <p>
                  <strong>Pending sync:</strong> {pendingSync.length} items
                </p>
                <p>
                  <strong>Offline features:</strong> Study sets, flashcards, notes
                </p>
              </div>

              {!isOnline && (
                <div className="p-2 bg-orange-100 rounded text-xs text-orange-700">
                  <p className="font-medium mb-1">Offline Mode Active</p>
                  <p>You can continue studying with cached content. Changes will sync when you're back online.</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
