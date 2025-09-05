export const validators = {
  pan: (value: string): boolean => {
    return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value)
  },

  aadhaar: (value: string): boolean => {
    return /^\d{12}$/.test(value) || /^\d{4}\s\d{4}\s\d{4}$/.test(value)
  },

  dob: (value: string): boolean => {
    return /^\d{4}-\d{2}-\d{2}$/.test(value) || /^\d{2}\/\d{2}\/\d{4}$/.test(value)
  },

  pincode: (value: string): boolean => {
    return /^\d{6}$/.test(value)
  },

  name: (value: string): boolean => {
    return value.length >= 2 && /^[a-zA-Z\s]+$/.test(value)
  },

  phone: (value: string): boolean => {
    return /^[6-9]\d{9}$/.test(value.replace(/\D/g, ""))
  },

  email: (value: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  },

  gender: (value: string): boolean => {
    return ["male", "female", "other"].includes(value.toLowerCase())
  },

  maritalStatus: (value: string): boolean => {
    return ["single", "married", "divorced", "widowed"].includes(value.toLowerCase())
  },

  policyType: (value: string): boolean => {
    return ["individual", "family_floater", "senior_citizen", "maternity", "critical_illness"].includes(value.toLowerCase())
  },

  sumInsured: (value: number): boolean => {
    return value >= 100000 && value <= 10000000 // 1 lakh to 1 crore
  },

  height: (value: number): boolean => {
    return value >= 100 && value <= 250 // 100cm to 250cm
  },

  weight: (value: number): boolean => {
    return value >= 30 && value <= 200 // 30kg to 200kg
  },

  annualIncome: (value: number): boolean => {
    return value >= 100000 && value <= 100000000 // 1 lakh to 10 crore
  },
}

export function normalizeDOB(input: string): string {
  // Convert various date formats to ISO format
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(input)) {
    const [day, month, year] = input.split("/")
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
  }
  return input
}

export function normalizeAadhaar(input: string): string {
  // Remove spaces and ensure 12 digits
  return input.replace(/\D/g, "").slice(0, 12)
}

export function normalizePhone(input: string): string {
  // Remove all non-digits and ensure 10 digits starting with 6-9
  const digits = input.replace(/\D/g, "")
  return digits.length === 10 && /^[6-9]/.test(digits) ? digits : ""
}

export function calculateBMI(height: number, weight: number): number {
  if (height <= 0 || weight <= 0) return 0
  return weight / ((height / 100) ** 2)
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return "Underweight"
  if (bmi < 25) return "Normal"
  if (bmi < 30) return "Overweight"
  return "Obese"
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}
