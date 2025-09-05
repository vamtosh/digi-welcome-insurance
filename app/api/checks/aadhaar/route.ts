import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const { aadhaar, name } = await request.json()

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1200))

  // Mock Aadhaar verification response
  const mockResponse = {
    success: true,
    aadhaarNumber: aadhaar,
    nameMatch: 98,
    verified: true,
    status: "valid",
    lastUpdated: "2024-01-15",
    source: "UIDAI",
    timestamp: new Date().toISOString(),
  }

  return NextResponse.json(mockResponse)
}
