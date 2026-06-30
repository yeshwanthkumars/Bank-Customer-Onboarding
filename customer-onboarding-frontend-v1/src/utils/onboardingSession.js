const ONBOARDING_SESSION_KEY = 'ykb_onboarding_session'

const defaultSession = {
  referenceNumber: '',
  aadhaarNumber: '',
  mobileNumber: '',
  aadhaarOtp: '',
  aadhaarVerified: false,
  kycStatus: '',
  customerDetails: {
    firstName: '',
    lastName: '',
    guardianName: '',
    dob: '',
    email: '',
    panNumber: '',
    consentAccepted: false,
  },
  addressDetails: {
    sameAsPermanent: true,
    permanentAddress: null,
    communicationAddress: null,
  },
  uploadedDocuments: [],
  completedSteps: {
    aadhaarGenerate: false,
    aadhaarVerify: false,
    draftCreated: false,
    details: false,
    address: false,
    documents: false,
    preview: false,
    declaration: false,
    submitted: false,
  },
  isResubmit: false,
}

export const getOnboardingSession = () => {
  try {
    const raw = localStorage.getItem(ONBOARDING_SESSION_KEY)
    if (!raw) return { ...defaultSession }

    const parsed = JSON.parse(raw)
    return {
      ...defaultSession,
      ...parsed,
      completedSteps: {
        ...defaultSession.completedSteps,
        ...(parsed?.completedSteps || {}),
      },
    }
  } catch {
    return { ...defaultSession }
  }
}

export const setOnboardingSession = (nextSession) => {
  localStorage.setItem(ONBOARDING_SESSION_KEY, JSON.stringify(nextSession))
}

export const updateOnboardingSession = (patch) => {
  const current = getOnboardingSession()
  const next = {
    ...current,
    ...patch,
    completedSteps: {
      ...current.completedSteps,
      ...(patch?.completedSteps || {}),
    },
  }

  setOnboardingSession(next)
  return next
}

export const clearOnboardingSession = () => {
  localStorage.removeItem(ONBOARDING_SESSION_KEY)
}

export const ONBOARDING_STEPS = [
  { key: 'aadhaarVerify', label: 'Aadhaar Verification' },
  { key: 'details', label: 'Customer Details' },
  { key: 'address', label: 'Address Details' },
  { key: 'documents', label: 'Documents' },
  { key: 'preview', label: 'Preview' },
  { key: 'submitted', label: 'Submit' },
]
