// Offline data management and synchronization
interface OfflineStorageManager {
  // Data storage
  saveData(key: string, data: any): Promise<void>
  getData(key: string): Promise<any>
  removeData(key: string): Promise<void>
  clearAll(): Promise<void>

  // Sync management
  queueForSync(operation: SyncOperation): Promise<void>
  processSyncQueue(): Promise<void>

  // Storage info
  getStorageInfo(): Promise<StorageInfo>
}

interface SyncOperation {
  id: string
  type: "create" | "update" | "delete"
  table: string
  data: any
  timestamp: number
  retryCount: number
}

interface StorageInfo {
  used: number
  available: number
  itemCount: number
}

class OfflineManager implements OfflineStorageManager {
  private dbName = "a1pal-offline"
  private dbVersion = 1
  private db: IDBDatabase | null = null

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result

        // Create object stores
        if (!db.objectStoreNames.contains("studySets")) {
          db.createObjectStore("studySets", { keyPath: "id" })
        }

        if (!db.objectStoreNames.contains("flashcards")) {
          db.createObjectStore("flashcards", { keyPath: "id" })
        }

        if (!db.objectStoreNames.contains("quizResults")) {
          db.createObjectStore("quizResults", { keyPath: "id" })
        }

        if (!db.objectStoreNames.contains("userProgress")) {
          db.createObjectStore("userProgress", { keyPath: "id" })
        }

        if (!db.objectStoreNames.contains("syncQueue")) {
          const syncStore = db.createObjectStore("syncQueue", { keyPath: "id" })
          syncStore.createIndex("timestamp", "timestamp", { unique: false })
        }

        if (!db.objectStoreNames.contains("metadata")) {
          db.createObjectStore("metadata", { keyPath: "key" })
        }
      }
    })
  }

  async saveData(key: string, data: any): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["metadata"], "readwrite")
      const store = transaction.objectStore("metadata")

      const request = store.put({ key, data, timestamp: Date.now() })
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getData(key: string): Promise<any> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["metadata"], "readonly")
      const store = transaction.objectStore("metadata")

      const request = store.get(key)
      request.onsuccess = () => {
        const result = request.result
        resolve(result ? result.data : null)
      }
      request.onerror = () => reject(request.error)
    })
  }

  async removeData(key: string): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["metadata"], "readwrite")
      const store = transaction.objectStore("metadata")

      const request = store.delete(key)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async clearAll(): Promise<void> {
    if (!this.db) await this.init()

    const storeNames = ["studySets", "flashcards", "quizResults", "userProgress", "syncQueue", "metadata"]

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeNames, "readwrite")
      let completed = 0

      storeNames.forEach((storeName) => {
        const store = transaction.objectStore(storeName)
        const request = store.clear()

        request.onsuccess = () => {
          completed++
          if (completed === storeNames.length) {
            resolve()
          }
        }
        request.onerror = () => reject(request.error)
      })
    })
  }

  async queueForSync(operation: SyncOperation): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["syncQueue"], "readwrite")
      const store = transaction.objectStore("syncQueue")

      const request = store.put(operation)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async processSyncQueue(): Promise<void> {
    if (!this.db) await this.init()
    if (!navigator.onLine) return

    const operations = await this.getSyncQueue()

    for (const operation of operations) {
      try {
        await this.syncOperation(operation)
        await this.removeSyncOperation(operation.id)
      } catch (error) {
        console.error("Sync operation failed:", error)

        // Increment retry count
        operation.retryCount++

        if (operation.retryCount < 3) {
          await this.updateSyncOperation(operation)
        } else {
          // Remove failed operation after 3 retries
          await this.removeSyncOperation(operation.id)
        }
      }
    }
  }

  private async getSyncQueue(): Promise<SyncOperation[]> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["syncQueue"], "readonly")
      const store = transaction.objectStore("syncQueue")
      const index = store.index("timestamp")

      const request = index.getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  private async syncOperation(operation: SyncOperation): Promise<void> {
    const endpoint = `/api/${operation.table}`
    const method = operation.type === "create" ? "POST" : operation.type === "update" ? "PUT" : "DELETE"

    const response = await fetch(endpoint, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(operation.data),
    })

    if (!response.ok) {
      throw new Error(`Sync failed: ${response.statusText}`)
    }
  }

  private async removeSyncOperation(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["syncQueue"], "readwrite")
      const store = transaction.objectStore("syncQueue")

      const request = store.delete(id)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  private async updateSyncOperation(operation: SyncOperation): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["syncQueue"], "readwrite")
      const store = transaction.objectStore("syncQueue")

      const request = store.put(operation)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getStorageInfo(): Promise<StorageInfo> {
    if ("storage" in navigator && "estimate" in navigator.storage) {
      const estimate = await navigator.storage.estimate()
      return {
        used: estimate.usage || 0,
        available: estimate.quota || 0,
        itemCount: await this.getItemCount(),
      }
    }

    return {
      used: 0,
      available: 0,
      itemCount: 0,
    }
  }

  private async getItemCount(): Promise<number> {
    if (!this.db) await this.init()

    const storeNames = ["studySets", "flashcards", "quizResults", "userProgress"]
    let totalCount = 0

    for (const storeName of storeNames) {
      const count = await new Promise<number>((resolve, reject) => {
        const transaction = this.db!.transaction([storeName], "readonly")
        const store = transaction.objectStore(storeName)
        const request = store.count()

        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })

      totalCount += count
    }

    return totalCount
  }

  // Study set specific methods
  async saveStudySet(studySet: any): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["studySets"], "readwrite")
      const store = transaction.objectStore("studySets")

      const request = store.put({ ...studySet, offline: true, lastModified: Date.now() })
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })
  }

  async getStudySets(): Promise<any[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["studySets"], "readonly")
      const store = transaction.objectStore("studySets")

      const request = store.getAll()
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }

  // Flashcard specific methods
  async saveFlashcards(flashcards: any[]): Promise<void> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["flashcards"], "readwrite")
      const store = transaction.objectStore("flashcards")

      let completed = 0
      flashcards.forEach((flashcard) => {
        const request = store.put({ ...flashcard, offline: true, lastModified: Date.now() })
        request.onsuccess = () => {
          completed++
          if (completed === flashcards.length) {
            resolve()
          }
        }
        request.onerror = () => reject(request.error)
      })
    })
  }

  async getFlashcards(studySetId?: string): Promise<any[]> {
    if (!this.db) await this.init()

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(["flashcards"], "readonly")
      const store = transaction.objectStore("flashcards")

      const request = store.getAll()
      request.onsuccess = () => {
        let result = request.result
        if (studySetId) {
          result = result.filter((card) => card.study_set_id === studySetId)
        }
        resolve(result)
      }
      request.onerror = () => reject(request.error)
    })
  }
}

// Service Worker registration
export const registerServiceWorker = async (): Promise<void> => {
  if ("serviceWorker" in navigator) {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js")
      console.log("Service Worker registered:", registration)

      // Listen for updates
      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing
        if (newWorker) {
          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              // New version available
              console.log("New version available")
            }
          })
        }
      })
    } catch (error) {
      console.error("Service Worker registration failed:", error)
    }
  }
}

// Export singleton instance
export const offlineManager = new OfflineManager()
