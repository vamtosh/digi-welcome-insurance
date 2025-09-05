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
}

export function useVoiceAgent(config: VoiceAgentConfig = {}) {
  const [isListening, setIsListening] = useState(false)
  const [isConnected, setIsConnected] = useState(false)
  const [transcript, setTranscript] = useState("")

  const { updateProfile, updatePII, setProvenance, computeGaps, gaps } = useSessionStore()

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

          processTranscript(transcribedText)
        } catch (error) {
          console.error("[v0] Failed to transcribe audio:", error)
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

  const processTranscript = useCallback(
    (text: string) => {
      const lowerText = text.toLowerCase()

      const panMatch = text.match(/[A-Z]{5}[0-9]{4}[A-Z]/g)
      if (panMatch && validators.pan(panMatch[0])) {
        updatePII({ pan: panMatch[0] })
        setProvenance("pan", "Voice")
        config.onFieldLock?.({
          fieldId: "pan",
          value: panMatch[0],
          confidence: 0.95,
          source: "Voice",
        })
        audioManager.playChime("lock")
      }

      if (lowerText.includes("my name is") || lowerText.includes("name is")) {
        const nameMatch = text.match(/(?:my )?name is ([a-zA-Z\s]+)/i)
        if (nameMatch && validators.name(nameMatch[1].trim())) {
          const name = nameMatch[1].trim()
          // Check if this looks like only a first name (single word)
          const nameParts = name.split(/\s+/)
          if (nameParts.length === 1) {
            // Only first name provided, store as firstName and ask for last name
            updateProfile({ firstName: name })
            setProvenance("firstName", "Voice")
            config.onFieldLock?.({
              fieldId: "firstName",
              value: name,
              confidence: 0.9,
              source: "Voice",
            })
            // Ask for last name
            setTimeout(() => {
              speak("I have your first name. Could you please provide your last name or surname?")
            }, 1000)
          } else {
            // Full name provided
            updateProfile({ name })
            setProvenance("name", "Voice")
            config.onFieldLock?.({
              fieldId: "name",
              value: name,
              confidence: 0.9,
              source: "Voice",
            })
          }
          audioManager.playChime("lock")
        }
      }

      // Handle last name specifically
      if (lowerText.includes("last name is") || lowerText.includes("surname is") || lowerText.includes("family name is")) {
        const lastNameMatch = text.match(/(?:last name is|surname is|family name is) ([a-zA-Z\s]+)/i)
        if (lastNameMatch && validators.name(lastNameMatch[1].trim())) {
          const lastName = lastNameMatch[1].trim()
          updateProfile({ lastName })
          setProvenance("lastName", "Voice")
          config.onFieldLock?.({
            fieldId: "lastName",
            value: lastName,
            confidence: 0.9,
            source: "Voice",
          })
          audioManager.playChime("lock")
        }
      }

      // Handle mother's maiden name
      if (lowerText.includes("mother") && (lowerText.includes("maiden") || lowerText.includes("name"))) {
        const motherNameMatch = text.match(/(?:mother'?s? (?:maiden )?name is|mother'?s? name is) ([a-zA-Z\s]+)/i)
        if (motherNameMatch && validators.name(motherNameMatch[1].trim())) {
          const mothersName = motherNameMatch[1].trim()
          updateProfile({ mothersMaidenName: mothersName })
          setProvenance("mothersMaidenName", "Voice")
          config.onFieldLock?.({
            fieldId: "mothersMaidenName",
            value: mothersName,
            confidence: 0.9,
            source: "Voice",
          })
          audioManager.playChime("lock")
        }
      }

      if (lowerText.includes("address") || lowerText.includes("live at")) {
        const addressMatch = text.match(/(?:address is|live at) (.+?)(?:\.|$)/i)
        if (addressMatch) {
          const addressText = addressMatch[1].trim()
          const pincodeMatch = addressText.match(/(\d{6})/)

          if (pincodeMatch && validators.pincode(pincodeMatch[1])) {
            const currentAddress = {
              line1: addressText.replace(pincodeMatch[1], "").trim(),
              city: "Unknown",
              state: "Unknown",
              pincode: pincodeMatch[1],
            }

            updatePII({ addresses: { current: currentAddress } })
            setProvenance("currentAddress", "Voice")
            config.onFieldLock?.({
              fieldId: "currentAddress",
              value: JSON.stringify(currentAddress),
              confidence: 0.8,
              source: "Voice",
            })
            audioManager.playChime("lock")
          }
        }
      }

      setTimeout(() => {
        computeGaps()
        const currentGaps = useSessionStore.getState().gaps
        if (currentGaps.length === 0) {
          audioManager.playChime("advance")
          config.onPageComplete?.("capture")
        }
      }, 100)
    },
    [updateProfile, updatePII, setProvenance, computeGaps, config],
  )

  const guessFieldFromText = (text: string): string | undefined => {
    const lowerText = text.toLowerCase()

    if (lowerText.includes("pan") || /[A-Z]{5}[0-9]{4}[A-Z]/.test(text)) {
      return "pan"
    }
    if (lowerText.includes("last name") || lowerText.includes("surname") || lowerText.includes("family name")) {
      return "lastName"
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
