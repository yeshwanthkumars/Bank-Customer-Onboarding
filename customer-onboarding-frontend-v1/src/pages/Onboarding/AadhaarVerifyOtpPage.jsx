import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import PrimaryButton from '../../components/common/PrimaryButton'
import OnboardingLayout from '../../components/onboarding/OnboardingLayout'
import { createCustomerApplication, generateAadhaarOtp, verifyAadhaarOtp } from '../../services/authService'
import { getOnboardingSession, updateOnboardingSession } from '../../utils/onboardingSession'

const AadhaarVerifyOtpPage = () => {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(45)
  const [session, setSession] = useState(getOnboardingSession())

  useEffect(() => {
    if (secondsLeft <= 0) return undefined

    const timer = window.setInterval(() => {
      setSecondsLeft((previous) => {
        if (previous <= 1) {
          window.clearInterval(timer)
          return 0
        }

        return previous - 1
      })
    }, 1000)

    return () => window.clearInterval(timer)
  }, [secondsLeft])

  const aadhaarNumber = session?.aadhaarNumber || ''
  const otp = session?.aadhaarOtp || ''

  const onVerify = async () => {
    if (!aadhaarNumber || !otp) {
      toast.error('Please generate Aadhaar OTP before verification.')
      navigate('/onboarding/aadhaar-generate')
      return
    }

    try {
      setIsSubmitting(true)
      const response = await verifyAadhaarOtp({ aadhaarNumber, otp })

      if (!response?.success) {
        throw new Error(response?.message || 'Aadhaar verification failed.')
      }

      const draftResponse = await createCustomerApplication()

      if (!draftResponse?.success) {
        throw new Error(draftResponse?.message || 'Unable to create draft application.')
      }

      const nextSession = updateOnboardingSession({
        aadhaarVerified: true,
        mobileNumber: response?.data?.mobileNumber || session.mobileNumber,
        referenceNumber: draftResponse?.data?.referenceNumber || '',
        aadhaarNumber: draftResponse?.data?.aadhaarNumber || aadhaarNumber,
        kycStatus: draftResponse?.data?.kycStatus || 'DRAFT',
        completedSteps: {
          aadhaarVerify: true,
          draftCreated: true,
        },
      })
      setSession(nextSession)

      toast.success(draftResponse?.message || response?.message || 'Aadhaar verified successfully.')
      navigate('/onboarding/draft-application')
    } catch (error) {
      toast.error(error.message || 'Unable to verify Aadhaar OTP.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const onResendOtp = async () => {
    try {
      const response = await generateAadhaarOtp(aadhaarNumber)
      const nextSession = updateOnboardingSession({
        aadhaarOtp: response?.data?.otp || '',
        mobileNumber: response?.data?.mobileNumber || session.mobileNumber,
        completedSteps: {
          aadhaarGenerate: true,
        },
      })

      setSession(nextSession)
      setSecondsLeft(45)
      toast.success('OTP resent successfully.')
    } catch (error) {
      toast.error(error.message || 'Unable to resend OTP.')
    }
  }

  return (
    <OnboardingLayout
      session={session}
      currentStep={1}
    >
      <p className="form-section-title">Verify Aadhaar OTP</p>
      <div className="inline-meta">
        <p>
          <strong>Mobile Number:</strong> {session.mobileNumber || '-'}
        </p>
      </div>

      <div className="otp-display-row">
        {otp.padEnd(6, ' ').split('').slice(0, 6).map((digit, index) => (
          <div key={`${digit}-${index}`} className="otp-box">
            {digit}
          </div>
        ))}
      </div>

      <div className="otp-inline-actions">
        <button type="button" className="text-action-btn" onClick={onResendOtp}>
          Resend OTP
        </button>
        <span className="otp-timer-text">00:{String(secondsLeft).padStart(2, '0')}</span>
        <button type="button" className="text-action-btn" onClick={() => navigate('/onboarding/aadhaar-generate')}>
          Change Aadhaar Number
        </button>
      </div>

      <p className="section-copy">Your verification is protected using bank-grade security.</p>

      <div className="inline-actions">
        <PrimaryButton onClick={onVerify} disabled={isSubmitting}>
          {isSubmitting ? 'Verifying Aadhaar OTP...' : 'Verify Aadhaar OTP'}
        </PrimaryButton>
      </div>
    </OnboardingLayout>
  )
}

export default AadhaarVerifyOtpPage
