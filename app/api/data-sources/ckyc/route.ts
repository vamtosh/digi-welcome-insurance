import { NextResponse } from "next/server"

export async function GET() {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1200))

  // Mock CKYC response
  const mockData = {
    permanentAddress: {
      line1: "123 MG Road",
      line2: "Near City Mall",
      city: "Bangalore",
      state: "Karnataka",
      pincode: "560001",
    },
    currentAddress: {
      line1: "456 Brigade Road",
      line2: "Apartment 3B",
      city: "Bangalore",
      state: "Karnataka",
      pincode: "560025",
    },
    kycStatus: "verified",
    source: "CKYC",
    confidence: 95,
    timestamp: new Date().toISOString(),
  }

  return NextResponse.json(mockData)
}
