import { createCustomerApplication, getApplicationFullDetails } from '../services/authService'
import { updateOnboardingSession } from './onboardingSession'

/**
 * Reopens a REJECTED application as DRAFT, pre-populates session with
 * existing customer/address details, sets isResubmit=true, then navigates
 * to the customer-details onboarding step.
 *
 * @param {object} app - application object with referenceNumber, aadhaarNumber, mobileNumber
 * @param {function} navigate - react-router navigate
 * @param {function} [onError] - optional error callback receiving the error
 */
export const startResubmitFlow = async (app, navigate, onError) => {
  try {
    // 1. Reopen rejected → DRAFT
    const reopenRes = await createCustomerApplication()
    if (!reopenRes?.success) {
      throw new Error(reopenRes?.message || 'Unable to reopen application.')
    }

    const referenceNumber = reopenRes?.data?.referenceNumber || app.referenceNumber

    // 2. Fetch existing details to pre-populate the form
    const detailRes = await getApplicationFullDetails(referenceNumber)
    const appData = detailRes?.success ? detailRes.data : {}

    const addresses = appData?.addressDetails || []
    const permanent = addresses.find((a) => a.addressType === 'PERMANENT') || {}
    const communication = addresses.find((a) => a.addressType === 'COMMUNICATION') || {}

    // 3. Write everything into the onboarding session
    updateOnboardingSession({
      referenceNumber,
      aadhaarNumber: app.aadhaarNumber || appData.aadhaarNumber || '',
      mobileNumber: app.mobileNumber || appData.mobileNumber || '',
      kycStatus: 'DRAFT',
      isResubmit: true,
      customerDetails: {
        firstName: appData.firstName || '',
        lastName: appData.lastName || '',
        guardianName: appData.guardianName || '',
        dob: appData.dob || '',
        email: appData.email || '',
        panNumber: appData.panNumber || '',
        consentAccepted: true,
      },
      addressDetails: {
        sameAsPermanent: false,
        permanentAddress: permanent.addressLine1 ? {
          addressLine1: permanent.addressLine1 || '',
          addressLine2: permanent.addressLine2 || '',
          city: permanent.city || '',
          state: permanent.state || '',
          pincode: permanent.pincode || '',
        } : null,
        communicationAddress: communication.addressLine1 ? {
          addressLine1: communication.addressLine1 || '',
          addressLine2: communication.addressLine2 || '',
          city: communication.city || '',
          state: communication.state || '',
          pincode: communication.pincode || '',
        } : null,
      },
      completedSteps: {
        aadhaarGenerate: true,
        aadhaarVerify: true,
        draftCreated: true,
      },
    })

    navigate('/onboarding/customer-details')
  } catch (err) {
    if (onError) onError(err)
  }
}
