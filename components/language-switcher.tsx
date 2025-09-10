"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Globe, Check } from "lucide-react"
import { type Locale, locales, setStoredLocale } from "@/lib/i18n"

interface LanguageSwitcherProps {
  currentLocale: Locale
  onLocaleChange: (locale: Locale) => void
  variant?: "select" | "buttons"
  showFlags?: boolean
}

export default function LanguageSwitcher({
  currentLocale,
  onLocaleChange,
  variant = "select",
  showFlags = true,
}: LanguageSwitcherProps) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLocaleChange = (locale: Locale) => {
    setStoredLocale(locale)
    onLocaleChange(locale)
  }

  if (!mounted) {
    return null // Prevent hydration mismatch
  }

  if (variant === "buttons") {
    return (
      <div className="flex items-center gap-2">
        <Globe className="h-4 w-4 text-muted-foreground" />
        <div className="flex gap-1">
          {locales.map((locale) => (
            <Button
              key={locale.code}
              variant={currentLocale === locale.code ? "default" : "outline"}
              size="sm"
              onClick={() => handleLocaleChange(locale.code)}
              className="h-8 px-2"
            >
              {showFlags && <span className="mr-1">{locale.flag}</span>}
              {locale.code.toUpperCase()}
              {currentLocale === locale.code && <Check className="h-3 w-3 ml-1" />}
            </Button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <Globe className="h-4 w-4 text-muted-foreground" />
      <Select value={currentLocale} onValueChange={handleLocaleChange}>
        <SelectTrigger className="w-[140px]">
          <SelectValue>
            <div className="flex items-center gap-2">
              {showFlags && <span>{locales.find((l) => l.code === currentLocale)?.flag}</span>}
              <span>{locales.find((l) => l.code === currentLocale)?.nativeName}</span>
            </div>
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {locales.map((locale) => (
            <SelectItem key={locale.code} value={locale.code}>
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  {showFlags && <span>{locale.flag}</span>}
                  <div>
                    <div className="font-medium">{locale.nativeName}</div>
                    <div className="text-xs text-muted-foreground">{locale.name}</div>
                  </div>
                </div>
                {currentLocale === locale.code && <Check className="h-4 w-4" />}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
