import { NextResponse } from "next/server"

export async function GET() {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 800))

  // Mock Account Aggregator response
  const mockData = {
    accounts: [
      {
        bank: "HDFC Bank",
        accountType: "Savings",
        balance: 125000,
        avgMonthlyBalance: 98000,
      },
      {
        bank: "ICICI Bank",
        accountType: "Current",
        balance: 45000,
        avgMonthlyBalance: 52000,
      },
    ],
    monthlyIncome: 85000,
    creditHistory: {
      score: 750,
      accounts: 3,
      totalLimit: 200000,
    },
    source: "Account Aggregator",
    confidence: 92,
    timestamp: new Date().toISOString(),
  }

  return NextResponse.json(mockData)
}
