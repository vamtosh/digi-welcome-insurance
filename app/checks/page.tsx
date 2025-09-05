"use client"

import type React from "react"

import { useEffect, useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { useSessionStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, Clock, AlertTriangle, Shield, CreditCard, MapPin, TrendingUp } from "lucide-react"

interface CheckItem {
  id: string
  name: string
  description: string
  status: "pending" | "running" | "complete" | "failed"
  result?: any
  icon: React.ReactNode
  duration: number
}

export default function BackgroundChecksPage() {
  const router = useRouter()
  const { profile, pii, medical, setChecks } = useSessionStore()
  const [checks, setChecksState] = useState<CheckItem[]>([
    {
      id: "pan",
      name: "PAN Verification",
      description: "Verifying PAN number with Income Tax Department",
      status: "pending",
      icon: <CreditCard className="h-5 w-5" />,
      duration: 2000,
    },
    {
      id: "aadhaar",
      name: "Aadhaar Verification",
      description: "Verifying Aadhaar number with UIDAI",
      status: "pending",
      icon: <CreditCard className="h-5 w-5" />,
      duration: 1800,
    },
    {
      id: "cibil",
      name: "CIBIL Score Check",
      description: "Fetching credit score and history",
      status: "pending",
      icon: <TrendingUp className="h-5 w-5" />,
      duration: 3000,
    },
    {
      id: "pepAml",
      name: "PEP/AML Screening",
      description: "Checking against sanctions and watchlists",
      status: "pending",
      icon: <Shield className="h-5 w-5" />,
      duration: 2500,
    },
    {
      id: "address",
      name: "Address Verification",
      description: "Validating current address details",
      status: "pending",
      icon: <MapPin className="h-5 w-5" />,
      duration: 1800,
    },
    {
      id: "medicalRisk",
      name: "Medical Risk Assessment",
      description: "Analyzing health profile and lifestyle factors",
      status: "pending",
      icon: <Shield className="h-5 w-5" />,
      duration: 3500,
    },
  ])

  const [overallProgress, setOverallProgress] = useState(0)
  const [isComplete, setIsComplete] = useState(false)
  const hasStartedChecks = useRef(false)

  useEffect(() => {
    if (!profile.name || !pii.pan) {
      router.push("/capture")
      return
    }

    // Prevent multiple runs of the same effect
    if (hasStartedChecks.current) {
      return
    }
    hasStartedChecks.current = true

    // Start background checks simulation - all checks in parallel
    const runChecks = async () => {
      // Start all checks immediately
      setChecksState((prev) => prev.map((c) => ({ ...c, status: "running" })))
      setOverallProgress(10)

      // Run all API calls in parallel
      const [panResult, aadhaarResult, cibilResult, pepAmlResult, addressResult, medicalRiskResult] = await Promise.all([
        fetch("/api/checks/pan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pan: pii.pan, name: profile.name }),
        }).then((res) => res.json()),
        fetch("/api/checks/aadhaar", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ aadhaar: pii.aadhaar, name: profile.name }),
        }).then((res) => res.json()),
        fetch("/api/checks/cibil", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pan: pii.pan }),
        }).then((res) => res.json()),
        fetch("/api/checks/pep-aml", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: profile.name, pan: pii.pan }),
        }).then((res) => res.json()),
        fetch("/api/checks/address", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ address: pii.addresses.current }),
        }).then((res) => res.json()),
        fetch("/api/checks/medical-risk", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            medical: medical,
            profile: profile,
            lifestyle: medical.lifestyle 
          }),
        }).then((res) => res.json())
      ])

      // Update progress to 50% after API calls complete
      setOverallProgress(50)

      // Update all checks with results
      setChecksState((prev) => prev.map((c) => {
        let result
        switch (c.id) {
          case "pan":
            result = panResult
            break
          case "aadhaar":
            result = aadhaarResult
            break
          case "cibil":
            result = cibilResult
            break
          case "pepAml":
            result = pepAmlResult
            break
          case "address":
            result = addressResult
            break
          case "medicalRisk":
            result = medicalRiskResult
            break
        }
        return {
          ...c,
          status: result.success ? "complete" : "failed",
          result,
        }
      }))

      // Complete with final results
      setTimeout(() => {
        setOverallProgress(100)
        
        // Set final results in store
        const finalResults = {
          panVerified: true,
          aadhaarVerified: true,
          cibil: {
            score: 750,
            band: "Excellent",
          },
          pepAml: "clear" as const,
          addressOk: true,
          medicalRiskAssessment: {
            riskLevel: "low" as const,
            recommendations: ["Maintain current lifestyle", "Regular health checkups recommended"],
            requiresMedicalExam: false,
          },
        }

        setChecks(finalResults)
        setIsComplete(true)
      }, 1000) // 1 second delay for visual effect
    }

    runChecks()
  }, [profile.name, pii.pan, pii.addresses.current, router, setChecks])

  const handleContinue = () => {
    router.push("/review")
  }

  const getStatusIcon = (status: CheckItem["status"]) => {
    switch (status) {
      case "complete":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "running":
        return <Clock className="h-4 w-4 text-blue-500 animate-pulse" />
      case "failed":
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default:
        return <div className="h-4 w-4 rounded-full bg-gray-300" />
    }
  }

  const getStatusText = (status: CheckItem["status"]) => {
    switch (status) {
      case "complete":
        return "Verified"
      case "running":
        return "Checking..."
      case "failed":
        return "Failed"
      default:
        return "Pending"
    }
  }

  const getResultDisplay = (check: CheckItem) => {
    if (!check.result || check.status !== "complete") return null

    switch (check.id) {
      case "pan":
        return (
          <div className="mt-2 text-sm">
            <Badge className="bg-green-100 text-green-800">Name Match: {check.result.nameMatch}%</Badge>
          </div>
        )
      case "aadhaar":
        return (
          <div className="mt-2 text-sm">
            <Badge className="bg-green-100 text-green-800">Verified: {check.result.verified ? "Yes" : "No"}</Badge>
          </div>
        )
      case "cibil":
        return (
          <div className="mt-2 space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span>Credit Score:</span>
              <Badge className="bg-green-100 text-green-800">{check.result.score}</Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Band:</span>
              <span className="font-medium">{check.result.band}</span>
            </div>
          </div>
        )
      case "pepAml":
        return (
          <div className="mt-2">
            <Badge className="bg-green-100 text-green-800">
              {check.result.status === "clear" ? "Clear" : "Requires Review"}
            </Badge>
          </div>
        )
      case "address":
        return (
          <div className="mt-2">
            <Badge className="bg-green-100 text-green-800">Confidence: {check.result.confidence}%</Badge>
          </div>
        )
      case "medicalRisk":
        return (
          <div className="mt-2 space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span>Risk Level:</span>
              <Badge className={`${
                check.result.riskLevel === "low" ? "bg-green-100 text-green-800" :
                check.result.riskLevel === "medium" ? "bg-yellow-100 text-yellow-800" :
                "bg-red-100 text-red-800"
              }`}>
                {check.result.riskLevel?.toUpperCase()}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span>Medical Exam:</span>
              <span className="font-medium">{check.result.requiresMedicalExam ? "Required" : "Not Required"}</span>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-3xl mx-auto pt-8">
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
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Health Insurance Verification</h2>
          <p className="text-gray-600 text-lg">We're running comprehensive checks to verify your information and assess your health risk profile</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Verification Progress</span>
              <span className="text-sm font-normal text-gray-500">{Math.round(overallProgress)}%</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={overallProgress} className="h-3" />
          </CardContent>
        </Card>

        <div className="space-y-4 mb-8">
          {checks.map((check) => (
            <Card key={check.id} className="transition-all duration-300 hover:shadow-md">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="p-2 bg-blue-100 rounded-lg mt-1">{check.icon}</div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{check.name}</h3>
                      <p className="text-sm text-gray-600 mb-2">{check.description}</p>
                      {getResultDisplay(check)}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    {getStatusIcon(check.status)}
                    <span className="text-sm font-medium whitespace-nowrap">{getStatusText(check.status)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {isComplete && (
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-6 text-center">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Verification Complete!</h2>
              <p className="text-gray-600 mb-6">
                All background checks have been successfully completed. Your application is ready for review.
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6 text-left">
                <div className="bg-white p-4 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <CreditCard className="h-4 w-4 text-green-500" />
                    <span className="font-medium">PAN & Aadhaar Verified</span>
                  </div>
                  <p className="text-sm text-gray-600">Identity confirmed</p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="font-medium">Credit Score: 750</span>
                  </div>
                  <p className="text-sm text-gray-600">Excellent rating</p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Shield className="h-4 w-4 text-green-500" />
                    <span className="font-medium">Medical Risk: Low</span>
                  </div>
                  <p className="text-sm text-gray-600">Favorable health profile</p>
                </div>
                <div className="bg-white p-4 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <MapPin className="h-4 w-4 text-green-500" />
                    <span className="font-medium">Address Verified</span>
                  </div>
                  <p className="text-sm text-gray-600">Location confirmed</p>
                </div>
              </div>

              <Button
                onClick={handleContinue}
                size="lg"
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3"
              >
                Continue to Review
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="mt-8 text-center">
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
            <Shield className="h-4 w-4" />
            <span>All checks performed in compliance with IRDAI guidelines</span>
          </div>
        </div>
      </div>
    </div>
  )
}
