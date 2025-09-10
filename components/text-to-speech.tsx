"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Volume2, VolumeX, Pause, Play, SkipForward, SkipBack } from "lucide-react"

interface TextToSpeechProps {
  text: string
  autoPlay?: boolean
  onComplete?: () => void
}

export function TextToSpeech({ text, autoPlay = false, onComplete }: TextToSpeechProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [selectedVoice, setSelectedVoice] = useState<string>("")
  const [rate, setRate] = useState([1])
  const [pitch, setPitch] = useState([1])
  const [volume, setVolume] = useState([0.8])
  const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null)

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = speechSynthesis.getVoices()
      setVoices(availableVoices)

      // Try to find an English voice as default
      const englishVoice = availableVoices.find(
        (voice) => voice.lang.startsWith("en") || voice.name.toLowerCase().includes("english"),
      )
      if (englishVoice) {
        setSelectedVoice(englishVoice.name)
      }
    }

    loadVoices()
    speechSynthesis.addEventListener("voiceschanged", loadVoices)

    return () => {
      speechSynthesis.removeEventListener("voiceschanged", loadVoices)
    }
  }, [])

  useEffect(() => {
    if (autoPlay && text) {
      handlePlay()
    }
  }, [text, autoPlay])

  const createUtterance = (textToSpeak: string) => {
    const newUtterance = new SpeechSynthesisUtterance(textToSpeak)

    const voice = voices.find((v) => v.name === selectedVoice)
    if (voice) {
      newUtterance.voice = voice
    }

    newUtterance.rate = rate[0]
    newUtterance.pitch = pitch[0]
    newUtterance.volume = volume[0]

    newUtterance.onstart = () => {
      setIsPlaying(true)
      setIsPaused(false)
    }

    newUtterance.onend = () => {
      setIsPlaying(false)
      setIsPaused(false)
      onComplete?.()
    }

    newUtterance.onerror = () => {
      setIsPlaying(false)
      setIsPaused(false)
    }

    return newUtterance
  }

  const handlePlay = () => {
    if (isPaused) {
      speechSynthesis.resume()
      setIsPaused(false)
      setIsPlaying(true)
    } else {
      speechSynthesis.cancel()
      const newUtterance = createUtterance(text)
      setUtterance(newUtterance)
      speechSynthesis.speak(newUtterance)
    }
  }

  const handlePause = () => {
    if (isPlaying) {
      speechSynthesis.pause()
      setIsPaused(true)
      setIsPlaying(false)
    }
  }

  const handleStop = () => {
    speechSynthesis.cancel()
    setIsPlaying(false)
    setIsPaused(false)
  }

  const handleSpeedChange = (sentences: string[], direction: "forward" | "backward") => {
    // This would implement sentence-by-sentence navigation
    // For now, we'll just restart from beginning or skip to end
    if (direction === "forward") {
      handleStop()
      onComplete?.()
    } else {
      handlePlay()
    }
  }

  if (!text) {
    return null
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Volume2 className="h-5 w-5" />
          Text-to-Speech
        </CardTitle>
        <CardDescription>Listen to your study content</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Playback Controls */}
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" onClick={() => handleSpeedChange([], "backward")} disabled={!text}>
            <SkipBack className="h-4 w-4" />
          </Button>

          {isPlaying ? (
            <Button onClick={handlePause} size="sm">
              <Pause className="h-4 w-4 mr-2" />
              Pause
            </Button>
          ) : (
            <Button onClick={handlePlay} disabled={!text} size="sm">
              <Play className="h-4 w-4 mr-2" />
              {isPaused ? "Resume" : "Play"}
            </Button>
          )}

          <Button variant="outline" size="sm" onClick={handleStop} disabled={!isPlaying && !isPaused}>
            <VolumeX className="h-4 w-4" />
          </Button>

          <Button variant="outline" size="sm" onClick={() => handleSpeedChange([], "forward")} disabled={!text}>
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>

        {/* Voice Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Voice</label>
          <Select value={selectedVoice} onValueChange={setSelectedVoice}>
            <SelectTrigger>
              <SelectValue placeholder="Select a voice" />
            </SelectTrigger>
            <SelectContent>
              {voices.map((voice) => (
                <SelectItem key={voice.name} value={voice.name}>
                  {voice.name} ({voice.lang})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Audio Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Speed: {rate[0]}x</label>
            <Slider value={rate} onValueChange={setRate} min={0.5} max={2} step={0.1} className="w-full" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Pitch: {pitch[0]}</label>
            <Slider value={pitch} onValueChange={setPitch} min={0.5} max={2} step={0.1} className="w-full" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Volume: {Math.round(volume[0] * 100)}%</label>
            <Slider value={volume} onValueChange={setVolume} min={0} max={1} step={0.1} className="w-full" />
          </div>
        </div>

        {/* Current Text Preview */}
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700 line-clamp-3">{text}</p>
        </div>
      </CardContent>
    </Card>
  )
}
