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
      <div className="max-w-6xl mx-auto pt-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Make Sure Everything Looks Right</h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto leading-relaxed">
            I've compiled your details from various sources. Take a moment to review everything before submitting your application.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Review Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Personal Information */}
            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center space-x-3 text-xl">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <span>Personal Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Full Name</Label>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <p className="text-gray-900 font-medium">{profile.name}</p>
                      <Badge variant="outline" className={getProvenanceColor(provenance.name || "")}>
                        {provenance.name}
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Date of Birth</Label>
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <p className="text-gray-900 font-medium">{profile.dob}</p>
                      <Badge variant="outline" className={getProvenanceColor(provenance.dob || "")}>
                        {provenance.dob}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">PAN Number</Label>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <p className="text-gray-900 font-mono font-medium text-lg">{pii.pan}</p>
                    <Badge variant="outline" className={getProvenanceColor(provenance.pan || "")}>
                      {provenance.pan}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Address Information */}
            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center space-x-3 text-xl">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <MapPin className="h-5 w-5 text-green-600" />
                  </div>
                  <span>Address Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Current Address</Label>
                  <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="text-gray-900 space-y-1">
                      <p className="font-medium">{pii.addresses.current?.line1}</p>
                      {pii.addresses.current?.line2 && <p className="text-gray-600">{pii.addresses.current.line2}</p>}
                      <p className="text-gray-600">
                        {pii.addresses.current?.city}, {pii.addresses.current?.state} - {pii.addresses.current?.pincode}
                      </p>
                    </div>
                    <Badge variant="outline" className={getProvenanceColor(provenance.currentAddress || "")}>
                      {provenance.currentAddress}
                    </Badge>
                  </div>
                </div>
                {pii.addresses.permanent && (
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Permanent Address</Label>
                    <div className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="text-gray-900 space-y-1">
                        <p className="font-medium">{pii.addresses.permanent.line1}</p>
                        {pii.addresses.permanent.line2 && <p className="text-gray-600">{pii.addresses.permanent.line2}</p>}
                        <p className="text-gray-600">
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
            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center space-x-3 text-xl">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Shield className="h-5 w-5 text-purple-600" />
                  </div>
                  <span>Verification Results</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">PAN Verified</p>
                      <p className="text-sm text-gray-600">Identity confirmed</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Credit Score: {checks.cibil.score}</p>
                      <p className="text-sm text-gray-600">{checks.cibil.band} rating</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Shield className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Clean Record</p>
                      <p className="text-sm text-gray-600">No adverse findings</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <MapPin className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Address Verified</p>
                      <p className="text-sm text-gray-600">Location confirmed</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Submission Panel */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8 shadow-lg border-0 bg-white/90 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center space-x-3 text-xl">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <Phone className="h-5 w-5 text-orange-600" />
                  </div>
                  <span>Submit Application</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm font-medium text-blue-900 mb-3">By submitting this application, you confirm that:</p>
                  <ul className="space-y-2 text-sm text-blue-800">
                    <li className="flex items-center space-x-2">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                      <span>All information provided is accurate</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                      <span>You consent to credit checks</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                      <span>You agree to terms and conditions</span>
                    </li>
                  </ul>
                </div>

                {!showOtpInput ? (
                  <Button
                    onClick={handleSendOtp}
                    disabled={isSubmitting}
                    className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg"
                  >
                    {isSubmitting ? "Sending OTP..." : "Send OTP to Verify"}
                  </Button>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-gray-700">Enter 6-digit OTP</Label>
                      <Input
                        type="text"
                        placeholder="000000"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        className="text-center text-xl tracking-widest font-mono h-12 border-2 focus:border-blue-500"
                        maxLength={6}
                      />
                      <p className="text-xs text-gray-500 text-center">OTP sent to your registered mobile number</p>
                    </div>
                    <Button
                      onClick={handleVerifyOtp}
                      disabled={otpCode.length !== 6 || isSubmitting}
                      className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg"
                    >
                      {isSubmitting ? "Verifying..." : "Verify & Submit"}
                    </Button>
                  </div>
                )}

                <div className="flex items-center justify-center space-x-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
                  <Shield className="h-4 w-4 text-gray-400" />
                  <span>Secured with 256-bit encryption</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
