import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import FormInput from '../../components/common/FormInput'
import PrimaryButton from '../../components/common/PrimaryButton'
import OnboardingLayout from '../../components/onboarding/OnboardingLayout'
import { generateAadhaarOtp } from '../../services/authService'
import {
  clearOnboardingSession,
  getOnboardingSession,
  updateOnboardingSession,
} from '../../utils/onboardingSession'

const AadhaarGenerateOtpPage = () => {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [session, setSession] = useState(getOnboardingSession())

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      aadhaarNumber: session?.aadhaarNumber || '',
    },
  })

  const onGenerateOtp = async (values) => {
    try {
      setIsSubmitting(true)
      clearOnboardingSession()

      const response = await generateAadhaarOtp(values.aadhaarNumber)
      if (!response?.success) {
        throw new Error(response?.message || 'Failed to generate Aadhaar OTP.')
      }

      const nextSession = updateOnboardingSession({
        aadhaarNumber: response?.data?.aadhaarNumber || values.aadhaarNumber,
        mobileNumber: response?.data?.mobileNumber || '',
        aadhaarOtp: response?.data?.otp || '',
        aadhaarVerified: false,
        referenceNumber: '',
        kycStatus: '',
        completedSteps: {
          aadhaarGenerate: true,
          aadhaarVerify: false,
          draftCreated: false,
          details: false,
          address: false,
          documents: false,
          submitted: false,
        },
      })

      setSession(nextSession)
      toast.success(response?.message || 'OTP generated successfully.')
      navigate('/onboarding/aadhaar-verify')
    } catch (error) {
      toast.error(error.message || 'Unable to generate Aadhaar OTP.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <OnboardingLayout
      session={session}
      currentStep={1}
    >
      <p className="form-section-title">Aadhaar Verification</p>
      <p className="section-copy">
        We will send a One-Time Password (OTP) to the mobile number linked with your Aadhaar.
        Your Aadhaar information will only be used for identity verification.
      </p>

      <form onSubmit={handleSubmit(onGenerateOtp)}>
        <div className="form-grid-two">
          <FormInput
            id="aadhaarNumber"
            label="Aadhaar Number"
            placeholder="Enter your 12-digit Aadhaar Number"
            register={register}
            maxLength={12}
            validation={{
              required: 'Aadhaar number is required',
              pattern: {
                value: /^\d{12}$/,
                message: 'Aadhaar number must be 12 digits',
              },
            }}
            error={errors.aadhaarNumber}
          />
        </div>

        <div className="inline-actions">
          <button type="button" className="secondary-btn" onClick={() => navigate('/dashboard')}>
            Back To Dashboard
          </button>
          <PrimaryButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending OTP...' : 'Send OTP'}
          </PrimaryButton>
        </div>
      </form>
    </OnboardingLayout>
  )
}

export default AadhaarGenerateOtpPage
