"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSessionStore } from "@/lib/store"
import { useVoiceAgent } from "@/hooks/use-voice-agent"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Mic, MicOff, CheckCircle, AlertCircle, User, CreditCard, MapPin, Calendar, Volume2, Heart, UserCheck, Phone, Shield } from "lucide-react"

interface FieldState {
  id: string
  label: string
  value: string
  source?: string
  confidence?: number
  isComplete: boolean
  icon: React.ReactNode
}

export default function VoiceCapturePage() {
  const router = useRouter()
  const { 
    profile, 
    pii, 
    employment, 
    policy, 
    medical, 
    previousInsurance,
    provenance, 
    gaps, 
    computeGaps, 
    updateProfile, 
    updatePII, 
    updateEmployment, 
    updatePolicy, 
    updateMedical, 
    updatePreviousInsurance,
    setProvenance 
  } = useSessionStore()

  const [currentField, setCurrentField] = useState<string | null>(null)
  const [transcript, setTranscript] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [conversationResponse, setConversationResponse] = useState<string>("")
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false)
  const [conversationHistory, setConversationHistory] = useState<Array<{user: string, assistant: string, timestamp: Date}>>([])

  const { isListening, isConnected, start, stop, speak } = useVoiceAgent({
    onTranscriptDelta: ({ tokens, fieldGuess }) => {
      setTranscript(tokens)
      if (fieldGuess && !currentField) {
        setCurrentField(fieldGuess)
      }
    },
    onFieldLock: ({ fieldId, value, confidence, source }) => {
      setIsProcessing(true)
      setTimeout(() => {
        setIsProcessing(false)
        setTranscript("")
        setCurrentField(null)
      }, 1000)
    },
    onConversationResponse: ({ response, extractedData, isComplete, userConfirmed, nextPrompt }) => {
      setConversationResponse(response)
      setIsWaitingForResponse(true)
      
      // Add to conversation history
      if (transcript) {
        setConversationHistory(prev => [...prev, {
          user: transcript,
          assistant: response,
          timestamp: new Date()
        }])
      }
      
      // Speak the response
      speak(response)
      
      // If user has confirmed, show success message
      if (isComplete && userConfirmed) {
        setTimeout(() => {
          speak("Perfect! All your information has been confirmed. Let's proceed to the background checks.")
        }, 2000)
      } else if (nextPrompt && !isComplete) {
        // If there's a next prompt, speak it after a delay
        setTimeout(() => {
          speak(nextPrompt)
        }, 2000)
      } else if (isComplete && !userConfirmed) {
        // If all fields are complete but user hasn't confirmed, ask for confirmation
        setTimeout(() => {
          speak("Please review the details and confirm if everything looks correct by saying 'ok let us move forward' or 'details are correct'.")
        }, 2000)
      }
      
      // Don't auto-clear conversation - let user review and confirm
      // Only clear waiting indicator
      setTimeout(() => {
        setIsWaitingForResponse(false)
      }, 2000)
    },
    onPageComplete: () => {
      setTimeout(() => {
        router.push("/checks")
      }, 2000)
    },
  })

  const [fields, setFields] = useState<FieldState[]>([])

  useEffect(() => {
    computeGaps()
  }, [computeGaps])

  // Pre-fill form data on component mount
  useEffect(() => {
    // Personal Information
    updateProfile({
      name: "Rajesh Kumar",
      dob: "1985-03-15",
      gender: "male",
      maritalStatus: "married",
      nationality: "Indian",
      // mothersMaidenName: "" // Intentionally left empty
    })

    // Contact & Identity Information
    updatePII({
      contact: {
        phone: "9876543210",
        email: "rajesh.kumar@example.com",
      },
      pan: "ABCDE1234F",
      aadhaar: "123456789012",
      addresses: {
        current: {
          line1: "123 Tech Park, Electronic City",
          city: "Bangalore",
          state: "Karnataka",
          pincode: "560100",
        },
        permanent: {
          line1: "456 Main Street, Koramangala",
          city: "Bangalore", 
          state: "Karnataka",
          pincode: "560034",
        },
      },
    })

    // Employment Information
    updateEmployment({
      occupation: "Software Engineer",
      employerName: "TechCorp",
      annualIncome: 800000,
    })

    // Policy Details
    updatePolicy({
      policyType: "individual",
      sumInsured: 500000,
      policyTerm: 1,
      // nominee: { name: "" } // Intentionally left empty
    })

    // Medical Information
    updateMedical({
      height: 175,
      weight: 70,
      lifestyle: {
        smoking: false,
        alcohol: true,
        exercise: "moderate",
      },
      existingConditions: [],
      pastMedicalHistory: [],
      familyMedicalHistory: [],
      currentMedications: [],
      preferredHospitals: ["Apollo Hospital", "Fortis Healthcare"],
    })

    // Set provenance for all pre-filled fields
    setProvenance("name", "Voice")
    setProvenance("dob", "Voice")
    setProvenance("gender", "Voice")
    setProvenance("maritalStatus", "Voice")
    setProvenance("nationality", "Voice")
    setProvenance("phone", "Voice")
    setProvenance("email", "Voice")
    setProvenance("pan", "Voice")
    setProvenance("aadhaar", "Voice")
    setProvenance("currentAddress", "Voice")
    setProvenance("permanentAddress", "Voice")
    setProvenance("occupation", "Voice")
    setProvenance("employerName", "Voice")
    setProvenance("annualIncome", "Voice")
    setProvenance("policyType", "Voice")
    setProvenance("sumInsured", "Voice")
    setProvenance("policyTerm", "Voice")
    setProvenance("height", "Voice")
    setProvenance("weight", "Voice")
    setProvenance("smoking", "Voice")
    setProvenance("alcohol", "Voice")
    setProvenance("exercise", "Voice")

    // Recompute gaps after pre-filling
    setTimeout(() => {
      computeGaps()
    }, 100)
  }, []) // Run once on mount

  useEffect(() => {
    const fieldStates: FieldState[] = [
      // Personal Information
      {
        id: "name",
        label: "Full Name",
        value: profile.name || "",
        source: provenance.name,
        isComplete: !gaps.includes("name"),
        icon: <User className="h-4 w-4" />,
      },
      {
        id: "dob",
        label: "Date of Birth",
        value: profile.dob || "",
        source: provenance.dob,
        isComplete: !gaps.includes("dob"),
        icon: <Calendar className="h-4 w-4" />,
      },
      {
        id: "gender",
        label: "Gender",
        value: profile.gender || "",
        source: provenance.gender,
        isComplete: !gaps.includes("gender"),
        icon: <UserCheck className="h-4 w-4" />,
      },
      {
        id: "maritalStatus",
        label: "Marital Status",
        value: profile.maritalStatus || "",
        source: provenance.maritalStatus,
        isComplete: !gaps.includes("maritalStatus"),
        icon: <Heart className="h-4 w-4" />,
      },
      {
        id: "nationality",
        label: "Nationality",
        value: profile.nationality || "",
        source: provenance.nationality,
        isComplete: !gaps.includes("nationality"),
        icon: <User className="h-4 w-4" />,
      },
      {
        id: "mothersMaidenName",
        label: "Mother's Maiden Name",
        value: profile.mothersMaidenName || "",
        source: provenance.mothersMaidenName,
        isComplete: !gaps.includes("mothersMaidenName"),
        icon: <Heart className="h-4 w-4" />,
      },
      
      // Contact & Identity
      {
        id: "phone",
        label: "Phone Number",
        value: pii.contact.phone || "",
        source: provenance.phone,
        isComplete: !gaps.includes("phone"),
        icon: <Phone className="h-4 w-4" />,
      },
      {
        id: "email",
        label: "Email Address",
        value: pii.contact.email || "",
        source: provenance.email,
        isComplete: !gaps.includes("email"),
        icon: <User className="h-4 w-4" />,
      },
      {
        id: "pan",
        label: "PAN Number",
        value: pii.pan || "",
        source: provenance.pan,
        isComplete: !gaps.includes("pan"),
        icon: <CreditCard className="h-4 w-4" />,
      },
      {
        id: "aadhaar",
        label: "Aadhaar Number",
        value: pii.aadhaar || "",
        source: provenance.aadhaar,
        isComplete: !gaps.includes("aadhaar"),
        icon: <CreditCard className="h-4 w-4" />,
      },
      {
        id: "currentAddress",
        label: "Current Address",
        value: pii.addresses.current
          ? `${pii.addresses.current.line1}, ${pii.addresses.current.city}, ${pii.addresses.current.state} - ${pii.addresses.current.pincode}`
          : "",
        source: provenance.currentAddress,
        isComplete: !gaps.includes("currentAddress"),
        icon: <MapPin className="h-4 w-4" />,
      },

      // Employment
      {
        id: "occupation",
        label: "Occupation",
        value: employment.occupation || "",
        source: provenance.occupation,
        isComplete: !gaps.includes("occupation"),
        icon: <User className="h-4 w-4" />,
      },
      {
        id: "annualIncome",
        label: "Annual Income",
        value: employment.annualIncome ? `₹${employment.annualIncome.toLocaleString()}` : "",
        source: provenance.annualIncome,
        isComplete: !gaps.includes("annualIncome"),
        icon: <CreditCard className="h-4 w-4" />,
      },

      // Policy Details
      {
        id: "policyType",
        label: "Policy Type",
        value: policy.policyType || "",
        source: provenance.policyType,
        isComplete: !gaps.includes("policyType"),
        icon: <Shield className="h-4 w-4" />,
      },
      {
        id: "sumInsured",
        label: "Sum Insured",
        value: policy.sumInsured ? `₹${policy.sumInsured.toLocaleString()}` : "",
        source: provenance.sumInsured,
        isComplete: !gaps.includes("sumInsured"),
        icon: <CreditCard className="h-4 w-4" />,
      },
      {
        id: "nomineeName",
        label: "Nominee Name",
        value: policy.nominee?.name || "",
        source: provenance.nomineeName,
        isComplete: !gaps.includes("nomineeName"),
        icon: <User className="h-4 w-4" />,
      },

      // Medical Information
      {
        id: "height",
        label: "Height (cm)",
        value: medical.height ? `${medical.height} cm` : "",
        source: provenance.height,
        isComplete: !gaps.includes("height"),
        icon: <User className="h-4 w-4" />,
      },
      {
        id: "weight",
        label: "Weight (kg)",
        value: medical.weight ? `${medical.weight} kg` : "",
        source: provenance.weight,
        isComplete: !gaps.includes("weight"),
        icon: <User className="h-4 w-4" />,
      },
      {
        id: "smoking",
        label: "Smoking Status",
        value: medical.lifestyle?.smoking !== undefined ? (medical.lifestyle.smoking ? "Yes" : "No") : "",
        source: provenance.smoking,
        isComplete: !gaps.includes("smoking"),
        icon: <User className="h-4 w-4" />,
      },
      {
        id: "alcohol",
        label: "Alcohol Consumption",
        value: medical.lifestyle?.alcohol !== undefined ? (medical.lifestyle.alcohol ? "Yes" : "No") : "",
        source: provenance.alcohol,
        isComplete: !gaps.includes("alcohol"),
        icon: <User className="h-4 w-4" />,
      },
      {
        id: "exercise",
        label: "Exercise Level",
        value: medical.lifestyle?.exercise || "",
        source: provenance.exercise,
        isComplete: !gaps.includes("exercise"),
        icon: <User className="h-4 w-4" />,
      },
    ]

    setFields(fieldStates)
  }, [profile, pii, employment, policy, medical, provenance, gaps])

  const handleVoiceToggle = async () => {
    if (isListening) {
      stop()
    } else {
      await start()
      // Provide natural voice guidance
      const missingFields = fields.filter((f) => !f.isComplete)
      if (missingFields.length > 0) {
        if (missingFields.length > 1) {
          const fieldLabels = missingFields.map((f) => f.label)
          speak(`Hi! Looks like we did not get your full name from the PAN card. I need your full name and mother's maiden name. You can tell me both at once if you'd like.`)
        } else if (missingFields.some(f => f.id === "name")) {
          speak("Hi! I can see we have your first name Rajesh from your PAN card. Could you please tell me your complete full name?")
        } else if (missingFields.some(f => f.id === "mothersMaidenName")) {
          speak("Great! Now I need your mother's maiden name for verification purposes. What was your mother's maiden name?")
        }
      }
    }
  }

  const handleManualInput = (fieldId: string, value: string) => {
    switch (fieldId) {
      case "name":
        updateProfile({ name: value })
        setProvenance("name", "Voice")
        break
      case "mothersMaidenName":
        updateProfile({ mothersMaidenName: value })
        setProvenance("mothersMaidenName", "Voice")
        break
      case "dob":
        updateProfile({ dob: value })
        setProvenance("dob", "Voice")
        break
      case "pan":
        updatePII({ pan: value })
        setProvenance("pan", "Voice")
        break
    }
    computeGaps()
  }

  const handleContinue = () => {
    router.push("/checks")
  }

  const completedCount = fields.filter((f) => f.isComplete).length
  const totalFields = fields.length
  const isAllComplete = completedCount === totalFields

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-teal-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">TA</span>
            </div>
            <div className="text-left">
              <h1 className="text-xl font-bold text-gray-900">TATA AIG</h1>
              <p className="text-xs text-gray-600">WITH YOU ALWAYS</p>
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Health Insurance Application</h2>
          <p className="text-gray-600 text-lg">Speak naturally or type to fill in any missing information</p>
          <div className="mt-4">
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              {completedCount} of {totalFields} fields complete
            </Badge>
          </div>
          {gaps.length > 0 && (
            <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-amber-800 text-sm">
                <strong>Required Information:</strong> We need to collect additional details for your health insurance application. Please provide the missing information through voice or manual input.
              </p>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Voice Interface */}
          <Card className="lg:sticky lg:top-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Volume2 className="h-5 w-5" />
                <span>Voice Assistant</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <Button
                  onClick={handleVoiceToggle}
                  size="lg"
                  className={`w-32 h-32 rounded-full ${
                    isListening ? "bg-red-500 hover:bg-red-600 animate-pulse" : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {isListening ? <MicOff className="h-12 w-12 text-white" /> : <Mic className="h-12 w-12 text-white" />}
                </Button>
                <p className="mt-4 text-sm text-gray-600">
                  {isListening ? "Listening... Tap to stop" : "Tap to start speaking"}
                </p>
              </div>

              {transcript && (
                <Card className="bg-gray-50">
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-2">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-700 mb-1">You said:</p>
                        <p className="text-gray-900">{transcript}</p>
                      </div>
                      {isProcessing && (
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent" />
                      )}
                    </div>
                    {currentField && (
                      <Badge className="mt-2 bg-green-100 text-green-800">Detected: {currentField}</Badge>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Conversation History */}
              {conversationHistory.length > 0 && (
                <Card className="bg-gray-50 border-gray-200">
                  <CardHeader>
                    <CardTitle className="text-sm font-medium text-gray-700">Conversation History</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {conversationHistory.map((entry, index) => (
                      <div key={index} className="space-y-2">
                        <div className="bg-white p-3 rounded-lg border">
                          <p className="text-xs font-medium text-gray-500 mb-1">You said:</p>
                          <p className="text-sm text-gray-800">"{entry.user}"</p>
                        </div>
                        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                          <p className="text-xs font-medium text-blue-600 mb-1">Assistant:</p>
                          <p className="text-sm text-blue-900">{entry.assistant}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Current Conversation Response */}
              {conversationResponse && (
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-4">
                    <div className="flex items-start space-x-2">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-700 mb-1">Assistant:</p>
                        <p className="text-blue-900">{conversationResponse}</p>
                      </div>
                      {isWaitingForResponse && (
                        <div className="animate-pulse">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="text-center text-sm text-gray-500">
                <p>Try saying naturally:</p>
                <ul className="mt-2 space-y-1">
                  <li>"My name is Rajesh Kumar, I'm male, married, and I work as a software engineer. My annual income is 8 lakhs."</li>
                  <li>"I'm 175 cm tall, weigh 70 kg, I don't smoke but I drink occasionally. I exercise regularly."</li>
                  <li>"I want an individual health insurance policy with 5 lakhs sum insured for 1 year."</li>
                </ul>
                <p className="mt-3 text-xs text-gray-400">After providing details, say:</p>
                <ul className="mt-1 space-y-1 text-xs text-gray-400">
                  <li>"Ok let us move forward, the details are correct"</li>
                  <li>"Details are correct, proceed"</li>
                  <li>"That's right, continue"</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Shadow Form */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Health Insurance Application Details</h2>

            {/* Completed Fields Accordion */}
            {fields.some(f => f.isComplete) && (
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="completed-fields" className="border border-green-200 rounded-lg">
                  <AccordionTrigger className="px-4 py-3 bg-green-50 hover:bg-green-100 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="font-medium text-green-800">
                        Completed Information ({fields.filter(f => f.isComplete).length} of {fields.length})
                      </span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4">
                    <div className="space-y-3">
                      {fields.filter(field => field.isComplete).map((field) => (
                        <Card key={field.id} className="border-green-200 bg-green-50">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center space-x-2">
                                {field.icon}
                                <Label className="font-medium">{field.label}</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                {field.source && (
                                  <Badge variant="outline" className="text-xs">
                                    {field.source}
                                  </Badge>
                                )}
                                <CheckCircle className="h-4 w-4 text-green-500" />
                              </div>
                            </div>
                            <div className="p-3 bg-white rounded border">
                              <p className="text-gray-900">{field.value}</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            )}

            {/* Incomplete Fields */}
            {fields.filter(field => !field.isComplete).map((field) => (
              <Card key={field.id} className="border-amber-200 bg-amber-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      {field.icon}
                      <Label className="font-medium">{field.label}</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="h-4 w-4 text-amber-500" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    {field.id === "currentAddress" ? (
                      <Textarea placeholder="Enter your current address" className="min-h-[80px]" />
                    ) : (
                      <Input
                        placeholder={`Enter your ${field.label.toLowerCase()}`}
                        value={field.value}
                        onChange={(e) => handleManualInput(field.id, e.target.value)}
                        type={field.id === "dob" ? "date" : "text"}
                      />
                    )}
                    <p className="text-xs text-gray-500">Speak naturally or type manually</p>
                  </div>
                </CardContent>
              </Card>
            ))}

            {isAllComplete && (
              <Card className="border-green-200 bg-green-50">
                <CardContent className="p-6 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Application Complete!</h3>
                  <p className="text-gray-600 mb-4">All required information has been collected successfully for your health insurance application.</p>
                  <Button onClick={handleContinue} className="bg-green-600 hover:bg-green-700 text-white">
                    Continue to Verification
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
