"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Mic, MicOff, Volume2, Settings } from "lucide-react"
import { useVoiceCommands } from "@/hooks/use-voice-commands"

interface VoiceControlPanelProps {
  onNavigate?: (path: string) => void
  onAction?: (action: string) => void
}

export function VoiceControlPanel({ onNavigate, onAction }: VoiceControlPanelProps) {
  const [isEnabled, setIsEnabled] = useState(true)
  const [showCommands, setShowCommands] = useState(false)

  const voiceCommands = [
    {
      command: "go home",
      action: () => onNavigate?.("/protected"),
      description: "Navigate to dashboard",
    },
    {
      command: "create study set",
      action: () => onNavigate?.("/protected"),
      description: "Start creating a new study set",
    },
    {
      command: "show flashcards",
      action: () => onAction?.("show_flashcards"),
      description: "Display flashcard mode",
    },
    {
      command: "start quiz",
      action: () => onAction?.("start_quiz"),
      description: "Begin quiz mode",
    },
    {
      command: "next card",
      action: () => onAction?.("next_card"),
      description: "Move to next flashcard",
    },
    {
      command: "previous card",
      action: () => onAction?.("prev_card"),
      description: "Move to previous flashcard",
    },
    {
      command: "flip card",
      action: () => onAction?.("flip_card"),
      description: "Flip current flashcard",
    },
    {
      command: "show answer",
      action: () => onAction?.("show_answer"),
      description: "Reveal answer in quiz",
    },
    {
      command: "mark correct",
      action: () => onAction?.("mark_correct"),
      description: "Mark answer as correct",
    },
    {
      command: "mark incorrect",
      action: () => onAction?.("mark_incorrect"),
      description: "Mark answer as incorrect",
    },
    {
      command: "read aloud",
      action: () => onAction?.("read_aloud"),
      description: "Read current content aloud",
    },
    {
      command: "stop reading",
      action: () => onAction?.("stop_reading"),
      description: "Stop text-to-speech",
    },
    {
      command: "show analytics",
      action: () => onNavigate?.("/analytics"),
      description: "Open analytics dashboard",
    },
    {
      command: "join study group",
      action: () => onNavigate?.("/study-groups"),
      description: "Open study groups",
    },
    {
      command: "help",
      action: () => setShowCommands(true),
      description: "Show available commands",
    },
  ]

  const { isListening, isSupported, transcript, toggleListening } = useVoiceCommands({
    commands: voiceCommands,
    isEnabled,
  })

  if (!isSupported) {
    return (
      <Card className="border-orange-200 bg-orange-50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-orange-700">
            <MicOff className="h-4 w-4" />
            <span className="text-sm">Voice commands not supported in this browser</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Volume2 className="h-5 w-5" />
                Voice Commands
              </CardTitle>
              <CardDescription>Control A1Pal with your voice</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="voice-enabled" checked={isEnabled} onCheckedChange={setIsEnabled} />
              <Label htmlFor="voice-enabled" className="text-sm">
                Enabled
              </Label>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Button
              onClick={toggleListening}
              disabled={!isEnabled}
              variant={isListening ? "destructive" : "default"}
              className="flex-1"
            >
              {isListening ? (
                <>
                  <MicOff className="h-4 w-4 mr-2" />
                  Stop Listening
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 mr-2" />
                  Start Listening
                </>
              )}
            </Button>
            <Button variant="outline" size="sm" onClick={() => setShowCommands(!showCommands)}>
              <Settings className="h-4 w-4" />
            </Button>
          </div>

          {isListening && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-blue-700">Listening...</span>
              </div>
              {transcript && <p className="text-sm text-blue-600">"{transcript}"</p>}
            </div>
          )}

          {showCommands && (
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Available Commands:</h4>
              <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto">
                {voiceCommands.map((cmd, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded text-xs">
                    <Badge variant="outline" className="font-mono">
                      "{cmd.command}"
                    </Badge>
                    <span className="text-gray-600">{cmd.description}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
