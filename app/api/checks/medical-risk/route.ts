import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const { medical, profile, lifestyle } = await request.json()

  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 3000))

  // Calculate BMI
  const height = medical?.height || 0
  const weight = medical?.weight || 0
  const bmi = height > 0 && weight > 0 ? (weight / ((height / 100) ** 2)) : 0

  // Determine risk level based on various factors
  let riskLevel = "low"
  let requiresMedicalExam = false
  const recommendations: string[] = []

  // BMI-based risk assessment
  if (bmi > 0) {
    if (bmi < 18.5) {
      riskLevel = "medium"
      recommendations.push("Consider nutritional consultation")
    } else if (bmi > 25 && bmi < 30) {
      riskLevel = "medium"
      recommendations.push("Maintain healthy diet and exercise")
    } else if (bmi >= 30) {
      riskLevel = "high"
      requiresMedicalExam = true
      recommendations.push("Medical examination required due to high BMI")
    }
  }

  // Lifestyle-based risk assessment
  if (lifestyle?.smoking) {
    riskLevel = riskLevel === "low" ? "medium" : "high"
    requiresMedicalExam = true
    recommendations.push("Medical examination required due to smoking history")
  }

  if (lifestyle?.alcohol) {
    if (riskLevel === "low") riskLevel = "medium"
    recommendations.push("Moderate alcohol consumption - maintain healthy limits")
  }

  // Age-based risk assessment
  if (profile?.dob) {
    const age = new Date().getFullYear() - new Date(profile.dob).getFullYear()
    if (age > 50) {
      riskLevel = riskLevel === "low" ? "medium" : riskLevel
      requiresMedicalExam = true
      recommendations.push("Medical examination recommended for age group")
    }
  }

  // Mock medical risk assessment response
  const mockResponse = {
    success: true,
    riskLevel,
    bmi: bmi > 0 ? Math.round(bmi * 10) / 10 : null,
    requiresMedicalExam,
    recommendations,
    assessmentDate: new Date().toISOString(),
    factors: {
      bmi: bmi > 0 ? Math.round(bmi * 10) / 10 : null,
      smoking: lifestyle?.smoking || false,
      alcohol: lifestyle?.alcohol || false,
      exercise: lifestyle?.exercise || "none",
      age: profile?.dob ? new Date().getFullYear() - new Date(profile.dob).getFullYear() : null,
    },
    timestamp: new Date().toISOString(),
  }

  return NextResponse.json(mockResponse)
}
