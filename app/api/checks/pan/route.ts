import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const { pan, name } = await request.json()

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 800))

  // Mock PAN verification response
  const mockResponse = {
    success: true,
    panNumber: pan,
    registeredName: "RAJESH KUMAR SHARMA",
    nameMatch: 95,
    status: "valid",
    lastUpdated: "2024-01-15",
    source: "Income Tax Department",
    timestamp: new Date().toISOString(),
  }

  return NextResponse.json(mockResponse)
}
