import { useState } from 'react'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/layout/AuthLayout'
import LoginTabs from '../../components/login/LoginTabs'
import CustomerLoginForm from '../../components/login/CustomerLoginForm'
import StaffLoginForm from '../../components/login/StaffLoginForm'
import { customerLogin, staffLogin } from '../../services/authService'
import { useAuth } from '../../hooks/useAuth'

const LoginPage = () => {
  const [activeTab, setActiveTab] = useState('customer')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { setOtpSession } = useAuth()
  const navigate = useNavigate()

  const onCustomerLogin = async ({ mobileNumber }) => {
    try {
      setIsSubmitting(true)
      const response = await customerLogin(mobileNumber)

      if (!response?.success) {
        throw new Error(response?.message || 'Unable to generate OTP right now.')
      }

      setOtpSession(response.data)
      toast.success('OTP Sent Successfully')
      navigate('/otp-verification')
    } catch (error) {
      toast.error(error.message || 'Unable to generate OTP right now.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const onStaffLogin = async ({ loginId, password }) => {
    try {
      setIsSubmitting(true)
      const response = await staffLogin({ loginId, password })

      if (!response?.success) {
        throw new Error(response?.message || 'Staff login failed.')
      }

      const { accessToken, tokenType, firstName, lastName, staffId } = response.data
      localStorage.setItem('ykb_staff_auth', JSON.stringify({ accessToken, tokenType, firstName, lastName, staffId }))

      toast.success('Login Successful')
      navigate('/staff/dashboard')
    } catch (error) {
      toast.error(error.message || 'Staff login failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="auth-card">
        <LoginTabs activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="auth-form-fade" key={activeTab}>
          {activeTab === 'customer' ? (
            <CustomerLoginForm isSubmitting={isSubmitting} onSubmit={onCustomerLogin} />
          ) : (
            <StaffLoginForm isSubmitting={isSubmitting} onSubmit={onStaffLogin} />
          )}
        </div>
      </div>
    </AuthLayout>
  )
}

export default LoginPage
