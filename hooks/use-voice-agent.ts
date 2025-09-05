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
  onConversationResponse?: (data: { response: string; extractedData: any; isComplete: boolean; userConfirmed?: boolean; nextPrompt?: string }) => void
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
      
      // Fallback to simple pattern matching if GPT fails
      return fallbackPatternMatching(transcript)
    }
  }, [profile, pii, gaps])

  const fallbackPatternMatching = useCallback((transcript: string) => {
    const lowerText = transcript.toLowerCase()
    const extractedData: any = {}
    
    // Check for confirmation phrases
    const confirmationPhrases = [
      "ok let us move forward", "details are correct", "proceed", "continue", 
      "that's right", "correct", "yes", "okay", "let's go", "move forward"
    ]
    const isConfirmation = confirmationPhrases.some(phrase => lowerText.includes(phrase))
    
    // Simple pattern matching as fallback
    if (lowerText.includes("name is") || lowerText.includes("full name is")) {
      const nameMatch = transcript.match(/(?:full )?name is ([a-zA-Z\s]+)/i)
      if (nameMatch) {
        extractedData.name = nameMatch[1].trim()
      }
    }
    
    if (lowerText.includes("mother") && (lowerText.includes("maiden") || lowerText.includes("name"))) {
      const motherMatch = transcript.match(/(?:mother'?s? (?:maiden )?name is|mother'?s? name is) ([a-zA-Z\s]+)/i)
      if (motherMatch) {
        extractedData.mothersMaidenName = motherMatch[1].trim()
      }
    }
    
    const hasExtractedData = Object.keys(extractedData).length > 0
    const isComplete = gaps.every(gap => 
      (gap === "name" && extractedData.name) || 
      (gap === "mothersMaidenName" && extractedData.mothersMaidenName)
    )
    
    if (isConfirmation && isComplete) {
      return {
        response: "Excellent! All details confirmed. Let's proceed to the background checks.",
        extractedData: {},
        isComplete: true,
        userConfirmed: true,
        nextPrompt: null
      }
    }
    
    return {
      response: hasExtractedData 
        ? `I got that information. ${isComplete ? "Please review the details and confirm if everything looks correct." : "I still need more information."}`
        : "I didn't catch that clearly. Could you please repeat?",
      extractedData,
      isComplete,
      userConfirmed: false,
      nextPrompt: isComplete ? "Please confirm by saying 'ok let us move forward' or 'details are correct'." : "Please provide the missing information."
    }
  }, [gaps])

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

          // Check if all fields are complete AND user has confirmed
          setTimeout(() => {
            computeGaps()
            const currentGaps = useSessionStore.getState().gaps
            if (currentGaps.length === 0 && gptResponse.userConfirmed) {
              audioManager.playChime("advance")
              config.onPageComplete?.("capture")
            }
          }, 100)
        } catch (error) {
          console.error("[v0] Failed to process audio:", error)
          
          // Provide user feedback for API errors
          const errorMessage = error instanceof Error ? error.message : "Unknown error"
          if (errorMessage.includes("timeout") || errorMessage.includes("fetch failed")) {
            config.onConversationResponse?.({
              response: "I'm having trouble connecting to the server. Please try again in a moment.",
              extractedData: {},
              isComplete: false,
              nextPrompt: "Could you please repeat what you said?"
            })
          } else {
            config.onConversationResponse?.({
              response: "I had trouble processing that. Could you please try again?",
              extractedData: {},
              isComplete: false,
              nextPrompt: "Please repeat your information."
            })
          }
        }
      }

      mediaRecorder.start()
      setIsListening(true)
      setIsConnected(true)

      console.log("[v0] Started recording for Whisper transcription")

      // Remove auto-stop timeout - let user control when to stop
      // recordingTimeoutRef.current = setTimeout(() => {
      //   if (mediaRecorderRef.current?.state === "recording") {
      //     mediaRecorderRef.current.stop()
      //     setTimeout(() => {
      //       if (isListening) {
      //         startRecording()
      //       }
      //     }, 100)
      //   }
      // }, 5000)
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
