import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiFileText, FiHome, FiLifeBuoy, FiPlayCircle, FiUser } from 'react-icons/fi'
import DashboardFooter from '../../components/dashboard/Footer/DashboardFooter'
import DashboardHeader from '../../components/dashboard/Header/DashboardHeader'
import DashboardSidebar from '../../components/dashboard/Sidebar/DashboardSidebar'
import { useAuth } from '../../hooks/useAuth'
import { getApplicationFullDetails, getCustomerDashboard } from '../../services/authService'
import { updateOnboardingSession } from '../../utils/onboardingSession'
import { startResubmitFlow } from '../../utils/resubmitHelper'

const STATUS_TONE = {
  APPROVED: 'approved',
  REJECTED: 'rejected',
  PENDING_REVIEW: 'pending',
  IN_PROGRESS: 'warning',
  DRAFT: 'draft',
}

const formatStatus = (s) => {
  if (s === 'PENDING_REVIEW') return 'Pending Review'
  if (s === 'IN_PROGRESS') return 'In Progress'
  if (!s) return '-'
  return s.charAt(0) + s.slice(1).toLowerCase().replaceAll('_', ' ')
}

const fmt = (d) =>
  d
    ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '-'

const appSteps = [
  { key: 'aadhaar', label: 'Aadhaar Verified' },
  { key: 'details', label: 'Customer Details' },
  { key: 'address', label: 'Address Details' },
  { key: 'documents', label: 'Documents Uploaded' },
  { key: 'review', label: 'Review Completed' },
  { key: 'approved', label: 'Approved' },
]

const stepReached = { DRAFT: 1, IN_PROGRESS: 3, PENDING_REVIEW: 6, APPROVED: 6, REJECTED: 6 }

const Field = ({ label, value }) => (
  <div className="preview-field">
    <span className="pf-label">{label}</span>
    <span className="pf-value">{value || '-'}</span>
  </div>
)

const MyApplicationsPage = () => {
  const { authState, logout } = useAuth()
  const navigate = useNavigate()
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [appList, setAppList] = useState([])
  const [selectedRef, setSelectedRef] = useState(null)
  const [appData, setAppData] = useState(null)
  const [loadingList, setLoadingList] = useState(true)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [resubmitLoading, setResubmitLoading] = useState(false)

  const menuItems = [
    { label: 'Dashboard', icon: FiHome },
    { label: 'My Applications', icon: FiFileText },
    { label: 'New Onboarding', icon: FiPlayCircle },
    { label: 'Profile', icon: FiUser },
    { label: 'Support', icon: FiLifeBuoy },
  ]

  useEffect(() => {
    getCustomerDashboard()
      .then((res) => setAppList(Array.isArray(res?.data) ? res.data : []))
      .catch(() => toast.error('Unable to load applications.'))
      .finally(() => setLoadingList(false))
  }, [])

  useEffect(() => {
    if (!selectedRef) return
    setLoadingDetail(true)
    setAppData(null)
    getApplicationFullDetails(selectedRef)
      .then((res) => {
        if (res?.success) setAppData(res.data)
        else toast.error(res?.message || 'Unable to load application details.')
      })
      .catch(() => toast.error('Unable to load application details.'))
      .finally(() => setLoadingDetail(false))
  }, [selectedRef])

  useEffect(() => {
    if (!loadingList && appList.length > 0 && !selectedRef) {
      setSelectedRef(appList[0].referenceNumber)
    }
  }, [loadingList, appList])

  const handleMenuClick = (menu) => {
    if (menu === 'Dashboard') { navigate('/dashboard'); return }
    if (menu === 'New Onboarding') { navigate('/new-onboarding'); return }
    if (menu === 'Support') toast.info('Support module will be available in next phase.')
  }

  const handleProfileAction = (action) => {
    if (action === 'logout') { logout(); navigate('/login'); return }
    toast.info(`${action} module will be available in next phase.`)
    setShowProfileMenu(false)
  }

  const status = appData?.kycStatus || ''
  const tone = STATUS_TONE[status] || 'draft'
  const reached = stepReached[status] || 0

  const addresses = appData?.addressDetails || []
  const permanent = addresses.find((a) => a.addressType === 'PERMANENT') || {}
  const communication = addresses.find((a) => a.addressType === 'COMMUNICATION') || {}
  const documents = appData?.documentDetails || []

  return (
    <div className="dashboard-page dashboard-shell">
      <DashboardSidebar
        menuItems={menuItems}
        activeMenu="My Applications"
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
          {/* ── Page title ── */}
          <div className="myapp-page-header">
            <h2 className="myapp-page-title">My Applications</h2>
            <p className="myapp-page-sub">View and track your onboarding applications</p>
          </div>

          {loadingList ? <p className="section-copy" style={{ padding: '16px' }}>Loading...</p> : null}

          {!loadingList && appList.length === 0 ? (
            <div className="myapp-empty">
              <FiFileText size={36} color="#94a3b8" />
              <p>No applications found. Start a new onboarding to get started.</p>
              <button className="primary-btn" style={{ width: 'auto', minWidth: 180, height: 40, fontSize: 14 }} onClick={() => navigate('/new-onboarding')}>
                Start New Onboarding
              </button>
            </div>
          ) : null}

          {!loadingList && appList.length > 0 ? (
            <div className="myapp-layout">
              {/* ── Left: application list ── */}
              <aside className="myapp-list">
                {appList.map((item) => {
                  const t = STATUS_TONE[item.kycStatus] || 'draft'
                  const active = item.referenceNumber === selectedRef
                  return (
                    <button
                      key={item.referenceNumber}
                      type="button"
                      className={`myapp-list-item ${active ? 'active' : ''}`}
                      onClick={() => setSelectedRef(item.referenceNumber)}
                    >
                      <div className="myapp-list-ref">{item.referenceNumber}</div>
                      <span className={`status-pill ${t}`}>{formatStatus(item.kycStatus)}</span>
                      <div className="myapp-list-date">
                        {item.submittedAt ? `Submitted: ${fmt(item.submittedAt)}` : 'Draft'}
                      </div>
                    </button>
                  )
                })}
              </aside>

              {/* ── Right: full detail ── */}
              <section className="myapp-detail">
                {loadingDetail ? <p className="section-copy">Loading details...</p> : null}

                {!loadingDetail && appData ? (
                  <>
                    {/* Top strip: ref + status */}
                    <div className="myapp-detail-topstrip">
                      <div>
                        <span className="myapp-ref-label">Reference Number</span>
                        <span className="myapp-ref-value">{appData.referenceNumber}</span>
                      </div>
                      <span className={`status-pill ${tone}`}>{formatStatus(status)}</span>
                    </div>

                    {/* Progress stepper */}
                    <div className="myapp-stepper-wrap">
                      {appSteps.map((step, i) => {
                        const done = i < reached
                        const isRejected = status === 'REJECTED'
                        const isLast = i === appSteps.length - 1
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

                    {/* Continue / Edit & Resubmit — only for DRAFT / IN_PROGRESS / REJECTED */}
                    {(status === 'DRAFT' || status === 'IN_PROGRESS' || status === 'REJECTED') ? (
                      <div className="myapp-continue-row">
                        <button
                          type="button"
                          className={`app-hero-btn${status === 'REJECTED' ? ' rejected' : ''}`}
                          disabled={resubmitLoading}
                          onClick={async () => {
                            if (status === 'REJECTED') {
                              setResubmitLoading(true)
                              await startResubmitFlow(
                                { referenceNumber: appData.referenceNumber, aadhaarNumber: appData.aadhaarNumber, mobileNumber: appData.mobileNumber },
                                navigate,
                                (err) => toast.error(err.message || 'Unable to reopen application.')
                              )
                              setResubmitLoading(false)
                            } else {
                              updateOnboardingSession({ referenceNumber: appData.referenceNumber, aadhaarNumber: appData.aadhaarNumber || '', mobileNumber: appData.mobileNumber || '', kycStatus: status, completedSteps: { aadhaarGenerate: true, aadhaarVerify: true, draftCreated: true } })
                              navigate('/onboarding/customer-details')
                            }
                          }}
                        >
                          {resubmitLoading ? 'Opening...' : status === 'REJECTED' ? 'Edit & Resubmit' : 'Continue Application →'}
                        </button>
                        <span className="myapp-continue-note">
                          {status === 'REJECTED'
                            ? 'Update your details and resubmit for review.'
                            : 'Pick up from where you left off.'}
                        </span>
                      </div>
                    ) : null}

                    {/* Application Info */}
                    <article className="preview-detail-card">
                      <div className="preview-detail-head"><h4>Application Info</h4></div>
                      <div className="preview-detail-grid">
                        <Field label="Reference Number" value={appData.referenceNumber} />
                        <Field label="KYC Status" value={formatStatus(appData.kycStatus)} />
                        <Field label="Aadhaar Number" value={appData.aadhaarNumber} />
                        <Field label="Mobile Number" value={appData.mobileNumber} />
                        <Field label="Submitted On" value={fmt(appData.submittedAt)} />
                        <Field label="Reviewed On" value={fmt(appData.reviewedAt)} />
                        {appData.customerId ? <Field label="Customer ID" value={appData.customerId} /> : null}
                        {appData.rejectionReason ? <Field label="Rejection Reason" value={appData.rejectionReason} /> : null}
                      </div>
                    </article>

                    {/* Personal Details */}
                    <article className="preview-detail-card">
                      <div className="preview-detail-head"><h4>Personal Details</h4></div>
                      <div className="preview-detail-grid">
                        <Field label="First Name" value={appData.firstName} />
                        <Field label="Last Name" value={appData.lastName} />
                        <Field label="Guardian Name" value={appData.guardianName} />
                        <Field label="Date of Birth" value={appData.dob} />
                        <Field label="Email" value={appData.email} />
                        <Field label="PAN Number" value={appData.panNumber} />
                      </div>
                    </article>

                    {/* Permanent Address */}
                    {permanent.addressLine1 ? (
                      <article className="preview-detail-card">
                        <div className="preview-detail-head"><h4>Permanent Address</h4></div>
                        <div className="preview-detail-grid">
                          <Field label="Address Line 1" value={permanent.addressLine1} />
                          <Field label="Address Line 2" value={permanent.addressLine2} />
                          <Field label="City" value={permanent.city} />
                          <Field label="State" value={permanent.state} />
                          <Field label="PIN Code" value={permanent.pincode} />
                          <Field label="Country" value={permanent.country} />
                        </div>
                      </article>
                    ) : null}

                    {/* Communication Address */}
                    {communication.addressLine1 ? (
                      <article className="preview-detail-card">
                        <div className="preview-detail-head"><h4>Communication Address</h4></div>
                        <div className="preview-detail-grid">
                          <Field label="Address Line 1" value={communication.addressLine1} />
                          <Field label="Address Line 2" value={communication.addressLine2} />
                          <Field label="City" value={communication.city} />
                          <Field label="State" value={communication.state} />
                          <Field label="PIN Code" value={communication.pincode} />
                          <Field label="Country" value={communication.country} />
                        </div>
                      </article>
                    ) : null}

                    {/* Documents */}
                    {documents.length > 0 ? (
                      <article className="preview-detail-card">
                        <div className="preview-detail-head"><h4>Uploaded Documents</h4></div>
                        <div className="preview-detail-grid">
                          {documents.map((doc) => (
                            <Field key={doc.documentId} label={doc.documentType} value={doc.fileName} />
                          ))}
                        </div>
                      </article>
                    ) : null}
                  </>
                ) : null}
              </section>
            </div>
          ) : null}
        </main>

        <DashboardFooter />
      </div>
    </div>
  )
}

export default MyApplicationsPage
