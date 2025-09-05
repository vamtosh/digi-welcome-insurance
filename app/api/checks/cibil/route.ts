import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const { pan } = await request.json()

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1200))

  // Mock CIBIL response
  const mockResponse = {
    success: true,
    score: 750,
    band: "Excellent",
    factors: {
      paymentHistory: "Excellent",
      creditUtilization: "Good",
      creditAge: "Good",
      creditMix: "Fair",
      newCredit: "Good",
    },
    accounts: {
      total: 5,
      active: 3,
      closed: 2,
    },
    enquiries: {
      last6Months: 1,
      last12Months: 3,
    },
    reportDate: new Date().toISOString(),
    source: "TransUnion CIBIL",
    timestamp: new Date().toISOString(),
  }

  return NextResponse.json(mockResponse)
}
