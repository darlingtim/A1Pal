"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, MapPin, Users } from "lucide-react"
import { useLocale } from "@/components/localized-layout"
import { nigerianFormatters } from "@/lib/i18n"

interface CulturalEvent {
  name: string
  date: Date
  type: "religious" | "educational" | "cultural"
  description: string
}

interface NigerianCulturalAdaptationsProps {
  showEvents?: boolean
  showTimeZone?: boolean
  showCurrency?: boolean
}

export default function NigerianCulturalAdaptations({
  showEvents = true,
  showTimeZone = true,
  showCurrency = false,
}: NigerianCulturalAdaptationsProps) {
  const { locale, t } = useLocale()

  // Nigerian cultural events and holidays
  const culturalEvents: CulturalEvent[] = [
    {
      name: "Eid al-Fitr",
      date: new Date(2024, 3, 10), // April 10, 2024 (example)
      type: "religious",
      description: "End of Ramadan celebration",
    },
    {
      name: "Christmas Day",
      date: new Date(2024, 11, 25), // December 25, 2024
      type: "religious",
      description: "Christian celebration of Jesus' birth",
    },
    {
      name: "Independence Day",
      date: new Date(2024, 9, 1), // October 1, 2024
      type: "cultural",
      description: "Nigeria's Independence Day",
    },
    {
      name: "WAEC Examination Period",
      date: new Date(2024, 4, 15), // May 15, 2024 (example)
      type: "educational",
      description: "West African Senior School Certificate Examination",
    },
  ]

  const currentTime = new Date()
  const upcomingEvents = culturalEvents
    .filter((event) => event.date > currentTime)
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, 3)

  const getEventTypeColor = (type: CulturalEvent["type"]) => {
    switch (type) {
      case "religious":
        return "bg-green-100 text-green-800"
      case "educational":
        return "bg-blue-100 text-blue-800"
      case "cultural":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="space-y-4">
      {/* Time Zone Information */}
      {showTimeZone && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5" />
              {t("common.currentTime", { default: "Current Time" })}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div>
                <p className="text-2xl font-bold">{nigerianFormatters.time(currentTime, locale)}</p>
                <p className="text-sm text-muted-foreground">
                  {nigerianFormatters.date(currentTime, locale)} • West Africa Time (WAT)
                </p>
              </div>
              <Badge variant="outline" className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                Lagos, Nigeria
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cultural Events */}
      {showEvents && upcomingEvents.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {t("common.upcomingEvents", { default: "Upcoming Events" })}
            </CardTitle>
            <CardDescription>Important dates and celebrations in Nigeria</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingEvents.map((event, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div>
                      <h4 className="font-medium">{event.name}</h4>
                      <p className="text-sm text-muted-foreground">{event.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={getEventTypeColor(event.type)}>{event.type}</Badge>
                    <p className="text-sm text-muted-foreground mt-1">{nigerianFormatters.date(event.date, locale)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Currency Display */}
      {showCurrency && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{t("common.currency", { default: "Currency" })}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-2xl">₦</span>
              <div>
                <p className="font-medium">Nigerian Naira (NGN)</p>
                <p className="text-sm text-muted-foreground">Official currency of Nigeria</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Educational System Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Users className="h-5 w-5" />
            {t("common.educationSystem", { default: "Education System" })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="font-medium">{t("levels.nursery")}</p>
              <p className="text-muted-foreground">Ages 3-5</p>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="font-medium">{t("levels.primary")}</p>
              <p className="text-muted-foreground">Ages 6-11</p>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <p className="font-medium">{t("levels.secondary")}</p>
              <p className="text-muted-foreground">Ages 12-17</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
