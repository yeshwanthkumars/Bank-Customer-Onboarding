import { useEffect, useMemo, useState } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/layout/AuthLayout'
import OtpDisplay from '../../components/otp/OtpDisplay'
import PrimaryButton from '../../components/common/PrimaryButton'
import { useAuth } from '../../hooks/useAuth'
import { verifyCustomerOtp } from '../../services/authService'

const OtpVerificationPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const { otpSession, setVerifiedAuth } = useAuth()
  const navigate = useNavigate()

  const otpValue = otpSession?.otp || ''
  const mobileNumber = otpSession?.mobileNumber || ''

  const otpDigits = useMemo(() => otpValue.padEnd(6, ' ').split('').slice(0, 6), [otpValue])

  useEffect(() => {
    if (!otpSession?.generatedAt || !otpSession?.expiryInSeconds) {
      return
    }

    const updateTimer = () => {
      const expiryTime = otpSession.generatedAt + otpSession.expiryInSeconds * 1000
      const diff = Math.max(0, Math.floor((expiryTime - Date.now()) / 1000))
      setSecondsLeft(diff)
    }

    updateTimer()
    const timer = setInterval(updateTimer, 1000)

    return () => clearInterval(timer)
  }, [otpSession])

  const formattedTimer = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60,
  ).padStart(2, '0')}`

  const onVerifyOtp = async () => {
    if (!mobileNumber || !otpValue) {
      toast.error('Invalid OTP session. Please login again.')
      navigate('/login')
      return
    }

    if (secondsLeft <= 0) {
      toast.error('OTP expired. Please generate a new OTP.')
      navigate('/login')
      return
    }

    try {
      setIsSubmitting(true)
      const response = await verifyCustomerOtp({ mobileNumber, otp: otpValue })

      if (!response?.success) {
        throw new Error('OTP verification failed.')
      }

      setVerifiedAuth(response.data)
      toast.success('OTP Verified Successfully')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      toast.error(error.message || 'OTP verification failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="auth-card">
        <div className="auth-form-heading">
          <h2>Verify OTP</h2>
          <p>
            Registered Mobile Number: <strong>{mobileNumber}</strong>
          </p>
        </div>

        <OtpDisplay digits={otpDigits} />

        <div className="otp-timer-wrap">
          <p className={secondsLeft > 0 ? 'otp-timer' : 'otp-timer otp-timer-expired'}>
            OTP expires in {formattedTimer}
          </p>
        </div>

        <PrimaryButton onClick={onVerifyOtp} disabled={isSubmitting || secondsLeft <= 0}>
          {isSubmitting ? 'Verifying...' : 'Verify OTP'}
        </PrimaryButton>
      </div>
    </AuthLayout>
  )
}

export default OtpVerificationPage
