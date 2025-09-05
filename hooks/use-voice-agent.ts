"use client"

import { useCallback, useRef, useState, useEffect } from "react"
import { useSessionStore } from "@/lib/store"
import { validators } from "@/lib/validation"
import { audioManager } from "@/lib/audio"

export interface VoiceAgentConfig {
  onTranscriptDelta?: (data: { fieldGuess?: string; tokens: string }) => void
  onFieldLock?: (data: { fieldId: string; value: string; confidence: number; source: string }) => void
  onPageComplete?: (stepId: string) => void
  onBargeIn?: () => void
  onConversationResponse?: (data: { response: string; extractedData: any; isComplete: boolean; nextPrompt?: string }) => void
}

export function useVoiceAgent(config: VoiceAgentConfig = {}) {
  const [isListening, setIsListening] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const [transcript, setTranscript] = useState("")

  const { updateProfile, updatePII, setProvenance, computeGaps, gaps, profile, pii } = useSessionStore()

  const wsRef = useRef<WebSocket | null>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const mediaStreamRef = useRef<MediaStream | null>(null)
  const recognitionRef = useRef<any | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const recordingTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const transcribeWithWhisper = useCallback(async (audioBlob: Blob) => {
    try {
      const formData = new FormData()
      formData.append("audio", audioBlob, "recording.webm")

      const response = await fetch("/api/whisper", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Transcription failed")
      }

      const result = await response.json()
      return result.text
    } catch (error) {
      console.error("[v0] Whisper transcription error:", error)
      throw error
    }
  }, [])

  const processConversationWithGPT = useCallback(async (transcript: string) => {
    try {
      const currentProfile = {
        name: profile.name,
        dob: profile.dob,
        mothersMaidenName: profile.mothersMaidenName,
        pan: pii.pan,
      }

      const response = await fetch("/api/conversation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcript,
          currentProfile,
          missingFields: gaps,
        }),
      })

      if (!response.ok) {
        throw new Error("Conversation processing failed")
      }

      const result = await response.json()
      return result
    } catch (error) {
      console.error("[v0] GPT conversation error:", error)
      throw error
    }
  }, [profile, pii, gaps])

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      })

      mediaStreamRef.current = stream
      audioChunksRef.current = []

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      })
      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" })

        try {
          const transcribedText = await transcribeWithWhisper(audioBlob)
          setTranscript(transcribedText)

          config.onTranscriptDelta?.({
            tokens: transcribedText,
            fieldGuess: guessFieldFromText(transcribedText),
          })

          // Process with GPT for intelligent conversation handling
          const gptResponse = await processConversationWithGPT(transcribedText)
          
          // Handle the GPT response - update all extracted fields at once
          if (gptResponse.extractedData) {
            const extractedData = gptResponse.extractedData
            const profileUpdates: any = {}
            const provenanceUpdates: any = {}
            
            // Collect all updates
            if (extractedData.name) {
              profileUpdates.name = extractedData.name
              provenanceUpdates.name = "Voice"
              config.onFieldLock?.({
                fieldId: "name",
                value: extractedData.name,
                confidence: 0.95,
                source: "Voice",
              })
            }
            
            if (extractedData.mothersMaidenName) {
              profileUpdates.mothersMaidenName = extractedData.mothersMaidenName
              provenanceUpdates.mothersMaidenName = "Voice"
              config.onFieldLock?.({
                fieldId: "mothersMaidenName",
                value: extractedData.mothersMaidenName,
                confidence: 0.95,
                source: "Voice",
              })
            }
            
            // Update profile with all changes at once
            if (Object.keys(profileUpdates).length > 0) {
              updateProfile(profileUpdates)
            }
            
            // Update provenance for all fields
            Object.entries(provenanceUpdates).forEach(([field, source]) => {
              setProvenance(field, source as any)
            })
          }

          // Send conversation response to the UI
          config.onConversationResponse?.(gptResponse)

          // Play confirmation sound
          audioManager.playChime("lock")

          // Check if all fields are complete
          setTimeout(() => {
            computeGaps()
            const currentGaps = useSessionStore.getState().gaps
            if (currentGaps.length === 0) {
              audioManager.playChime("advance")
              config.onPageComplete?.("capture")
            }
          }, 100)
        } catch (error) {
          console.error("[v0] Failed to process audio:", error)
        }
      }

      mediaRecorder.start()
      setIsListening(true)
      setIsConnected(true)

      console.log("[v0] Started recording for Whisper transcription")

      recordingTimeoutRef.current = setTimeout(() => {
        if (mediaRecorderRef.current?.state === "recording") {
          mediaRecorderRef.current.stop()
          setTimeout(() => {
            if (isListening) {
              startRecording()
            }
          }, 100)
        }
      }, 5000)
    } catch (error) {
      console.error("[v0] Failed to start recording:", error)
      setIsListening(false)
      setIsConnected(false)
    }
  }, [transcribeWithWhisper, config, isListening])

  const start = useCallback(async () => {
    console.log("[v0] Starting Whisper API voice recognition")
    await startRecording()
  }, [startRecording])

  const stop = useCallback(() => {
    if (recordingTimeoutRef.current) {
      clearTimeout(recordingTimeoutRef.current)
      recordingTimeoutRef.current = null
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop()
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop())
      mediaStreamRef.current = null
    }

    mediaRecorderRef.current = null
    setIsListening(false)
    setIsConnected(false)
    console.log("[v0] Stopped Whisper recording")
  }, [])

  const speak = useCallback(async (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9
      utterance.pitch = 1
      speechSynthesis.speak(utterance)
    } else {
      console.warn("[v0] Speech synthesis not supported in this browser")
    }
  }, [])


  const guessFieldFromText = (text: string): string | undefined => {
    const lowerText = text.toLowerCase()

    if (lowerText.includes("pan") || /[A-Z]{5}[0-9]{4}[A-Z]/.test(text)) {
      return "pan"
    }
    if (lowerText.includes("mother") && (lowerText.includes("maiden") || lowerText.includes("name"))) {
      return "mothersMaidenName"
    }
    if (lowerText.includes("name")) {
      return "name"
    }
    if (lowerText.includes("address") || lowerText.includes("live")) {
      return "address"
    }
    if (lowerText.includes("date") || lowerText.includes("birth") || lowerText.includes("dob")) {
      return "dob"
    }

    return undefined
  }

  useEffect(() => {
    return () => {
      stop()
    }
  }, [stop])

  return {
    isListening,
    isConnected,
    transcript,
    start,
    stop,
    speak,
  }
}
