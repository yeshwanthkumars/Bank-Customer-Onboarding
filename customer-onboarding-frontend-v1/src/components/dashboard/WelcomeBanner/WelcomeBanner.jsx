import { useState } from 'react'
import { FiArrowRight, FiEye, FiPlusCircle } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import bankImage from '../../../assets/images/Bank-Image.png'
import { updateOnboardingSession } from '../../../utils/onboardingSession'
import { startResubmitFlow } from '../../../utils/resubmitHelper'

const WelcomeBanner = ({ customerNumber, latestApp }) => {
  const navigate = useNavigate()
  const status = latestApp?.kycStatus
  const [loading, setLoading] = useState(false)

  const handleBannerAction = async () => {
    if (status === 'REJECTED') {
      setLoading(true)
      await startResubmitFlow(latestApp, navigate, (err) => toast.error(err.message || 'Unable to reopen application.'))
      setLoading(false)
    } else if (status === 'DRAFT' || status === 'IN_PROGRESS') {
      updateOnboardingSession({ referenceNumber: latestApp.referenceNumber, aadhaarNumber: latestApp.aadhaarNumber || '', mobileNumber: latestApp.mobileNumber || '', kycStatus: status, completedSteps: { aadhaarGenerate: true, aadhaarVerify: true, draftCreated: true } })
      navigate('/onboarding/customer-details')
    } else if (status === 'PENDING_REVIEW') {
      navigate('/my-applications')
    } else {
      navigate('/new-onboarding')
    }
  }

  const bannerBtnLabel = () => {
    if (status === 'DRAFT' || status === 'IN_PROGRESS') return { icon: FiArrowRight, text: 'Continue Application' }
    if (status === 'REJECTED') return { icon: FiArrowRight, text: 'Edit & Resubmit' }
    if (status === 'PENDING_REVIEW') return { icon: FiEye, text: 'View Application Details' }
    return { icon: FiPlusCircle, text: 'Start New Onboarding' }
  }

  const { icon: BtnIcon, text: btnText } = bannerBtnLabel()

  return (
    <section className="welcome-banner-card">
      <div className="welcome-banner-copy">
        <h3>Welcome Back!</h3>
        <h1>{customerNumber}</h1>
        <p>Let's continue your account opening journey.</p>
        <button type="button" className="welcome-start-btn" onClick={handleBannerAction} disabled={loading}>
          <BtnIcon size={16} />
          {loading ? 'Opening...' : btnText}
        </button>
      </div>
      <div className="welcome-banner-illustration">
        <img src={bankImage} alt="YK Bank branch" className="welcome-banner-image" />
      </div>
    </section>
  )
}

export default WelcomeBanner
