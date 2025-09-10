"use client"

import { useState, useEffect, useCallback } from "react"
import type { SpeechRecognition } from "web-speech-api"

interface VoiceCommand {
  command: string
  action: () => void
  description: string
}

interface UseVoiceCommandsProps {
  commands: VoiceCommand[]
  isEnabled?: boolean
  language?: string
}

export function useVoiceCommands({ commands, isEnabled = true, language = "en-US" }: UseVoiceCommandsProps) {
  const [isListening, setIsListening] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      if (SpeechRecognition) {
        setIsSupported(true)
        const recognitionInstance = new SpeechRecognition()
        recognitionInstance.continuous = true
        recognitionInstance.interimResults = true
        recognitionInstance.lang = language

        recognitionInstance.onresult = (event) => {
          let finalTranscript = ""
          for (let i = event.resultIndex; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript
            }
          }

          if (finalTranscript) {
            setTranscript(finalTranscript.toLowerCase().trim())
            processCommand(finalTranscript.toLowerCase().trim())
          }
        }

        recognitionInstance.onerror = (event) => {
          console.error("Speech recognition error:", event.error)
          setIsListening(false)
        }

        recognitionInstance.onend = () => {
          setIsListening(false)
        }

        setRecognition(recognitionInstance)
      }
    }
  }, [language])

  const processCommand = useCallback(
    (spokenText: string) => {
      const matchedCommand = commands.find(
        (cmd) => spokenText.includes(cmd.command.toLowerCase()) || cmd.command.toLowerCase().includes(spokenText),
      )

      if (matchedCommand) {
        matchedCommand.action()
        setTranscript("")
      }
    },
    [commands],
  )

  const startListening = useCallback(() => {
    if (recognition && isSupported && isEnabled) {
      setIsListening(true)
      recognition.start()
    }
  }, [recognition, isSupported, isEnabled])

  const stopListening = useCallback(() => {
    if (recognition && isListening) {
      recognition.stop()
      setIsListening(false)
    }
  }, [recognition, isListening])

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }, [isListening, startListening, stopListening])

  return {
    isListening,
    isSupported,
    transcript,
    startListening,
    stopListening,
    toggleListening,
  }
}

// Extend Window interface for TypeScript
declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognition
    webkitSpeechRecognition: typeof SpeechRecognition
  }
}
