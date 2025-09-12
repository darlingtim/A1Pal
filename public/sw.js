// Service Worker for offline functionality
const CACHE_NAME = "a1pal-v1"
const STATIC_CACHE = "a1pal-static-v1"
const DYNAMIC_CACHE = "a1pal-dynamic-v1"

// Files to cache immediately
const STATIC_FILES = [
  "/",
  "/offline",
  "/manifest.json",
  // Add other critical static files
]

// API endpoints to cache
const API_CACHE_PATTERNS = [
  /
