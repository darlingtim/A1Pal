"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Wifi, WifiOff, Download, Upload, HardDrive, Send as Sync, AlertCircle, Trash2 } from "lucide-react"

interface OfflineData {
  studySets: any[]
  flashcards: any[]
  quizResults: any[]
  userProgress: any
  lastSync: string
  totalSize: number
}

interface SyncStatus {
  isOnline: boolean
  isSyncing: boolean
  lastSyncTime: string
  pendingUploads: number
  pendingDownloads: number
  syncErrors: string[]
}

interface OfflineModeManagerProps {
  offlineData: OfflineData
  syncStatus: SyncStatus
  onToggleOfflineMode: (enabled: boolean) => void
  onDownloadContent: (contentIds: string[]) => void
  onSyncData: () => void
  onClearOfflineData: () => void
}

export function OfflineModeManager({
  offlineData,
  syncStatus,
  onToggleOfflineMode,
  onDownloadContent,
  onSyncData,
  onClearOfflineData,
}: OfflineModeManagerProps) {
  const [isOfflineModeEnabled, setIsOfflineModeEnabled] = useState(false)
  const [storageUsage, setStorageUsage] = useState({ used: 0, available: 0 })
  const [downloadProgress, setDownloadProgress] = useState(0)
  const [selectedContent, setSelectedContent] = useState<string[]>([])

  // Check online status
  useEffect(() => {
    const handleOnline = () => {
      if (isOfflineModeEnabled) {
        onSyncData()
      }
    }

    const handleOffline = () => {
      console.log("Gone offline - switching to offline mode")
    }

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [isOfflineModeEnabled, onSyncData])

  // Check storage usage
  useEffect(() => {
    if ("storage" in navigator && "estimate" in navigator.storage) {
      navigator.storage.estimate().then((estimate) => {
        setStorageUsage({
          used: estimate.usage || 0,
          available: estimate.quota || 0,
        })
      })
    }
  }, [offlineData])

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString()
  }

  const getStoragePercentage = () => {
    if (storageUsage.available === 0) return 0
    return (storageUsage.used / storageUsage.available) * 100
  }

  const handleToggleOfflineMode = (enabled: boolean) => {
    setIsOfflineModeEnabled(enabled)
    onToggleOfflineMode(enabled)
  }

  const handleDownloadSelected = () => {
    if (selectedContent.length > 0) {
      onDownloadContent(selectedContent)
      setSelectedContent([])
    }
  }

  const availableContent = [
    { id: "recent-study-sets", name: "Recent Study Sets", size: "2.3 MB", count: 15 },
    { id: "favorite-flashcards", name: "Favorite Flashcards", size: "1.8 MB", count: 120 },
    { id: "exam-templates", name: "Exam Templates", size: "5.2 MB", count: 8 },
    { id: "bible-chapters", name: "Bible Study Chapters", size: "3.1 MB", count: 66 },
    { id: "nigerian-curriculum", name: "Nigerian Curriculum", size: "12.5 MB", count: 200 },
  ]

  return (
    <div className="space-y-6">
      {/* Connection Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {syncStatus.isOnline ? (
                <Wifi className="h-5 w-5 text-green-600" />
              ) : (
                <WifiOff className="h-5 w-5 text-red-600" />
              )}
              <CardTitle>{syncStatus.isOnline ? "Online" : "Offline"}</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Offline Mode</span>
              <Switch checked={isOfflineModeEnabled} onCheckedChange={handleToggleOfflineMode} />
            </div>
          </div>
          <CardDescription>
            {syncStatus.isOnline
              ? "Connected to internet. Data will sync automatically."
              : "No internet connection. Using offline data."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Sync Status */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="text-sm font-medium">Last Sync</div>
                <div className="text-sm text-muted-foreground">
                  {syncStatus.lastSyncTime ? formatDate(syncStatus.lastSyncTime) : "Never"}
                </div>
              </div>
              <Button onClick={onSyncData} disabled={!syncStatus.isOnline || syncStatus.isSyncing} size="sm">
                {syncStatus.isSyncing ? (
                  <>
                    <Sync className="h-4 w-4 mr-2 animate-spin" />
                    Syncing...
                  </>
                ) : (
                  <>
                    <Sync className="h-4 w-4 mr-2" />
                    Sync Now
                  </>
                )}
              </Button>
            </div>

            {/* Pending Operations */}
            {(syncStatus.pendingUploads > 0 || syncStatus.pendingDownloads > 0) && (
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <Upload className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">{syncStatus.pendingUploads} pending uploads</span>
                </div>
                <div className="flex items-center gap-2">
                  <Download className="h-4 w-4 text-green-600" />
                  <span className="text-sm">{syncStatus.pendingDownloads} pending downloads</span>
                </div>
              </div>
            )}

            {/* Sync Errors */}
            {syncStatus.syncErrors.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Sync Errors</span>
                </div>
                <div className="space-y-1">
                  {syncStatus.syncErrors.map((error, index) => (
                    <div key={index} className="text-sm text-red-600 bg-red-50 p-2 rounded">
                      {error}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="offline-data" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="offline-data">Offline Data</TabsTrigger>
          <TabsTrigger value="download">Download Content</TabsTrigger>
          <TabsTrigger value="storage">Storage</TabsTrigger>
        </TabsList>

        <TabsContent value="offline-data" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HardDrive className="h-5 w-5" />
                Offline Data Summary
              </CardTitle>
              <CardDescription>Content available for offline study</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{offlineData.studySets.length}</div>
                    <div className="text-sm text-muted-foreground">Study Sets</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{offlineData.flashcards.length}</div>
                    <div className="text-sm text-muted-foreground">Flashcards</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{offlineData.quizResults.length}</div>
                    <div className="text-sm text-muted-foreground">Quiz Results</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{formatBytes(offlineData.totalSize)}</div>
                    <div className="text-sm text-muted-foreground">Total Size</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Last Updated</span>
                    <span className="text-muted-foreground">
                      {offlineData.lastSync ? formatDate(offlineData.lastSync) : "Never"}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button onClick={onSyncData} disabled={!syncStatus.isOnline} size="sm">
                    <Sync className="h-4 w-4 mr-2" />
                    Update Offline Data
                  </Button>
                  <Button onClick={onClearOfflineData} variant="outline" size="sm">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All Data
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="download" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5" />
                Download Content for Offline Use
              </CardTitle>
              <CardDescription>Select content to download and access without internet</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Download Progress */}
                {downloadProgress > 0 && downloadProgress < 100 && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Downloading...</span>
                      <span>{downloadProgress}%</span>
                    </div>
                    <Progress value={downloadProgress} />
                  </div>
                )}

                {/* Available Content */}
                <div className="space-y-3">
                  {availableContent.map((content) => (
                    <div key={content.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={selectedContent.includes(content.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedContent([...selectedContent, content.id])
                            } else {
                              setSelectedContent(selectedContent.filter((id) => id !== content.id))
                            }
                          }}
                        />
                        <div>
                          <div className="font-medium">{content.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {content.count} items • {content.size}
                          </div>
                        </div>
                      </div>
                      <Badge variant="outline">Available</Badge>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={handleDownloadSelected}
                    disabled={selectedContent.length === 0 || !syncStatus.isOnline}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download Selected ({selectedContent.length})
                  </Button>
                  <Button onClick={() => setSelectedContent(availableContent.map((c) => c.id))} variant="outline">
                    Select All
                  </Button>
                  <Button onClick={() => setSelectedContent([])} variant="outline">
                    Clear Selection
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="storage" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HardDrive className="h-5 w-5" />
                Storage Usage
              </CardTitle>
              <CardDescription>Monitor your device's storage usage for offline content</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Storage Overview */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Used Storage</span>
                    <span>
                      {formatBytes(storageUsage.used)} of {formatBytes(storageUsage.available)}
                    </span>
                  </div>
                  <Progress value={getStoragePercentage()} />
                  <div className="text-xs text-muted-foreground">
                    {getStoragePercentage().toFixed(1)}% of available storage used
                  </div>
                </div>

                {/* Storage Breakdown */}
                <div className="space-y-3">
                  <h3 className="font-medium">Storage Breakdown</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Study Sets & Flashcards</span>
                      <span>{formatBytes(offlineData.totalSize * 0.6)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Quiz Results & Analytics</span>
                      <span>{formatBytes(offlineData.totalSize * 0.2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>User Progress & Settings</span>
                      <span>{formatBytes(offlineData.totalSize * 0.1)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Cache & Temporary Files</span>
                      <span>{formatBytes(offlineData.totalSize * 0.1)}</span>
                    </div>
                  </div>
                </div>

                {/* Storage Actions */}
                <div className="space-y-2">
                  <h3 className="font-medium">Storage Management</h3>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Clear Cache
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Optimize Storage
                    </Button>
                  </div>
                </div>

                {/* Storage Warnings */}
                {getStoragePercentage() > 80 && (
                  <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                    <div className="text-sm text-yellow-800">
                      Storage is running low. Consider clearing old data or reducing offline content.
                    </div>
                  </div>
                )}

                {getStoragePercentage() > 95 && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <div className="text-sm text-red-800">
                      Storage is almost full. Offline functionality may be limited.
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
