"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Heart, Shield, Clock, Mic, ArrowRight } from "lucide-react"

export default function LandingPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-teal-50">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                Trusted Naam,<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-teal-600">
                  Fantastic Kaam!
                </span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed">
                Get your health insurance in minutes with our voice-enabled application process. 
                Speak naturally and let AI handle the rest.
              </p>
            </div>

            {/* Insurance Type Selection */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Choose Your Insurance Type</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center justify-center space-y-2 border-2 border-blue-600 bg-blue-50 text-blue-600 hover:bg-blue-100"
                  onClick={() => router.push("/consent")}
                >
                  <Heart className="h-6 w-6" />
                  <span className="text-sm font-medium">Health</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center justify-center space-y-2 hover:border-blue-600 hover:bg-blue-50"
                >
                  <Shield className="h-6 w-6" />
                  <span className="text-sm font-medium">Car</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center justify-center space-y-2 hover:border-blue-600 hover:bg-blue-50"
                >
                  <Shield className="h-6 w-6" />
                  <span className="text-sm font-medium">Travel</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-20 flex flex-col items-center justify-center space-y-2 hover:border-blue-600 hover:bg-blue-50"
                >
                  <Shield className="h-6 w-6" />
                  <span className="text-sm font-medium">More</span>
                </Button>
              </div>
            </div>

            {/* CTA Button */}
            <div className="space-y-4">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white px-8 py-4 text-lg font-semibold"
                onClick={() => router.push("/consent")}
              >
                Start Health Insurance Application
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <p className="text-sm text-gray-500">
                Complete your application in under 5 minutes using voice commands
              </p>
            </div>
          </div>

          {/* Right Content - Illustration */}
          <div className="relative">
            <div className="bg-gradient-to-br from-blue-100 to-teal-100 rounded-3xl p-8 h-96 flex items-center justify-center">
              <div className="text-center space-y-6">
                <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <Mic className="h-16 w-16 text-blue-600" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-gray-900">Voice-Enabled Application</h3>
                  <p className="text-gray-600">Just speak naturally and our AI will fill your application</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Quick & Easy</h3>
              <p className="text-gray-600">Complete your application in just 5 minutes using voice commands</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-6 w-6 text-teal-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Secure & Trusted</h3>
              <p className="text-gray-600">Your data is protected with bank-level security and IRDAI compliance</p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Health Focused</h3>
              <p className="text-gray-600">Comprehensive health insurance with medical risk assessment</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
