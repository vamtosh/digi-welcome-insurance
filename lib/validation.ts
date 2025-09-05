export const validators = {
  pan: (value: string): boolean => {
    return /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(value)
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
}

export function normalizeDOB(input: string): string {
  // Convert various date formats to ISO format
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(input)) {
    const [day, month, year] = input.split("/")
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
  }
  return input
}
