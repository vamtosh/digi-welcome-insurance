"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSessionStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CheckCircle, User, MapPin, Shield, TrendingUp, Phone } from "lucide-react"

export default function ReviewPage() {
  const router = useRouter()
  const { profile, pii, provenance, checks, setOTP } = useSessionStore()
  const [isEditing, setIsEditing] = useState<string | null>(null)
  const [otpCode, setOtpCode] = useState("")
  const [showOtpInput, setShowOtpInput] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!checks) {
      router.push("/checks")
      return
    }
  }, [checks, router])

  const handleSendOtp = async () => {
    setIsSubmitting(true)

    // Simulate OTP sending
    await new Promise((resolve) => setTimeout(resolve, 1000))

    setOTP({ sent: true, verified: false })
    setShowOtpInput(true)
    setIsSubmitting(false)
  }

  const handleVerifyOtp = async () => {
    if (otpCode.length !== 6) return

    setIsSubmitting(true)

    // Simulate OTP verification
    await new Promise((resolve) => setTimeout(resolve, 1500))

    setOTP({ sent: true, verified: true })
    setIsSubmitting(false)

    // Navigate to success page
    setTimeout(() => {
      router.push("/success")
    }, 1000)
  }

  const getProvenanceColor = (source: string) => {
    switch (source) {
      case "DigiLocker":
        return "bg-blue-100 text-blue-800"
      case "CKYC":
        return "bg-green-100 text-green-800"
      case "AA":
        return "bg-purple-100 text-purple-800"
      case "Voice":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (!checks) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Review Your Application</h1>
          <p className="text-gray-600 text-lg">Please review all information before submitting your application</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Review Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Personal Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Full Name</Label>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-gray-900">{profile.name}</p>
                      <Badge variant="outline" className={getProvenanceColor(provenance.name || "")}>
                        {provenance.name}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Date of Birth</Label>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-gray-900">{profile.dob}</p>
                      <Badge variant="outline" className={getProvenanceColor(provenance.dob || "")}>
                        {provenance.dob}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-700">PAN Number</Label>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-gray-900 font-mono">{pii.pan}</p>
                    <Badge variant="outline" className={getProvenanceColor(provenance.pan || "")}>
                      {provenance.pan}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Address Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="h-5 w-5" />
                  <span>Address Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-sm font-medium text-gray-700">Current Address</Label>
                  <div className="flex items-start justify-between mt-1">
                    <div className="text-gray-900">
                      <p>{pii.addresses.current?.line1}</p>
                      {pii.addresses.current?.line2 && <p>{pii.addresses.current.line2}</p>}
                      <p>
                        {pii.addresses.current?.city}, {pii.addresses.current?.state} - {pii.addresses.current?.pincode}
                      </p>
                    </div>
                    <Badge variant="outline" className={getProvenanceColor(provenance.currentAddress || "")}>
                      {provenance.currentAddress}
                    </Badge>
                  </div>
                </div>
                {pii.addresses.permanent && (
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Permanent Address</Label>
                    <div className="flex items-start justify-between mt-1">
                      <div className="text-gray-900">
                        <p>{pii.addresses.permanent.line1}</p>
                        {pii.addresses.permanent.line2 && <p>{pii.addresses.permanent.line2}</p>}
                        <p>
                          {pii.addresses.permanent.city}, {pii.addresses.permanent.state} -{" "}
                          {pii.addresses.permanent.pincode}
                        </p>
                      </div>
                      <Badge variant="outline" className={getProvenanceColor(provenance.permanentAddress || "")}>
                        {provenance.permanentAddress}
                      </Badge>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Verification Results */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Verification Results</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="font-medium">PAN Verified</p>
                      <p className="text-sm text-gray-600">Identity confirmed</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="font-medium">Credit Score: {checks.cibil.score}</p>
                      <p className="text-sm text-gray-600">{checks.cibil.band} rating</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Shield className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="font-medium">Clean Record</p>
                      <p className="text-sm text-gray-600">No adverse findings</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-5 w-5 text-green-500" />
                    <div>
                      <p className="font-medium">Address Verified</p>
                      <p className="text-sm text-gray-600">Location confirmed</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Submission Panel */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Phone className="h-5 w-5" />
                  <span>Submit Application</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-gray-600">
                  <p className="mb-2">By submitting this application, you confirm that:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• All information provided is accurate</li>
                    <li>• You consent to credit checks</li>
                    <li>• You agree to terms and conditions</li>
                  </ul>
                </div>

                {!showOtpInput ? (
                  <Button
                    onClick={handleSendOtp}
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    {isSubmitting ? "Sending OTP..." : "Send OTP to Verify"}
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm font-medium">Enter 6-digit OTP</Label>
                      <Input
                        type="text"
                        placeholder="000000"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        className="text-center text-lg tracking-widest font-mono mt-1"
                        maxLength={6}
                      />
                      <p className="text-xs text-gray-500 mt-1">OTP sent to your registered mobile number</p>
                    </div>
                    <Button
                      onClick={handleVerifyOtp}
                      disabled={otpCode.length !== 6 || isSubmitting}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      {isSubmitting ? "Verifying..." : "Verify & Submit"}
                    </Button>
                  </div>
                )}

                <div className="text-center text-xs text-gray-500">
                  <Shield className="h-3 w-3 inline mr-1" />
                  Secured with 256-bit encryption
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
