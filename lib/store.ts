import { create } from "zustand"
import { devtools } from "zustand/middleware"

export interface Address {
  line1: string
  line2?: string
  city: string
  state: string
  pincode: string
}

export interface PII {
  pan?: string
  addresses: {
    permanent?: Address
    current?: Address
  }
}

export interface Profile {
  name?: string
  firstName?: string
  lastName?: string
  dob?: string
  mothersMaidenName?: string
}

export type ProvenanceSource = "DigiLocker" | "CKYC" | "AA" | "Voice" | "OCR"
export type Provenance = Record<string, ProvenanceSource>

export interface Checks {
  panVerified: boolean
  cibil: {
    score: number
    band: string
  }
  pepAml: "clear" | "review"
  addressOk: boolean
}

export interface SessionState {
  lang: "en" | "hi"
  consents: {
    dataPull: boolean
  }
  profile: Profile
  pii: PII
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
  },
  profile: {},
  pii: {
    addresses: {},
  },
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
          },
        })),

      setProvenance: (field, source) =>
        set((state) => ({
          provenance: { ...state.provenance, [field]: source },
        })),

      computeGaps: () => {
        const { profile, pii } = get()
        const required = ["name", "dob", "pan", "currentAddress", "mothersMaidenName"]
        const gaps: string[] = []

        // Check if we have a complete name (either full name or first+last name)
        const hasCompleteName = profile.name || (profile.firstName && profile.lastName)
        if (!hasCompleteName) {
          if (profile.firstName && !profile.lastName) {
            gaps.push("lastName")
          } else {
            gaps.push("name")
          }
        }
        
        if (!profile.dob) gaps.push("dob")
        if (!pii.pan) gaps.push("pan")
        if (!profile.mothersMaidenName) gaps.push("mothersMaidenName")
        if (
          !pii.addresses.current?.line1 ||
          !pii.addresses.current?.city ||
          !pii.addresses.current?.state ||
          !pii.addresses.current?.pincode
        ) {
          gaps.push("currentAddress")
        }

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
