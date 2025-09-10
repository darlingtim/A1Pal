"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FileText, Download, Copy, CheckCircle } from "lucide-react"

interface SummaryViewerProps {
  content: string
  title: string
}

export function SummaryViewer({ content, title }: SummaryViewerProps) {
  const [summaries, setSummaries] = useState<{
    comprehensive?: string
    concise?: string
    concept_map?: string
  }>({})
  const [loading, setLoading] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const generateSummary = async (type: "comprehensive" | "concise" | "concept_map") => {
    setLoading(type)
    try {
      const response = await fetch("/api/generate-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, summaryType: type }),
      })

      if (!response.ok) throw new Error("Failed to generate summary")

      const data = await response.json()
      setSummaries((prev) => ({ ...prev, [type]: data.summary }))
    } catch (error) {
      console.error("Error generating summary:", error)
    } finally {
      setLoading(null)
    }
  }

  const copySummary = async (summary: string) => {
    await navigator.clipboard.writeText(summary)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const exportSummary = (summary: string, type: string) => {
    const blob = new Blob([summary], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${title}-${type}-summary.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-blue-600" />
        <h2 className="text-xl font-semibold text-gray-900">Study Summaries</h2>
      </div>

      <Tabs defaultValue="comprehensive" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="comprehensive">Comprehensive</TabsTrigger>
          <TabsTrigger value="concise">Concise</TabsTrigger>
          <TabsTrigger value="concept_map">Concept Map</TabsTrigger>
        </TabsList>

        <TabsContent value="comprehensive" className="space-y-4">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-gray-900">Comprehensive Summary</h3>
              <Button onClick={() => generateSummary("comprehensive")} disabled={loading === "comprehensive"} size="sm">
                {loading === "comprehensive" ? "Generating..." : "Generate"}
              </Button>
            </div>
            {summaries.comprehensive ? (
              <div className="space-y-4">
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed">
                    {summaries.comprehensive}
                  </pre>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copySummary(summaries.comprehensive!)}
                    className="flex items-center gap-2"
                  >
                    {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportSummary(summaries.comprehensive!, "comprehensive")}
                    className="flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Click "Generate" to create a comprehensive summary</p>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="concise" className="space-y-4">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-gray-900">Concise Summary</h3>
              <Button onClick={() => generateSummary("concise")} disabled={loading === "concise"} size="sm">
                {loading === "concise" ? "Generating..." : "Generate"}
              </Button>
            </div>
            {summaries.concise ? (
              <div className="space-y-4">
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed">{summaries.concise}</pre>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copySummary(summaries.concise!)}
                    className="flex items-center gap-2"
                  >
                    {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportSummary(summaries.concise!, "concise")}
                    className="flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Click "Generate" to create a concise summary</p>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="concept_map" className="space-y-4">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-medium text-gray-900">Concept Map</h3>
              <Button onClick={() => generateSummary("concept_map")} disabled={loading === "concept_map"} size="sm">
                {loading === "concept_map" ? "Generating..." : "Generate"}
              </Button>
            </div>
            {summaries.concept_map ? (
              <div className="space-y-4">
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-sm text-gray-700 leading-relaxed font-mono">
                    {summaries.concept_map}
                  </pre>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copySummary(summaries.concept_map!)}
                    className="flex items-center gap-2"
                  >
                    {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => exportSummary(summaries.concept_map!, "concept-map")}
                    className="flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Click "Generate" to create a structured concept map</p>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
