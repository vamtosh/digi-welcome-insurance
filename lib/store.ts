import { create } from "zustand"
import { devtools } from "zustand/middleware"

export interface Address {
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
}

export interface ContactDetails {
  phone?: string
  email?: string
}

export interface PII {
  pan?: string
  aadhaar?: string
  passport?: string
  voterId?: string
  addresses: {
    permanent?: Address
    current?: Address
  }
  contact: ContactDetails
}

export interface Profile {
  name?: string
  dob?: string
  gender?: "male" | "female" | "other"
  maritalStatus?: "single" | "married" | "divorced" | "widowed"
  nationality?: string
  mothersMaidenName?: string
}

export interface EmploymentDetails {
  occupation?: string
  employerName?: string
  annualIncome?: number
}

export interface PolicyDetails {
  policyType?: "individual" | "family_floater" | "senior_citizen" | "maternity" | "critical_illness"
  sumInsured?: number
  policyTerm?: number
  nominee?: {
    name?: string
    age?: number
    relationship?: string
    contact?: string
  }
}

export interface MedicalInformation {
  height?: number // in cm
  weight?: number // in kg
  lifestyle?: {
    smoking?: boolean
    alcohol?: boolean
    exercise?: "none" | "light" | "moderate" | "heavy"
  }
  existingConditions?: string[]
  pastMedicalHistory?: string[]
  familyMedicalHistory?: string[]
  currentMedications?: string[]
  preferredHospitals?: string[]
}

export interface PreviousInsurance {
  hasExistingCoverage?: boolean
  existingPolicyDetails?: string
  portingFromAnotherInsurer?: boolean
  previousInsurer?: string
}

export type ProvenanceSource = "DigiLocker" | "CKYC" | "AA" | "Voice" | "OCR"
export type Provenance = Record<string, ProvenanceSource>

export interface Checks {
  panVerified: boolean
  aadhaarVerified: boolean
  cibil: {
    score: number
    band: string
  }
  pepAml: "clear" | "review"
  addressOk: boolean
  medicalRiskAssessment?: {
    riskLevel: "low" | "medium" | "high"
    recommendations: string[]
    requiresMedicalExam: boolean
  }
}

export interface SessionState {
  lang: "en" | "hi"
  consents: {
    dataPull: boolean
    medicalCheckup: boolean
    dataSharing: boolean
    truthfulnessDeclaration: boolean
  }
  profile: Profile
  pii: PII
  employment: EmploymentDetails
  policy: PolicyDetails
  medical: MedicalInformation
  previousInsurance: PreviousInsurance
  provenance: Provenance
  gaps: string[]
  checks?: Checks
  otp?: {
    sent: boolean
    verified: boolean
  }
}

export interface SessionActions {
  setLang: (lang: "en" | "hi") => void
  setConsent: (type: keyof SessionState["consents"], value: boolean) => void
  updateProfile: (profile: Partial<Profile>) => void
  updatePII: (pii: Partial<PII>) => void
  updateEmployment: (employment: Partial<EmploymentDetails>) => void
  updatePolicy: (policy: Partial<PolicyDetails>) => void
  updateMedical: (medical: Partial<MedicalInformation>) => void
  updatePreviousInsurance: (previousInsurance: Partial<PreviousInsurance>) => void
  setProvenance: (field: string, source: ProvenanceSource) => void
  computeGaps: () => void
  setChecks: (checks: Checks) => void
  setOTP: (otp: Partial<SessionState["otp"]>) => void
  reset: () => void
}

const initialState: SessionState = {
  lang: "en",
  consents: {
    dataPull: false,
    medicalCheckup: false,
    dataSharing: false,
    truthfulnessDeclaration: false,
  },
  profile: {},
  pii: {
    addresses: {},
    contact: {},
  },
  employment: {},
  policy: {},
  medical: {},
  previousInsurance: {},
  provenance: {},
  gaps: [],
}

export const useSessionStore = create<SessionState & SessionActions>()(
  devtools(
    (set, get) => ({
      ...initialState,

      setLang: (lang) => set({ lang }),

      setConsent: (type, value) =>
        set((state) => ({
          consents: { ...state.consents, [type]: value },
        })),

      updateProfile: (profile) =>
        set((state) => ({
          profile: { ...state.profile, ...profile },
        })),

      updatePII: (pii) =>
        set((state) => ({
          pii: {
            ...state.pii,
            ...pii,
            addresses: { ...state.pii.addresses, ...pii.addresses },
            contact: { ...state.pii.contact, ...pii.contact },
          },
        })),

      updateEmployment: (employment) =>
        set((state) => ({
          employment: { ...state.employment, ...employment },
        })),

      updatePolicy: (policy) =>
        set((state) => ({
          policy: { ...state.policy, ...policy },
        })),

      updateMedical: (medical) =>
        set((state) => ({
          medical: { ...state.medical, ...medical },
        })),

      updatePreviousInsurance: (previousInsurance) =>
        set((state) => ({
          previousInsurance: { ...state.previousInsurance, ...previousInsurance },
        })),

      setProvenance: (field, source) =>
        set((state) => ({
          provenance: { ...state.provenance, [field]: source },
        })),

      computeGaps: () => {
        const { profile, pii, employment, policy, medical } = get()
        const gaps: string[] = []

        // Personal Information - only check required fields
        if (!profile.name || profile.name.trim().split(' ').length < 2) {
          gaps.push("name")
        }
        if (!profile.dob) gaps.push("dob")
        if (!profile.gender) gaps.push("gender")
        if (!profile.maritalStatus) gaps.push("maritalStatus")
        if (!profile.nationality) gaps.push("nationality")
        if (!profile.mothersMaidenName) gaps.push("mothersMaidenName")

        // Contact & Identity - only check required fields
        if (!pii.contact.phone) gaps.push("phone")
        if (!pii.contact.email) gaps.push("email")
        if (!pii.pan) gaps.push("pan")
        if (!pii.aadhaar) gaps.push("aadhaar")
        if (
          !pii.addresses.current?.line1 ||
          !pii.addresses.current?.city ||
          !pii.addresses.current?.state ||
          !pii.addresses.current?.pincode
        ) {
          gaps.push("currentAddress")
        }

        // Employment - only check required fields
        if (!employment.occupation) gaps.push("occupation")
        if (!employment.annualIncome) gaps.push("annualIncome")

        // Policy Details - only check required fields
        if (!policy.policyType) gaps.push("policyType")
        if (!policy.sumInsured) gaps.push("sumInsured")
        if (!policy.policyTerm) gaps.push("policyTerm")
        if (!policy.nominee?.name) gaps.push("nomineeName")

        // Medical Information - only check required fields
        if (!medical.height) gaps.push("height")
        if (!medical.weight) gaps.push("weight")
        if (medical.lifestyle?.smoking === undefined) gaps.push("smoking")
        if (medical.lifestyle?.alcohol === undefined) gaps.push("alcohol")
        if (!medical.lifestyle?.exercise) gaps.push("exercise")

        set({ gaps })
      },

      setChecks: (checks) => set({ checks }),

      setOTP: (otp) =>
        set((state) => ({
          otp: { ...state.otp, ...otp },
        })),

      reset: () => set(initialState),
    }),
    { name: "session-store" },
  ),
)
