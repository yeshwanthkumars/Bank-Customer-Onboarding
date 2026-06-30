import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiAlertCircle, FiCalendar, FiCheckCircle, FiClock, FiCreditCard, FiFileText, FiHash, FiHome, FiLifeBuoy, FiPlayCircle, FiUser, FiXCircle } from 'react-icons/fi'
import bankImage from '../../assets/images/Bank-Image.png'
import { updateOnboardingSession } from '../../utils/onboardingSession'
import { startResubmitFlow } from '../../utils/resubmitHelper'
import DashboardFooter from '../../components/dashboard/Footer/DashboardFooter'
import DashboardHeader from '../../components/dashboard/Header/DashboardHeader'
import ApplicationCard from '../../components/dashboard/ApplicationCard/ApplicationCard'
import DashboardSidebar from '../../components/dashboard/Sidebar/DashboardSidebar'
import WelcomeBanner from '../../components/dashboard/WelcomeBanner/WelcomeBanner'
import { useAuth } from '../../hooks/useAuth'
import { getCustomerDashboard } from '../../services/authService'

const formatStatus = (status) => {
  if (status === 'PENDING_REVIEW') return 'PENDING REVIEW'
  if (status === 'IN_PROGRESS') return 'IN PROGRESS'
  return status?.replaceAll('_', ' ') || '-'
}

const appStatusSteps = [
  { key: 'aadhaar', label: 'Aadhaar Verified' },
  { key: 'details', label: 'Customer Details' },
  { key: 'address', label: 'Address Details' },
  { key: 'documents', label: 'Documents Uploaded' },
  { key: 'review', label: 'Preview Completed' },
  { key: 'submitted', label: 'Submitted' },
]

const getAppStepDone = (stepKey, status) => {
  const order = ['aadhaar', 'details', 'address', 'documents', 'review', 'submitted']
  const statusReached = { DRAFT: 1, IN_PROGRESS: 3, PENDING_REVIEW: 6, APPROVED: 6, REJECTED: 6 }
  return order.indexOf(stepKey) < (statusReached[status] || 0)
}

const getStatusMeta = (status) => {
  if (status === 'PENDING_REVIEW') return { icon: FiClock, label: 'Pending Review', tone: 'pending', desc: 'Your application is currently under review by our team. We will notify you once there is an update.' }
  if (status === 'APPROVED') return { icon: FiCheckCircle, label: 'Approved', tone: 'approved', desc: 'Congratulations! Your application has been approved. Welcome to YK Bank.' }
  if (status === 'REJECTED') return { icon: FiXCircle, label: 'Rejected', tone: 'rejected', desc: 'Your application was rejected. Please contact support for more details.' }
  if (status === 'IN_PROGRESS') return { icon: FiAlertCircle, label: 'In Progress', tone: 'inprogress', desc: 'Your application is incomplete. Please complete all the required steps.' }
  return { icon: FiFileText, label: 'Draft', tone: 'draft', desc: 'Your application is saved as draft. Continue to complete your application.' }
}

const CustomerDashboardPage = () => {
  const { authState, logout } = useAuth()
  const navigate = useNavigate()
  const [applications, setApplications] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [resubmitLoading, setResubmitLoading] = useState(false)
  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  const menuItems = [
    { label: 'Dashboard', icon: FiHome },
    { label: 'My Applications', icon: FiFileText },
    { label: 'New Onboarding', icon: FiPlayCircle },
    { label: 'Profile', icon: FiUser },
    { label: 'Support', icon: FiLifeBuoy },
  ]

  const unreadNotifications = useMemo(
    () => applications.filter((a) => a.kycStatus === 'REJECTED' || a.kycStatus === 'APPROVED').length,
    [applications],
  )

  const approvedApps = useMemo(() => applications.filter((a) => a.kycStatus === 'APPROVED'), [applications])
  const latestApp = applications[0] || null

  useEffect(() => {
    let isActive = true
    getCustomerDashboard()
      .then((res) => { if (isActive) setApplications(Array.isArray(res?.data) ? res.data : []) })
      .catch((err) => { if (isActive) toast.error(err.message || 'Unable to fetch dashboard data.') })
      .finally(() => { if (isActive) setIsLoading(false) })
    return () => { isActive = false }
  }, [])

  const handleMenuClick = (menu) => {
    setActiveMenu(menu)
    if (menu === 'My Applications') { navigate('/my-applications'); return }
    if (menu === 'New Onboarding') { navigate('/new-onboarding'); return }
    if (menu === 'Support') toast.info('Support module will be available in next phase.')
  }

  const handleProfileAction = (action) => {
    if (action === 'logout') { logout(); navigate('/login'); return }
    toast.info(`${action} module will be available in next phase.`)
    setShowProfileMenu(false)
  }

  return (
    <div className="dashboard-page dashboard-shell">
      <DashboardSidebar
        menuItems={menuItems}
        activeMenu={activeMenu}
        onMenuClick={handleMenuClick}
        onLogout={() => { logout(); navigate('/login') }}
      />
      <div className="dashboard-content-shell">
        <DashboardHeader
          customerNumber={authState.customerNumber}
          unreadNotifications={unreadNotifications}
          showProfileMenu={showProfileMenu}
          onToggleProfileMenu={() => setShowProfileMenu((p) => !p)}
          onProfileAction={handleProfileAction}
        />
        <main className="dashboard-main">
          {!latestApp && !isLoading
            ? <WelcomeBanner customerNumber={authState.customerNumber} latestApp={latestApp} />
            : null}

          {!isLoading && latestApp ? (() => {
            const meta = getStatusMeta(latestApp.kycStatus)
            const StatusIcon = meta.icon
            const submittedDate = latestApp.submittedAt || latestApp.reviewedAt
            return (
              <>
                {/* Status Hero Card */}
                <section className="app-hero-card">
                  <div className="app-hero-left">
                    <p className="app-hero-welcome">Welcome Back, <strong>{authState.customerNumber}</strong></p>
                    <p className="app-hero-label">Your Application is</p>
                    <div className="app-hero-status-row">
                      <StatusIcon className={`app-hero-icon ${meta.tone}`} size={28} />
                      <h2 className={`app-hero-status ${meta.tone}`}>{meta.label}</h2>
                    </div>
                    <p className="app-hero-desc">{meta.desc}</p>
                    {latestApp.kycStatus === 'APPROVED' ? (
                      <button
                        type="button"
                        className="app-hero-btn"
                        onClick={() => navigate('/my-applications')}
                      >
                        View Application Details
                      </button>
                    ) : (latestApp.kycStatus === 'DRAFT' || latestApp.kycStatus === 'IN_PROGRESS') ? (
                      <button
                        type="button"
                        className="app-hero-btn"
                        onClick={() => {
                          updateOnboardingSession({ referenceNumber: latestApp.referenceNumber, aadhaarNumber: latestApp.aadhaarNumber || '', mobileNumber: latestApp.mobileNumber || '', kycStatus: latestApp.kycStatus, completedSteps: { aadhaarGenerate: true, aadhaarVerify: true, draftCreated: true } })
                          navigate('/onboarding/customer-details')
                        }}
                      >
                        Continue Application
                      </button>
                    ) : latestApp.kycStatus === 'REJECTED' ? (
                      <button
                        type="button"
                        className="app-hero-btn rejected"
                        disabled={resubmitLoading}
                        onClick={async () => {
                          setResubmitLoading(true)
                          await startResubmitFlow(latestApp, navigate, (err) => toast.error(err.message || 'Unable to reopen application.'))
                          setResubmitLoading(false)
                        }}
                      >
                        {resubmitLoading ? 'Opening...' : 'Edit & Resubmit'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="app-hero-btn"
                        onClick={() => navigate('/my-applications')}
                      >
                        View Application Details
                      </button>
                    )}
                  </div>
                  <div className="app-hero-illustration">
                    <img src={bankImage} alt="YK Bank" />
                  </div>
                </section>

                {/* Application Summary */}
                <section className="app-summary-card">
                  <h4 className="app-summary-heading">Application Summary</h4>
                  <div className="app-summary-strip">
                    <div className="app-summary-field">
                      <span className="app-summary-field-label"><FiHash size={13} /> Reference Number</span>
                      <span className="app-summary-field-value blue">{latestApp.referenceNumber || '-'}</span>
                    </div>
                    <div className="app-summary-field">
                      <span className="app-summary-field-label"><FiUser size={13} /> Customer ID</span>
                      <span className="app-summary-field-value blue">{latestApp.customerId || authState.customerNumber || '-'}</span>
                    </div>
                    <div className="app-summary-field">
                      <span className="app-summary-field-label"><FiCreditCard size={13} /> Account Type</span>
                      <span className="app-summary-field-value blue">Savings Account</span>
                    </div>
                    <div className="app-summary-field">
                      <span className="app-summary-field-label"><FiAlertCircle size={13} /> Status</span>
                      <span className={`app-summary-badge ${meta.tone}`}>{meta.label}</span>
                    </div>
                    <div className="app-summary-field">
                      <span className="app-summary-field-label"><FiCalendar size={13} /> Last Updated</span>
                      <span className="app-summary-field-value">
                        {submittedDate
                          ? new Date(submittedDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                          : 'Not updated yet'}
                      </span>
                    </div>
                  </div>
                </section>

                {/* Application Progress */}
                <section className="app-progress-card">
                  <h4 className="app-progress-heading">Application Progress</h4>
                  <div className="app-progress-stepper">
                    {appStatusSteps.map((step, index) => {
                      const done = getAppStepDone(step.key, latestApp.kycStatus)
                      const isRejected = latestApp.kycStatus === 'REJECTED'
                      const isLast = index === appStatusSteps.length - 1
                      return (
                        <div key={step.key} className={`app-progress-step ${done ? (isRejected ? 'rejected-done' : 'done') : ''}`}>
                          <div className="app-progress-circle-wrap">
                            {!isLast && <div className={`app-progress-line ${done ? (isRejected ? 'rejected-done' : 'done') : ''}`} />}
                            <span className="app-progress-circle">{done ? '✓' : ''}</span>
                          </div>
                          <small>{step.label}</small>
                        </div>
                      )
                    })}
                  </div>
                  <div className={`app-progress-note ${meta.tone}`}>
                    <FiAlertCircle size={15} />
                    <span>
                      {latestApp.kycStatus === 'PENDING_REVIEW'
                        ? 'Your application has been submitted successfully and is now under review.'
                        : latestApp.kycStatus === 'REJECTED'
                        ? 'Your application was rejected. You may edit your details and resubmit for review.'
                        : 'Please complete all required steps to submit your application.'}
                    </span>
                  </div>
                </section>
              </>
            )
          })() : null}

          {/* Security note */}
          <div className="dash-security-note">
            <span className="dash-security-icon">&#x1F6E1;</span>
            <div>
              <strong>Your data is safe with us.</strong>
              <p>We use bank-grade security to protect your information.</p>
            </div>
          </div>
        </main>
        <DashboardFooter />
      </div>
    </div>
  )
}

export default CustomerDashboardPage