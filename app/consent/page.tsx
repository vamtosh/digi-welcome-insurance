"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useSessionStore } from "@/lib/store"
import { useVoiceAgent } from "@/hooks/use-voice-agent"
import { analytics } from "@/lib/analytics"
import { Mic, MicOff, Shield, Database, Building2 } from "lucide-react"

export default function ConsentPage() {
  const router = useRouter()
  const { setConsent } = useSessionStore()
  const [isProcessing, setIsProcessing] = useState(false)
  const [hasGivenConsent, setHasGivenConsent] = useState(false)

  const voiceAgent = useVoiceAgent({
    onTranscriptDelta: ({ tokens }) => {
      const lowerTokens = tokens.toLowerCase()
      if (lowerTokens.includes("consent") || lowerTokens.includes("agree") || lowerTokens.includes("yes")) {
        handleConsent()
      }
    },
  })

  useEffect(() => {
    // Speak the initial message without starting recording
    voiceAgent.speak(
      "Good afternoon Rajesh. I'll get your card ready. Shall I fetch your details for you? Please say 'I consent' or click the button below.",
    )

    return () => {
      voiceAgent.stop()
    }
  }, [])

  const handleConsent = async () => {
    if (hasGivenConsent) return

    setHasGivenConsent(true)
    setIsProcessing(true)

    setConsent("dataPull", true)
    analytics("consent_given")

    voiceAgent.speak("Thank you. I'll now fetch your details from our trusted partners.")

    // Navigate to pull page after brief delay
    setTimeout(() => {
      router.push("/pull")
    }, 1500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full"></div>
            </div>
          </div>
          <CardTitle className="text-2xl font-semibold text-gray-900">Good afternoon Rajesh</CardTitle>
          <p className="text-gray-600 text-balance">I'll get your card ready. Shall I fetch your details for you?</p>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Data Source Logos */}
          <div className="grid grid-cols-3 gap-4">
            <div className="flex flex-col items-center space-y-2 p-4 bg-white/60 rounded-lg border border-gray-200">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center">
                <Database className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs font-medium text-gray-700">DigiLocker</span>
              <Badge variant="secondary" className="text-xs">
                Identity
              </Badge>
            </div>

            <div className="flex flex-col items-center space-y-2 p-4 bg-white/60 rounded-lg border border-gray-200">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs font-medium text-gray-700">CKYC</span>
              <Badge variant="secondary" className="text-xs">
                KYC Data
              </Badge>
            </div>

            <div className="flex flex-col items-center space-y-2 p-4 bg-white/60 rounded-lg border border-gray-200">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-600 to-orange-700 rounded-lg flex items-center justify-center">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs font-medium text-gray-700">Account Aggregator</span>
              <Badge variant="secondary" className="text-xs">
                Income
              </Badge>
            </div>
          </div>

          {/* Security Notice */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <Shield className="w-5 h-5 text-green-600 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-green-800">Secure & Encrypted</p>
                <p className="text-xs text-green-700">
                  All data is fetched using bank-grade security and stored with 256-bit encryption.
                </p>
              </div>
            </div>
          </div>

          {/* Voice Controls */}
          <div className="space-y-3">
            <div className="flex items-center justify-center space-x-3 py-2">
              <div
                className={`w-3 h-3 rounded-full ${voiceAgent.isListening ? "bg-green-500 animate-pulse" : "bg-gray-300"}`}
              />
              <span className="text-sm text-gray-600">
                {voiceAgent.isListening ? "Listening for your consent..." : "Voice ready"}
              </span>
              {voiceAgent.isListening ? (
                <Mic className="w-4 h-4 text-green-600" />
              ) : (
                <MicOff className="w-4 h-4 text-gray-400" />
              )}
            </div>
            
            <Button
              onClick={() => {
                if (voiceAgent.isListening) {
                  voiceAgent.stop()
                } else {
                  voiceAgent.start()
                }
              }}
              variant="outline"
              className="w-full"
            >
              {voiceAgent.isListening ? (
                <>
                  <MicOff className="w-4 h-4 mr-2" />
                  Stop Listening
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 mr-2" />
                  Start Voice Consent
                </>
              )}
            </Button>
          </div>

          {/* Consent Button */}
          <Button
            onClick={handleConsent}
            disabled={isProcessing || hasGivenConsent}
            className="w-full h-12 text-lg font-medium !bg-gradient-to-r !from-blue-600 !to-indigo-600 hover:!from-blue-700 hover:!to-indigo-700 disabled:opacity-50 !text-white"
          >
            {isProcessing ? "Processing..." : hasGivenConsent ? "Consent Given ✓" : "Yes, continue"}
          </Button>

          <p className="text-xs text-gray-500 text-center">
            You can also say "I consent" to continue with voice commands.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
