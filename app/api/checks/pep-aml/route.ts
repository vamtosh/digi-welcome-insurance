import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const { name, pan } = await request.json()

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1000))

  // Mock PEP/AML screening response
  const mockResponse = {
    success: true,
    status: "clear",
    checks: {
      pepList: "clear",
      sanctionsList: "clear",
      adverseMedia: "clear",
      watchlist: "clear",
    },
    riskScore: "low",
    confidence: 98,
    sources: ["OFAC Sanctions List", "UN Sanctions List", "PEP Database", "Adverse Media Screening"],
    lastUpdated: new Date().toISOString(),
    timestamp: new Date().toISOString(),
  }

  return NextResponse.json(mockResponse)
}
