"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useSessionStore } from "@/lib/store"
import { analytics } from "@/lib/analytics"

export default function LandingPage() {
  const router = useRouter()
  const { lang, setLang } = useSessionStore()
  const [isStarting, setIsStarting] = useState(false)

  const handleContinue = async () => {
    setIsStarting(true)
    analytics("landing_yes")

    // Small delay for better UX
    setTimeout(() => {
      router.push("/consent")
    }, 500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full"></div>
            </div>
          </div>
          <CardTitle className="text-2xl font-semibold text-gray-900">Good afternoon</CardTitle>
          <p className="text-gray-600 text-balance">I'll get your card ready. Shall I fetch your details for you?</p>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Language</label>
            <Select value={lang} onValueChange={(value: "en" | "hi") => setLang(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">हिंदी</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={handleContinue}
            disabled={isStarting}
            className="w-full h-12 text-lg font-medium !bg-gradient-to-r !from-blue-600 !to-indigo-600 hover:!from-blue-700 hover:!to-indigo-700 !text-white !border-0"
          >
            {isStarting ? "Starting..." : "Yes, continue"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
