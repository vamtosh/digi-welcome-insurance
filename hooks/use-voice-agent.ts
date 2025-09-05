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

  const { 
    updateProfile, 
    updatePII, 
    updateEmployment, 
    updatePolicy, 
    updateMedical, 
    updatePreviousInsurance,
    setProvenance, 
    computeGaps, 
    gaps, 
    profile, 
    pii, 
    employment, 
    policy, 
    medical, 
    previousInsurance 
  } = useSessionStore()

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
      const currentData = {
        profile: {
          name: profile.name,
          dob: profile.dob,
          gender: profile.gender,
          maritalStatus: profile.maritalStatus,
          nationality: profile.nationality,
          mothersMaidenName: profile.mothersMaidenName,
        },
        pii: {
          pan: pii.pan,
          aadhaar: pii.aadhaar,
          phone: pii.contact.phone,
          email: pii.contact.email,
        },
        employment: {
          occupation: employment.occupation,
          employerName: employment.employerName,
          annualIncome: employment.annualIncome,
        },
        policy: {
          policyType: policy.policyType,
          sumInsured: policy.sumInsured,
          policyTerm: policy.policyTerm,
          nominee: policy.nominee,
        },
        medical: {
          height: medical.height,
          weight: medical.weight,
          lifestyle: medical.lifestyle,
          existingConditions: medical.existingConditions,
          pastMedicalHistory: medical.pastMedicalHistory,
          familyMedicalHistory: medical.familyMedicalHistory,
          currentMedications: medical.currentMedications,
        },
        previousInsurance: {
          hasExistingCoverage: previousInsurance.hasExistingCoverage,
          existingPolicyDetails: previousInsurance.existingPolicyDetails,
          portingFromAnotherInsurer: previousInsurance.portingFromAnotherInsurer,
          previousInsurer: previousInsurance.previousInsurer,
        },
      }

      const response = await fetch("/api/conversation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcript,
          currentData,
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
  }, [profile, pii, employment, policy, medical, previousInsurance, gaps])

  const fallbackPatternMatching = useCallback((transcript: string) => {
    const lowerText = transcript.toLowerCase()
    const extractedData: any = {}
    
    // Check for confirmation phrases
    const confirmationPhrases = [
      "ok let us move forward", "details are correct", "proceed", "continue", 
      "that's right", "correct", "yes", "okay", "let's go", "move forward"
    ]
    const isConfirmation = confirmationPhrases.some(phrase => lowerText.includes(phrase))
    
    // Enhanced pattern matching for health insurance fields
    if (lowerText.includes("mother") && (lowerText.includes("maiden") || lowerText.includes("name"))) {
      const motherMatch = transcript.match(/(?:mother'?s? (?:maiden )?name is|mother'?s? name is) ([a-zA-Z\s]+)/i)
      if (motherMatch) {
        extractedData.profile = { mothersMaidenName: motherMatch[1].trim() }
      }
    }
    
    if (lowerText.includes("nominee") && lowerText.includes("name")) {
      const nomineeMatch = transcript.match(/(?:nominee name is|nominee is) ([a-zA-Z\s]+)/i)
      if (nomineeMatch) {
        extractedData.policy = { 
          nominee: { name: nomineeMatch[1].trim() }
        }
      }
    }
    
    // Check if we extracted the missing fields
    const hasExtractedData = Object.keys(extractedData).length > 0
    const extractedMothersName = extractedData.profile?.mothersMaidenName
    const extractedNomineeName = extractedData.policy?.nominee?.name
    
    // Check if all gaps are now filled
    const remainingGaps = gaps.filter(gap => 
      !(gap === "mothersMaidenName" && extractedMothersName) &&
      !(gap === "nomineeName" && extractedNomineeName)
    )
    const isComplete = remainingGaps.length === 0
    
    if (isConfirmation && isComplete) {
      return {
        response: "Excellent! All details confirmed. Let's proceed to the background checks.",
        extractedData: {},
        isComplete: true,
        userConfirmed: true,
        nextPrompt: null
      }
    }
    
    if (hasExtractedData) {
      let response = "Great! I've captured that information. "
      if (extractedMothersName) response += `I got your mother's maiden name as ${extractedMothersName}. `
      if (extractedNomineeName) response += `I got your nominee name as ${extractedNomineeName}. `
      
      if (isComplete) {
        response += "All required information is now complete. Please confirm by saying 'ok let us move forward' or 'details are correct'."
      } else {
        response += "I still need some more information to complete your application."
      }
      
      return {
        response,
        extractedData,
        isComplete,
        userConfirmed: false,
        nextPrompt: isComplete ? "Please confirm by saying 'ok let us move forward' or 'details are correct'." : "Please provide the remaining missing information."
      }
    }
    
    return {
      response: "I didn't catch that clearly. Could you please repeat?",
      extractedData: {},
      isComplete: false,
      userConfirmed: false,
      nextPrompt: "Please provide the missing information."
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
            const provenanceUpdates: any = {}
            
            console.log("[v0] Extracted data:", extractedData)
            
            // Update Profile data
            if (extractedData.profile) {
              console.log("[v0] Updating profile:", extractedData.profile)
              updateProfile(extractedData.profile)
              Object.keys(extractedData.profile).forEach(field => {
                provenanceUpdates[field] = "Voice"
                config.onFieldLock?.({
                  fieldId: field,
                  value: extractedData.profile[field],
                  confidence: 0.95,
                  source: "Voice",
                })
              })
            }
            
            // Update PII data
            if (extractedData.pii) {
              updatePII(extractedData.pii)
              Object.keys(extractedData.pii).forEach(field => {
                provenanceUpdates[field] = "Voice"
                config.onFieldLock?.({
                  fieldId: field,
                  value: extractedData.pii[field],
                  confidence: 0.95,
                  source: "Voice",
                })
              })
            }
            
            // Update Employment data
            if (extractedData.employment) {
              updateEmployment(extractedData.employment)
              Object.keys(extractedData.employment).forEach(field => {
                provenanceUpdates[field] = "Voice"
                config.onFieldLock?.({
                  fieldId: field,
                  value: extractedData.employment[field],
                  confidence: 0.95,
                  source: "Voice",
                })
              })
            }
            
            // Update Policy data
            if (extractedData.policy) {
              console.log("[v0] Updating policy:", extractedData.policy)
              updatePolicy(extractedData.policy)
              Object.keys(extractedData.policy).forEach(field => {
                provenanceUpdates[field] = "Voice"
                config.onFieldLock?.({
                  fieldId: field,
                  value: extractedData.policy[field],
                  confidence: 0.95,
                  source: "Voice",
                })
              })
            }
            
            // Update Medical data
            if (extractedData.medical) {
              updateMedical(extractedData.medical)
              Object.keys(extractedData.medical).forEach(field => {
                provenanceUpdates[field] = "Voice"
                config.onFieldLock?.({
                  fieldId: field,
                  value: extractedData.medical[field],
                  confidence: 0.95,
                  source: "Voice",
                })
              })
            }
            
            // Update Previous Insurance data
            if (extractedData.previousInsurance) {
              updatePreviousInsurance(extractedData.previousInsurance)
              Object.keys(extractedData.previousInsurance).forEach(field => {
                provenanceUpdates[field] = "Voice"
                config.onFieldLock?.({
                  fieldId: field,
                  value: extractedData.previousInsurance[field],
                  confidence: 0.95,
                  source: "Voice",
                })
              })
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

    // Personal Information
    if (lowerText.includes("name") && !lowerText.includes("mother")) {
      return "name"
    }
    if (lowerText.includes("mother") && (lowerText.includes("maiden") || lowerText.includes("name"))) {
      return "mothersMaidenName"
    }
    if (lowerText.includes("date") || lowerText.includes("birth") || lowerText.includes("dob")) {
      return "dob"
    }
    if (lowerText.includes("gender") || lowerText.includes("male") || lowerText.includes("female")) {
      return "gender"
    }
    if (lowerText.includes("married") || lowerText.includes("single") || lowerText.includes("marital")) {
      return "maritalStatus"
    }
    if (lowerText.includes("nationality") || lowerText.includes("citizen")) {
      return "nationality"
    }

    // Contact & Identity
    if (lowerText.includes("pan") || /[A-Z]{5}[0-9]{4}[A-Z]/.test(text)) {
      return "pan"
    }
    if (lowerText.includes("aadhaar") || lowerText.includes("aadhar")) {
      return "aadhaar"
    }
    if (lowerText.includes("phone") || lowerText.includes("mobile") || lowerText.includes("number")) {
      return "phone"
    }
    if (lowerText.includes("email") || lowerText.includes("@")) {
      return "email"
    }
    if (lowerText.includes("address") || lowerText.includes("live")) {
      return "address"
    }

    // Employment
    if (lowerText.includes("occupation") || lowerText.includes("job") || lowerText.includes("work")) {
      return "occupation"
    }
    if (lowerText.includes("employer") || lowerText.includes("company")) {
      return "employerName"
    }
    if (lowerText.includes("income") || lowerText.includes("salary")) {
      return "annualIncome"
    }

    // Policy Details
    if (lowerText.includes("policy") || lowerText.includes("coverage")) {
      return "policyType"
    }
    if (lowerText.includes("sum insured") || lowerText.includes("coverage amount")) {
      return "sumInsured"
    }
    if (lowerText.includes("nominee")) {
      return "nominee"
    }

    // Medical Information
    if (lowerText.includes("height")) {
      return "height"
    }
    if (lowerText.includes("weight")) {
      return "weight"
    }
    if (lowerText.includes("smoking") || lowerText.includes("smoke")) {
      return "smoking"
    }
    if (lowerText.includes("alcohol") || lowerText.includes("drinking")) {
      return "alcohol"
    }
    if (lowerText.includes("exercise") || lowerText.includes("fitness")) {
      return "exercise"
    }
    if (lowerText.includes("medical") || lowerText.includes("condition") || lowerText.includes("disease")) {
      return "medicalConditions"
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
