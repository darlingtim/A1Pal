"use client"

import { useState, useEffect } from "react"

interface OfflineStorageOptions {
  key: string
  defaultValue?: any
  syncToServer?: boolean
}

export function useOfflineStorage<T>({ key, defaultValue, syncToServer = false }: OfflineStorageOptions) {
  const [data, setData] = useState<T>(defaultValue)
  const [isOnline, setIsOnline] = useState(true)
  const [pendingSync, setPendingSync] = useState<T[]>([])

  useEffect(() => {
    // Check online status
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

  useEffect(() => {
    // Load data from localStorage on mount
    try {
      const stored = localStorage.getItem(key)
      if (stored) {
        setData(JSON.parse(stored))
      }

      // Load pending sync items
      const pendingKey = `${key}_pending`
      const pending = localStorage.getItem(pendingKey)
      if (pending) {
        setPendingSync(JSON.parse(pending))
      }
    } catch (error) {
      console.error("Error loading offline data:", error)
    }
  }, [key])

  const saveData = (newData: T) => {
    setData(newData)

    try {
      localStorage.setItem(key, JSON.stringify(newData))

      if (!isOnline && syncToServer) {
        // Add to pending sync queue
        const updated = [...pendingSync, newData]
        setPendingSync(updated)
        localStorage.setItem(`${key}_pending`, JSON.stringify(updated))
      }
    } catch (error) {
      console.error("Error saving offline data:", error)
    }
  }

  const clearData = () => {
    setData(defaultValue)
    localStorage.removeItem(key)
  }

  const syncPendingData = async (syncFunction: (data: T[]) => Promise<void>) => {
    if (pendingSync.length > 0 && isOnline) {
      try {
        await syncFunction(pendingSync)
        setPendingSync([])
        localStorage.removeItem(`${key}_pending`)
      } catch (error) {
        console.error("Error syncing pending data:", error)
      }
    }
  }

  return {
    data,
    saveData,
    clearData,
    isOnline,
    pendingSync,
    syncPendingData,
  }
}
