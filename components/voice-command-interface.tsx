"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Mic, MicOff, Volume2, VolumeX, Settings, Play, Pause } from "lucide-react"
import { cn } from "@/lib/utils"

interface VoiceCommandInterfaceProps {
  isEnabled: boolean
  onToggleVoice: (enabled: boolean) => void
  onVoiceCommand: (command: string, params?: any) => void
  currentContent?: {
    type: "flashcard" | "question" | "summary"
    text: string
    options?: string[]
  }
}

interface VoiceSettings {
  speechRate: number
  speechPitch: number
  speechVolume: number
  voiceIndex: number
  autoRead: boolean
  confirmCommands: boolean
  language: string
}

export function VoiceCommandInterface({
  isEnabled,
  onToggleVoice,
  onVoiceCommand,
  currentContent,
}: VoiceCommandInterfaceProps) {
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [confidence, setConfidence] = useState(0)
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([])
  const [settings, setSettings] = useState<VoiceSettings>({
    speechRate: 1,
    speechPitch: 1,
    speechVolume: 0.8,
    voiceIndex: 0,
    autoRead: true,
    confirmCommands: false,
    language: "en-US",
  })
  const [showSettings, setShowSettings] = useState(false)
  const [lastCommand, setLastCommand] = useState("")

  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)

  // Voice commands mapping
  const voiceCommands = {
    // Navigation
    "next card": () => onVoiceCommand("next_flashcard"),
    "previous card": () => onVoiceCommand("previous_flashcard"),
    "flip card": () => onVoiceCommand("flip_flashcard"),
    "show answer": () => onVoiceCommand("show_answer"),
    "next question": () => onVoiceCommand("next_question"),
    "previous question": () => onVoiceCommand("previous_question"),

    // Study actions
    "mark correct": () => onVoiceCommand("mark_answer", { correct: true }),
    "mark incorrect": () => onVoiceCommand("mark_answer", { correct: false }),
    "flag this": () => onVoiceCommand("flag_item"),
    "unflag this": () => onVoiceCommand("unflag_item"),
    repeat: () => speakCurrentContent(),
    "read again": () => speakCurrentContent(),

    // Quiz actions
    "option a": () => onVoiceCommand("select_option", { option: "A" }),
    "option b": () => onVoiceCommand("select_option", { option: "B" }),
    "option c": () => onVoiceCommand("select_option", { option: "C" }),
    "option d": () => onVoiceCommand("select_option", { option: "D" }),
    "select a": () => onVoiceCommand("select_option", { option: "A" }),
    "select b": () => onVoiceCommand("select_option", { option: "B" }),
    "select c": () => onVoiceCommand("select_option", { option: "C" }),
    "select d": () => onVoiceCommand("select_option", { option: "D" }),

    // Playback control
    "pause reading": () => stopSpeaking(),
    "stop reading": () => stopSpeaking(),
    "resume reading": () => speakCurrentContent(),
    "speak slower": () => adjustSpeechRate(-0.2),
    "speak faster": () => adjustSpeechRate(0.2),

    // Study session control
    "start study": () => onVoiceCommand("start_study_session"),
    "end study": () => onVoiceCommand("end_study_session"),
    "pause study": () => onVoiceCommand("pause_study_session"),
    "take break": () => onVoiceCommand("take_break"),

    // Help
    help: () => speakHelp(),
    "what can i say": () => speakHelp(),
    "voice commands": () => speakHelp(),
  }

  // Initialize speech recognition and synthesis
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Initialize Speech Recognition
      if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = true
        recognitionRef.current.interimResults = true
        recognitionRef.current.lang = settings.language

        recognitionRef.current.onresult = (event) => {
          let finalTranscript = ""
          let interimTranscript = ""

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript
            const confidence = event.results[i][0].confidence

            if (event.results[i].isFinal) {
              finalTranscript += transcript
              setConfidence(confidence)
            } else {
              interimTranscript += transcript
            }
          }

          setTranscript(finalTranscript || interimTranscript)

          if (finalTranscript) {
            processVoiceCommand(finalTranscript.toLowerCase().trim())
          }
        }

        recognitionRef.current.onerror = (event) => {
          console.error("Speech recognition error:", event.error)
          setIsListening(false)
        }

        recognitionRef.current.onend = () => {
          setIsListening(false)
        }
      }

      // Initialize Speech Synthesis
      if ("speechSynthesis" in window) {
        synthRef.current = window.speechSynthesis

        const loadVoices = () => {
          const voices = synthRef.current?.getVoices() || []
          setAvailableVoices(voices)
        }

        loadVoices()
        if (synthRef.current) {
          synthRef.current.onvoiceschanged = loadVoices
        }
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
      if (synthRef.current) {
        synthRef.current.cancel()
      }
    }
  }, [settings.language])

  // Auto-read content when it changes
  useEffect(() => {
    if (settings.autoRead && currentContent && isEnabled) {
      speakCurrentContent()
    }
  }, [currentContent, settings.autoRead, isEnabled])

  const processVoiceCommand = (command: string) => {
    setLastCommand(command)

    // Find matching command
    const matchedCommand = Object.keys(voiceCommands).find((cmd) => command.includes(cmd))

    if (matchedCommand) {
      if (settings.confirmCommands) {
        speak(`Executing ${matchedCommand}`)
      }
      voiceCommands[matchedCommand as keyof typeof voiceCommands]()
    } else {
      // Try to match partial commands or similar commands
      const similarCommand = findSimilarCommand(command)
      if (similarCommand) {
        speak(`Did you mean ${similarCommand}? Say yes to confirm.`)
        // Store pending command for confirmation
      } else {
        speak("Command not recognized. Say 'help' for available commands.")
      }
    }
  }

  const findSimilarCommand = (input: string): string | null => {
    const commands = Object.keys(voiceCommands)
    const threshold = 0.6

    for (const command of commands) {
      const similarity = calculateSimilarity(input, command)
      if (similarity > threshold) {
        return command
      }
    }
    return null
  }

  const calculateSimilarity = (str1: string, str2: string): number => {
    const longer = str1.length > str2.length ? str1 : str2
    const shorter = str1.length > str2.length ? str2 : str1
    const editDistance = levenshteinDistance(longer, shorter)
    return (longer.length - editDistance) / longer.length
  }

  const levenshteinDistance = (str1: string, str2: string): number => {
    const matrix = []
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i]
    }
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j
    }
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1]
        } else {
          matrix[i][j] = Math.min(matrix[i - 1][j - 1] + 1, matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
        }
      }
    }
    return matrix[str2.length][str1.length]
  }

  const speak = (text: string) => {
    if (!synthRef.current || !isEnabled) return

    synthRef.current.cancel()
    const utterance = new SpeechSynthesisUtterance(text)

    if (availableVoices[settings.voiceIndex]) {
      utterance.voice = availableVoices[settings.voiceIndex]
    }

    utterance.rate = settings.speechRate
    utterance.pitch = settings.speechPitch
    utterance.volume = settings.speechVolume

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    synthRef.current.speak(utterance)
  }

  const speakCurrentContent = () => {
    if (!currentContent) return

    let textToSpeak = ""
    switch (currentContent.type) {
      case "flashcard":
        textToSpeak = `Flashcard: ${currentContent.text}`
        break
      case "question":
        textToSpeak = `Question: ${currentContent.text}`
        if (currentContent.options) {
          textToSpeak +=
            ". Options: " +
            currentContent.options.map((opt, idx) => `${String.fromCharCode(65 + idx)}: ${opt}`).join(". ")
        }
        break
      case "summary":
        textToSpeak = `Summary: ${currentContent.text}`
        break
      default:
        textToSpeak = currentContent.text
    }

    speak(textToSpeak)
  }

  const speakHelp = () => {
    const helpText = `Available voice commands: 
    Navigation: next card, previous card, flip card, show answer.
    Study actions: mark correct, mark incorrect, flag this, repeat.
    Quiz actions: option A, option B, option C, option D.
    Playback: pause reading, resume reading, speak slower, speak faster.
    Session control: start study, end study, pause study.
    Say help anytime for this list.`
    speak(helpText)
  }

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }

  const adjustSpeechRate = (delta: number) => {
    const newRate = Math.max(0.5, Math.min(2, settings.speechRate + delta))
    setSettings((prev) => ({ ...prev, speechRate: newRate }))
    speak(`Speech rate set to ${newRate.toFixed(1)}`)
  }

  const toggleListening = () => {
    if (!recognitionRef.current) return

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const handleSettingChange = (key: keyof VoiceSettings, value: any) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="space-y-4">
      {/* Main Voice Control */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="h-5 w-5" />
                Voice Commands
              </CardTitle>
              <CardDescription>Control your study session hands-free with voice commands</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={isEnabled} onCheckedChange={onToggleVoice} />
              <Button variant="outline" size="sm" onClick={() => setShowSettings(!showSettings)}>
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Voice Control Buttons */}
            <div className="flex items-center gap-4">
              <Button
                onClick={toggleListening}
                disabled={!isEnabled}
                className={cn("flex items-center gap-2", isListening && "bg-red-500 hover:bg-red-600")}
              >
                {isListening ? (
                  <>
                    <MicOff className="h-4 w-4" />
                    Stop Listening
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" />
                    Start Listening
                  </>
                )}
              </Button>

              <Button onClick={speakCurrentContent} disabled={!isEnabled || !currentContent} variant="outline">
                <Play className="h-4 w-4 mr-2" />
                Read Content
              </Button>

              <Button onClick={stopSpeaking} disabled={!isSpeaking} variant="outline">
                {isSpeaking ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Stop Reading
                  </>
                ) : (
                  <>
                    <VolumeX className="h-4 w-4 mr-2" />
                    Not Speaking
                  </>
                )}
              </Button>
            </div>

            {/* Status Indicators */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className={cn("w-3 h-3 rounded-full", isListening ? "bg-red-500 animate-pulse" : "bg-gray-300")} />
                <span className="text-sm">{isListening ? "Listening..." : "Not listening"}</span>
              </div>

              <div className="flex items-center gap-2">
                <div className={cn("w-3 h-3 rounded-full", isSpeaking ? "bg-blue-500 animate-pulse" : "bg-gray-300")} />
                <span className="text-sm">{isSpeaking ? "Speaking..." : "Silent"}</span>
              </div>

              {confidence > 0 && <Badge variant="outline">Confidence: {Math.round(confidence * 100)}%</Badge>}
            </div>

            {/* Live Transcript */}
            {transcript && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm font-medium mb-1">You said:</div>
                <div className="text-sm text-muted-foreground">{transcript}</div>
              </div>
            )}

            {/* Last Command */}
            {lastCommand && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <div className="text-sm font-medium mb-1">Last command:</div>
                <div className="text-sm text-blue-700">{lastCommand}</div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Voice Settings */}
      {showSettings && (
        <Card>
          <CardHeader>
            <CardTitle>Voice Settings</CardTitle>
            <CardDescription>Customize voice recognition and speech synthesis</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Speech Settings */}
            <div className="space-y-4">
              <h3 className="font-medium">Speech Synthesis</h3>

              <div className="space-y-2">
                <label className="text-sm font-medium">Voice</label>
                <Select
                  value={settings.voiceIndex.toString()}
                  onValueChange={(value) => handleSettingChange("voiceIndex", Number.parseInt(value))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableVoices.map((voice, index) => (
                      <SelectItem key={index} value={index.toString()}>
                        {voice.name} ({voice.lang})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Speech Rate: {settings.speechRate.toFixed(1)}</label>
                <Slider
                  value={[settings.speechRate]}
                  onValueChange={([value]) => handleSettingChange("speechRate", value)}
                  min={0.5}
                  max={2}
                  step={0.1}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Speech Pitch: {settings.speechPitch.toFixed(1)}</label>
                <Slider
                  value={[settings.speechPitch]}
                  onValueChange={([value]) => handleSettingChange("speechPitch", value)}
                  min={0.5}
                  max={2}
                  step={0.1}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Volume: {Math.round(settings.speechVolume * 100)}%</label>
                <Slider
                  value={[settings.speechVolume]}
                  onValueChange={([value]) => handleSettingChange("speechVolume", value)}
                  min={0}
                  max={1}
                  step={0.1}
                />
              </div>
            </div>

            {/* Recognition Settings */}
            <div className="space-y-4">
              <h3 className="font-medium">Voice Recognition</h3>

              <div className="space-y-2">
                <label className="text-sm font-medium">Language</label>
                <Select value={settings.language} onValueChange={(value) => handleSettingChange("language", value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en-US">English (US)</SelectItem>
                    <SelectItem value="en-GB">English (UK)</SelectItem>
                    <SelectItem value="en-NG">English (Nigeria)</SelectItem>
                    <SelectItem value="ha-NG">Hausa (Nigeria)</SelectItem>
                    <SelectItem value="ig-NG">Igbo (Nigeria)</SelectItem>
                    <SelectItem value="yo-NG">Yoruba (Nigeria)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Auto-read content</label>
                <Switch
                  checked={settings.autoRead}
                  onCheckedChange={(checked) => handleSettingChange("autoRead", checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Confirm commands</label>
                <Switch
                  checked={settings.confirmCommands}
                  onCheckedChange={(checked) => handleSettingChange("confirmCommands", checked)}
                />
              </div>
            </div>

            {/* Test Buttons */}
            <div className="space-y-2">
              <h3 className="font-medium">Test Voice</h3>
              <div className="flex gap-2">
                <Button
                  onClick={() => speak("This is a test of the speech synthesis system.")}
                  variant="outline"
                  size="sm"
                >
                  Test Speech
                </Button>
                <Button onClick={speakHelp} variant="outline" size="sm">
                  Speak Commands
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Commands Reference */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Voice Commands</CardTitle>
          <CardDescription>Common commands you can use during study sessions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium mb-2">Navigation</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>"Next card" - Move to next flashcard</li>
                <li>"Previous card" - Go back to previous card</li>
                <li>"Flip card" - Show answer side</li>
                <li>"Show answer" - Reveal quiz answer</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Study Actions</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>"Mark correct" - Mark answer as correct</li>
                <li>"Mark incorrect" - Mark answer as wrong</li>
                <li>"Flag this" - Flag current item</li>
                <li>"Repeat" - Read content again</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Quiz Options</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>"Option A" - Select answer A</li>
                <li>"Option B" - Select answer B</li>
                <li>"Option C" - Select answer C</li>
                <li>"Option D" - Select answer D</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">Playback Control</h4>
              <ul className="space-y-1 text-muted-foreground">
                <li>"Pause reading" - Stop speech</li>
                <li>"Resume reading" - Continue speech</li>
                <li>"Speak slower" - Reduce speech rate</li>
                <li>"Speak faster" - Increase speech rate</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
