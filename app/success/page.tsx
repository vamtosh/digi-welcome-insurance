"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useSessionStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, Download, Share2, Calendar, Clock, CreditCard } from "lucide-react"

export default function SuccessPage() {
  const router = useRouter()
  const { profile, otp, reset } = useSessionStore()
  const [applicationId] = useState(() => `APP${Date.now().toString().slice(-8)}`)
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    if (!otp?.verified) {
      router.push("/review")
      return
    }

    // Trigger confetti animation
    setShowConfetti(true)
    setTimeout(() => setShowConfetti(false), 3000)
  }, [otp?.verified, router])

  const handleStartNew = () => {
    reset()
    router.push("/")
  }

  const handleDownloadReceipt = () => {
    // In a real app, this would generate and download a PDF receipt
    console.log("Downloading receipt for application:", applicationId)
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: "Credit Card Application Submitted",
        text: `My credit card application ${applicationId} has been successfully submitted!`,
      })
    }
  }

  if (!otp?.verified) {
    return <div>Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4 relative overflow-hidden">
      {/* Confetti Animation */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-bounce"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            >
              <div className="w-2 h-2 bg-green-400 rounded-full opacity-70" />
            </div>
          ))}
        </div>
      )}

      <div className="max-w-2xl mx-auto pt-16">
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
          <div className="relative">
            <CheckCircle className="h-24 w-24 text-green-500 mx-auto mb-6 animate-pulse" />
            <div className="absolute inset-0 bg-green-200 rounded-full animate-ping opacity-25" />
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Application Submitted!</h2>
          <p className="text-xl text-gray-600 mb-2">
            Thank you, {profile.name}! Your health insurance application has been successfully submitted.
          </p>
          <p className="text-lg text-gray-500">
            Application ID: <span className="font-mono font-semibold text-gray-900">{applicationId}</span>
          </p>
        </div>

        <Card className="mb-8 border-green-200 bg-white/80 backdrop-blur-sm">
          <CardContent className="p-8">
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <Clock className="h-8 w-8 text-blue-500 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-1">Processing Time</h3>
                <p className="text-sm text-gray-600">2-3 business days</p>
              </div>
              <div>
                <CreditCard className="h-8 w-8 text-green-500 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-1">Card Delivery</h3>
                <p className="text-sm text-gray-600">5-7 business days</p>
              </div>
              <div>
                <Calendar className="h-8 w-8 text-purple-500 mx-auto mb-3" />
                <h3 className="font-semibold text-gray-900 mb-1">Activation</h3>
                <p className="text-sm text-gray-600">Instant via app</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-8 bg-blue-50 border-blue-200">
          <CardContent className="p-6">
            <h3 className="font-semibold text-gray-900 mb-3">What happens next?</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  1
                </div>
                <div>
                  <p className="font-medium">Application Review</p>
                  <p className="text-gray-600">Our team will review your application within 24 hours</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  2
                </div>
                <div>
                  <p className="font-medium">Approval Notification</p>
                  <p className="text-gray-600">You'll receive an SMS and email with the decision</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  3
                </div>
                <div>
                  <p className="font-medium">Card Dispatch</p>
                  <p className="text-gray-600">Your card will be dispatched to your registered address</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <Button
            onClick={handleDownloadReceipt}
            variant="outline"
            className="flex-1 border-green-300 text-green-700 hover:bg-green-50 bg-transparent"
          >
            <Download className="h-4 w-4 mr-2" />
            Download Receipt
          </Button>
          <Button
            onClick={handleShare}
            variant="outline"
            className="flex-1 border-blue-300 text-blue-700 hover:bg-blue-50 bg-transparent"
          >
            <Share2 className="h-4 w-4 mr-2" />
            Share Success
          </Button>
        </div>

        <div className="text-center">
          <Button onClick={handleStartNew} className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3">
            Start New Application
          </Button>
          <p className="text-sm text-gray-500 mt-4">
            Need help? Contact our support team at{" "}
            <a href="tel:1800-123-4567" className="text-blue-600 hover:underline">
              1800-123-4567
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
