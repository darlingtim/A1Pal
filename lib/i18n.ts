"use client"

import { useState, useEffect } from "react"

export type Locale = "en" | "ha" | "ig" | "yo"

export interface LocaleConfig {
  code: Locale
  name: string
  nativeName: string
  flag: string
  rtl: boolean
}

export const locales: LocaleConfig[] = [
  { code: "en", name: "English", nativeName: "English", flag: "🇬🇧", rtl: false },
  { code: "ha", name: "Hausa", nativeName: "Hausa", flag: "🇳🇬", rtl: false },
  { code: "ig", name: "Igbo", nativeName: "Igbo", flag: "🇳🇬", rtl: false },
  { code: "yo", name: "Yoruba", nativeName: "Yorùbá", flag: "🇳🇬", rtl: false },
]

export const defaultLocale: Locale = "en"

// Translation cache
const translationCache: Record<Locale, any> = {}

export async function loadTranslations(locale: Locale) {
  if (translationCache[locale]) {
    return translationCache[locale]
  }

  try {
    const translations = await import(`./locales/${locale}.json`)
    translationCache[locale] = translations.default
    return translations.default
  } catch (error) {
    console.warn(`Failed to load translations for locale: ${locale}`)
    // Fallback to English
    if (locale !== "en") {
      return loadTranslations("en")
    }
    return {}
  }
}

export function useTranslation(locale: Locale = defaultLocale) {
  const [translations, setTranslations] = useState<any>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTranslations(locale).then((t) => {
      setTranslations(t)
      setLoading(false)
    })
  }, [locale])

  const t = (key: string, params?: Record<string, string | number>) => {
    const keys = key.split(".")
    let value = translations

    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k]
      } else {
        return key // Return key if translation not found
      }
    }

    if (typeof value !== "string") {
      return key
    }

    // Simple parameter replacement
    if (params) {
      return Object.entries(params).reduce(
        (str, [param, val]) => str.replace(new RegExp(`{{${param}}}`, "g"), String(val)),
        value,
      )
    }

    return value
  }

  return { t, loading, translations }
}

// Nigerian-specific formatting utilities
export const nigerianFormatters = {
  currency: (amount: number, locale: Locale = "en") => {
    const formatter = new Intl.NumberFormat(locale === "en" ? "en-NG" : "ha-NG", {
      style: "currency",
      currency: "NGN",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
    return formatter.format(amount)
  },

  date: (date: Date, locale: Locale = "en") => {
    const formatter = new Intl.DateTimeFormat(locale === "en" ? "en-NG" : `${locale}-NG`, {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
    return formatter.format(date)
  },

  time: (date: Date, locale: Locale = "en") => {
    const formatter = new Intl.DateTimeFormat(locale === "en" ? "en-NG" : `${locale}-NG`, {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Africa/Lagos",
    })
    return formatter.format(date)
  },

  number: (num: number, locale: Locale = "en") => {
    const formatter = new Intl.NumberFormat(locale === "en" ? "en-NG" : `${locale}-NG`)
    return formatter.format(num)
  },
}

// Get browser locale or default
export function getBrowserLocale(): Locale {
  if (typeof window === "undefined") return defaultLocale

  const browserLang = navigator.language.split("-")[0] as Locale
  return locales.find((l) => l.code === browserLang)?.code || defaultLocale
}

// Local storage key for user's preferred locale
export const LOCALE_STORAGE_KEY = "a1pal-locale"

export function getStoredLocale(): Locale {
  if (typeof window === "undefined") return defaultLocale

  const stored = localStorage.getItem(LOCALE_STORAGE_KEY) as Locale
  return locales.find((l) => l.code === stored)?.code || getBrowserLocale()
}

export function setStoredLocale(locale: Locale) {
  if (typeof window === "undefined") return

  localStorage.setItem(LOCALE_STORAGE_KEY, locale)
}
