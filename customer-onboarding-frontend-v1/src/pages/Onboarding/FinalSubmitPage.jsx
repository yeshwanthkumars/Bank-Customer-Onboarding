import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import PrimaryButton from '../../components/common/PrimaryButton'
import OnboardingLayout from '../../components/onboarding/OnboardingLayout'
import { submitCustomerApplication, resubmitCustomerApplication } from '../../services/authService'
import { getOnboardingSession, updateOnboardingSession } from '../../utils/onboardingSession'

const FinalSubmitPage = () => {
  const navigate = useNavigate()
  const [session, setSession] = useState(getOnboardingSession())
  const [isSubmitting, setIsSubmitting] = useState(false)

  const onSubmit = async () => {
    if (!session?.referenceNumber) {
      toast.error('Draft application is not available.')
      navigate('/onboarding/draft-application')
      return
    }

    try {
      setIsSubmitting(true)
      const submitFn = session?.isResubmit ? resubmitCustomerApplication : submitCustomerApplication
      const response = await submitFn(session.referenceNumber)
      if (!response?.success) {
        throw new Error(response?.message || 'Final submission failed.')
      }

      const nextSession = updateOnboardingSession({
        kycStatus: response?.data?.kycStatus || 'PENDING_REVIEW',
        completedSteps: {
          submitted: true,
        },
      })
      setSession(nextSession)

      toast.success(response?.message || 'Application submitted successfully.')
      navigate('/onboarding/submission-success')
    } catch (error) {
      toast.error(error.message || 'Unable to submit application.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <OnboardingLayout
      session={session}
      currentStep={6}
    >
      <p className="form-section-title">Submit Application</p>
      <article className="draft-summary-card">
        <h4>Ready To Submit</h4>
        <p>
          <strong>Reference Number:</strong> {session.referenceNumber || '-'}
        </p>
        <p>
          <strong>Aadhaar Number:</strong> {session.aadhaarNumber || '-'}
        </p>
        <p>
          <strong>Mobile Number:</strong> {session.mobileNumber || '-'}
        </p>
        <p>
          <strong>Current Status:</strong> {session.kycStatus || 'DRAFT'}
        </p>
      </article>

      <div className="inline-actions">
        <button type="button" className="secondary-btn" onClick={() => navigate('/onboarding/declaration')}>
          Back
        </button>
        <PrimaryButton onClick={onSubmit} disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : 'Final Submit Application'}
        </PrimaryButton>
      </div>
    </OnboardingLayout>
  )
}

export default FinalSubmitPage
