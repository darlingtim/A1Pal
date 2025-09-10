"use client"

import type React from "react"

import { useState, useEffect, createContext, useContext } from "react"
import { type Locale, useTranslation, getStoredLocale, defaultLocale } from "@/lib/i18n"

interface LocaleContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: string, params?: Record<string, string | number>) => string
  loading: boolean
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined)

export function useLocale() {
  const context = useContext(LocaleContext)
  if (!context) {
    throw new Error("useLocale must be used within a LocalizedLayout")
  }
  return context
}

interface LocalizedLayoutProps {
  children: React.ReactNode
  initialLocale?: Locale
}

export default function LocalizedLayout({ children, initialLocale }: LocalizedLayoutProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale || defaultLocale)
  const [mounted, setMounted] = useState(false)
  const { t, loading } = useTranslation(locale)

  useEffect(() => {
    setMounted(true)
    if (!initialLocale) {
      const storedLocale = getStoredLocale()
      setLocaleState(storedLocale)
    }
  }, [initialLocale])

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale)
  }

  // Don't render until mounted to prevent hydration mismatch
  if (!mounted) {
    return <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50" />
  }

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t, loading }}>
      <div dir={locale === "ar" ? "rtl" : "ltr"} className="min-h-screen">
        {children}
      </div>
    </LocaleContext.Provider>
  )
}
