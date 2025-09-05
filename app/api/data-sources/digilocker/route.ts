import { NextResponse } from "next/server"

export async function GET() {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // Mock DigiLocker response
  const mockData = {
    name: "Rajesh Kumar Sharma",
    dob: "1985-03-15",
    pan: "ABCDE1234F",
    aadhaar: "****-****-1234", // Masked for privacy
    source: "DigiLocker",
    confidence: 98,
    timestamp: new Date().toISOString(),
  }

  return NextResponse.json(mockData)
}
