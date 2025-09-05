"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSessionStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, Clock, Shield, Database, FileText, CreditCard } from "lucide-react"

interface DataSource {
  id: string
  name: string
  icon: React.ReactNode
  status: "pending" | "pulling" | "complete" | "error"
  confidence?: number
  fields: string[]
}

export default function DataPullPage() {
  const router = useRouter()
  const { consents, updateProfile, updatePII, setProvenance, computeGaps } = useSessionStore()
  const [sources, setSources] = useState<DataSource[]>([
    {
      id: "digilocker",
      name: "DigiLocker",
      icon: <FileText className="h-5 w-5" />,
      status: "pending",
      fields: ["name", "dob", "pan"],
    },
    {
      id: "ckyc",
      name: "CKYC Registry",
      icon: <Database className="h-5 w-5" />,
      status: "pending",
      fields: ["addresses", "pan"],
    },
    {
      id: "aa",
      name: "Account Aggregator",
      icon: <CreditCard className="h-5 w-5" />,
      status: "pending",
      fields: ["income", "banking"],
    },
  ])

  const [overallProgress, setOverallProgress] = useState(0)
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    if (!consents.dataPull) {
      router.push("/consent")
      return
    }

    // Start data pulling simulation - all operations in parallel
    const pullData = async () => {
      // Start all pulls immediately
      setSources((prev) => prev.map((s) => ({ ...s, status: "pulling" })))
      setOverallProgress(10)

      // Run all API calls in parallel
      const [digilockerResponse, ckycResponse, aaResponse] = await Promise.all([
        fetch("/api/data-sources/digilocker").then(res => res.json()),
        fetch("/api/data-sources/ckyc").then(res => res.json()),
        fetch("/api/data-sources/account-aggregator").then(res => res.json())
      ])

      // Update progress to 50% after API calls complete
      setOverallProgress(50)

      // Process DigiLocker data
      updateProfile({ name: digilockerResponse.firstName, dob: digilockerResponse.dob })
      updatePII({ pan: digilockerResponse.pan })
      setProvenance("name", "DigiLocker")
      setProvenance("dob", "DigiLocker")
      setProvenance("pan", "DigiLocker")

      // Process CKYC data
      updatePII({
        addresses: {
          permanent: ckycResponse.permanentAddress,
          current: ckycResponse.currentAddress,
        },
      })
      setProvenance("permanentAddress", "CKYC")
      setProvenance("currentAddress", "CKYC")

      // Update all sources to complete with staggered timing for visual effect
      setTimeout(() => {
        setSources((prev) => prev.map((s) => {
          const confidence = s.id === "digilocker" ? 98 : s.id === "ckyc" ? 95 : 92
          return { ...s, status: "complete", confidence }
        }))
        setOverallProgress(100)
        setIsComplete(true)
      }, 1000) // 1 second delay for visual effect
    }

    pullData()
  }, [consents.dataPull, router, updateProfile, updatePII, setProvenance])

  const handleContinue = () => {
    computeGaps()
    router.push("/capture")
  }

  const getStatusIcon = (status: DataSource["status"]) => {
    switch (status) {
      case "complete":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "pulling":
        return <Clock className="h-4 w-4 text-blue-500 animate-pulse" />
      case "error":
        return <div className="h-4 w-4 rounded-full bg-red-500" />
      default:
        return <div className="h-4 w-4 rounded-full bg-gray-300" />
    }
  }

  const getStatusText = (status: DataSource["status"]) => {
    switch (status) {
      case "complete":
        return "Complete"
      case "pulling":
        return "Pulling data..."
      case "error":
        return "Error"
      default:
        return "Pending"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto pt-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Shield className="h-8 w-8 text-blue-600 mr-2" />
            <h1 className="text-3xl font-bold text-gray-900">Secure Data Collection</h1>
          </div>
          <p className="text-gray-600 text-lg">We're securely pulling your information from trusted sources</p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Overall Progress</span>
              <span className="text-sm font-normal text-gray-500">{overallProgress}%</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={overallProgress} className="h-3" />
          </CardContent>
        </Card>

        <div className="space-y-4 mb-8">
          {sources.map((source) => (
            <Card key={source.id} className="transition-all duration-300 hover:shadow-md">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-blue-100 rounded-lg">{source.icon}</div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{source.name}</h3>
                      <p className="text-sm text-gray-500">{source.fields.join(", ")}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    {source.confidence && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {source.confidence}% confidence
                      </Badge>
                    )}
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(source.status)}
                      <span className="text-sm font-medium">{getStatusText(source.status)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {isComplete && (
          <div className="text-center">
            <div className="mb-4">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-2" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Data Collection Complete!</h2>
              <p className="text-gray-600">We've successfully gathered your information from trusted sources.</p>
            </div>
            <Button onClick={handleContinue} size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3">
              Continue to Voice Capture
            </Button>
          </div>
        )}

        <div className="mt-8 text-center">
          <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
            <Shield className="h-4 w-4" />
            <span>256-bit SSL encryption • SOC 2 Type II certified</span>
          </div>
        </div>
      </div>
    </div>
  )
}
