"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function LandingPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect directly to consent page
    router.push("/consent")
  }, [router])

  return null
}
