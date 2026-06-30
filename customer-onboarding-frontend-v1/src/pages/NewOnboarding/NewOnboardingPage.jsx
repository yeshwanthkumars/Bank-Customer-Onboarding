import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiCheckCircle, FiFileText, FiHome, FiLifeBuoy, FiPlayCircle, FiUser } from 'react-icons/fi'
import DashboardFooter from '../../components/dashboard/Footer/DashboardFooter'
import DashboardHeader from '../../components/dashboard/Header/DashboardHeader'
import DashboardSidebar from '../../components/dashboard/Sidebar/DashboardSidebar'
import { useAuth } from '../../hooks/useAuth'
import { getCustomerDashboard } from '../../services/authService'
import { updateOnboardingSession } from '../../utils/onboardingSession'

const ONBOARDING_STEPS = [
  { no: 1, label: 'Aadhaar Verification', desc: 'Verify your Aadhaar to confirm identity' },
  { no: 2, label: 'Customer Details', desc: 'Provide your personal information' },
  { no: 3, label: 'Address Details', desc: 'Enter your residential address' },
  { no: 4, label: 'Document Upload', desc: 'Upload Aadhaar, PAN and Photograph' },
  { no: 5, label: 'Review & Confirm', desc: 'Review your application before submission' },
  { no: 6, label: 'Submit Application', desc: 'Submit for bank review and approval' },
]

const NewOnboardingPage = () => {
  const { authState, logout } = useAuth()
  const navigate = useNavigate()
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  const menuItems = [
    { label: 'Dashboard', icon: FiHome },
    { label: 'My Applications', icon: FiFileText },
    { label: 'New Onboarding', icon: FiPlayCircle },
    { label: 'Profile', icon: FiUser },
    { label: 'Support', icon: FiLifeBuoy },
  ]

  useEffect(() => {
    getCustomerDashboard()
      .then((res) => setApplications(Array.isArray(res?.data) ? res.data : []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const canStart = useMemo(
    () =>
      !loading &&
      (applications.length === 0 ||
        applications.every((a) => !['DRAFT', 'IN_PROGRESS', 'PENDING_REVIEW', 'APPROVED'].includes(a.kycStatus))),
    [loading, applications],
  )

  const blockingApp = useMemo(
    () => applications.find((a) => ['DRAFT', 'IN_PROGRESS', 'PENDING_REVIEW', 'APPROVED'].includes(a.kycStatus)),
    [applications],
  )

  const resumableApp = useMemo(
    () => applications.find((a) => a.kycStatus === 'DRAFT' || a.kycStatus === 'IN_PROGRESS'),
    [applications],
  )

  const handleContinue = () => {
    if (!resumableApp) return
    updateOnboardingSession({ referenceNumber: resumableApp.referenceNumber, aadhaarNumber: resumableApp.aadhaarNumber || '', mobileNumber: resumableApp.mobileNumber || '', kycStatus: resumableApp.kycStatus, completedSteps: { aadhaarGenerate: true, aadhaarVerify: true, draftCreated: true } })
    navigate('/onboarding/customer-details')
  }

  const handleMenuClick = (menu) => {
    if (menu === 'Dashboard') { navigate('/dashboard'); return }
    if (menu === 'My Applications') { navigate('/my-applications'); return }
    if (menu === 'Support') toast.info('Support module will be available in next phase.')
  }

  const handleProfileAction = (action) => {
    if (action === 'logout') { logout(); navigate('/login'); return }
    toast.info(`${action} module will be available in next phase.`)
    setShowProfileMenu(false)
  }

  const handleStart = () => {
    if (!canStart) {
      toast.info('You have an existing application in progress. Please complete or wait for review.')
      return
    }
    navigate('/onboarding/aadhaar-generate')
  }

  return (
    <div className="dashboard-page dashboard-shell">
      <DashboardSidebar
        menuItems={menuItems}
        activeMenu="New Onboarding"
        onMenuClick={handleMenuClick}
        onLogout={() => { logout(); navigate('/login') }}
      />

      <div className="dashboard-content-shell">
        <DashboardHeader
          customerNumber={authState.customerNumber}
          unreadNotifications={0}
          showProfileMenu={showProfileMenu}
          onToggleProfileMenu={() => setShowProfileMenu((p) => !p)}
          onProfileAction={handleProfileAction}
        />

        <main className="dashboard-main">
          <div className="newo-shell">
            {/* Header card */}
            <div className="newo-header-card">
              <h2 className="newo-title">Start New Onboarding</h2>
              <p className="newo-subtitle">Open a new savings account with YK Bank in a few simple steps.</p>
            </div>

            {/* Blocked / Continue notice */}
            {!loading && blockingApp ? (
              <div className={`newo-blocked-card ${resumableApp ? 'resumable' : ''}`}>
                <FiCheckCircle size={18} style={{ flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <p style={{ margin: '0 0 6px' }}>
                    {resumableApp
                      ? <>Your application <strong>{blockingApp.referenceNumber}</strong> is saved as <strong>{blockingApp.kycStatus.replaceAll('_', ' ')}</strong>. You can continue from where you left off.</>
                      : blockingApp.kycStatus === 'APPROVED'
                        ? <>Your account is already active. Application <strong>{blockingApp.referenceNumber}</strong> is approved.</>
                        : <>Your application <strong>{blockingApp.referenceNumber}</strong> is <strong>Pending Review</strong>. New onboarding is disabled until it is resolved.</>}
                  </p>
                  {resumableApp ? (
                    <button type="button" className="newo-continue-btn" onClick={handleContinue}>
                      Continue Application →
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Step list */}
            <div className="newo-steps-card">
              <h4 className="newo-steps-title">Onboarding Steps</h4>
              <div className="newo-steps-list">
                {ONBOARDING_STEPS.map((step, i) => (
                  <div key={step.no} className="newo-step-row">
                    <div className="newo-step-circle">{step.no}</div>
                    {i < ONBOARDING_STEPS.length - 1 && <div className="newo-step-vline" />}
                    <div className="newo-step-info">
                      <span className="newo-step-label">{step.label}</span>
                      <span className="newo-step-desc">{step.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action */}
            {canStart ? (
              <div className="newo-action-row">
                <button
                  type="button"
                  className="primary-btn newo-start-btn"
                  onClick={handleStart}
                  disabled={loading}
                >
                  {loading ? 'Checking eligibility...' : 'Begin New Application'}
                </button>
              </div>
            ) : null}
          </div>
        </main>

        <DashboardFooter />
      </div>
    </div>
  )
}

export default NewOnboardingPage
