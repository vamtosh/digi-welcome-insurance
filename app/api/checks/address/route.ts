import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const { address } = await request.json()

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 600))

  // Mock address verification response
  const mockResponse = {
    success: true,
    confidence: 92,
    status: "verified",
    standardizedAddress: {
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      country: "India",
    },
    verification: {
      pincodeValid: true,
      cityMatch: true,
      stateMatch: true,
      deliverable: true,
    },
    source: "India Post",
    timestamp: new Date().toISOString(),
  }

  return NextResponse.json(mockResponse)
}
