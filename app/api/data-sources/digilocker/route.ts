import { NextResponse } from "next/server"

export async function GET() {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // Mock DigiLocker response - simulating incomplete data scenario
  const mockData = {
    firstName: "Rajesh", // Only first name available from PAN card
    dob: "1985-03-15",
    pan: "ABCDE1234F",
    aadhaar: "****-****-1234", // Masked for privacy
    source: "DigiLocker",
    confidence: 98,
    timestamp: new Date().toISOString(),
    note: "Last name and mother's maiden name not available from PAN card"
  }

  return NextResponse.json(mockData)
}
