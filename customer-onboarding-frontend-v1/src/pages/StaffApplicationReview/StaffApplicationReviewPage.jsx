import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiAlertCircle, FiArrowLeft, FiCheckCircle, FiClock,
  FiDownload, FiEye, FiFileText, FiRefreshCw, FiXCircle,
} from 'react-icons/fi'
import DashboardFooter from '../../components/dashboard/Footer/DashboardFooter'
import DashboardHeader from '../../components/dashboard/Header/DashboardHeader'
import DashboardSidebar from '../../components/dashboard/Sidebar/DashboardSidebar'
import {
  approveApplication,
  downloadDocument,
  getApplicationFullDetailsStaff,
  rejectApplication,
} from '../../services/staffService'

/* ─── Document Viewer Modal ─── */
const DocViewerModal = ({ blobUrl, fileName, contentType, onClose }) => {
  if (!blobUrl) return null
  const ext = (fileName || '').split('.').pop().toLowerCase()
  const isImage = contentType?.includes('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(ext)
  const isPdf = contentType?.includes('pdf') || ext === 'pdf'
  return (
    <div className="sar-modal-overlay" onClick={onClose}>
      <div className="sar-docviewer" onClick={(e) => e.stopPropagation()}>
        <div className="sar-docviewer-head">
          <span className="sar-docviewer-title">{fileName || 'Document'}</span>
          <div className="sar-docviewer-actions">
            <a href={blobUrl} download={fileName} className="sar-docviewer-btn download">
              <FiDownload size={14} /> Download
            </a>
            <button type="button" className="sar-docviewer-btn close" onClick={onClose}>
              <FiXCircle size={14} /> Close
            </button>
          </div>
        </div>
        <div className="sar-docviewer-body">
          {isImage && <img src={blobUrl} alt={fileName} className="sar-docviewer-img" />}
          {isPdf && (
            <iframe
              src={`${blobUrl}#toolbar=1&navpanes=0`}
              title={fileName}
              className="sar-docviewer-iframe"
            />
          )}
          {!isImage && !isPdf && (
            <div className="sar-docviewer-fallback">
              <FiFileText size={40} />
              <p>Cannot preview this file type.</p>
              <a href={blobUrl} download={fileName} className="sar-docviewer-btn download">Download to view</a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* ─── Confirm Modal ─── */
const ConfirmModal = ({ open, title, message, confirmLabel, confirmCls, onConfirm, onCancel }) => {
  if (!open) return null
  return (
    <div className="sar-modal-overlay" onClick={onCancel}>
      <div className="sar-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="sar-modal-title">{title}</h3>
        <p className="sar-modal-message">{message}</p>
        <div className="sar-modal-actions">
          <button type="button" className="sar-modal-cancel" onClick={onCancel}>Cancel</button>
          <button type="button" className={`sar-modal-confirm ${confirmCls}`} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}

/* ─── helpers ─── */
const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'
const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'

const TABS = ['Customer Details', 'Address', 'Documents', 'Preview']

/* ─── sub-components ─── */
const Field = ({ label, value }) => (
  <div className="sar-field">
    <span className="sar-field-label">{label}</span>
    <span className="sar-field-value">{value || '-'}</span>
  </div>
)

const StatusBadge = ({ status }) => {
  const map = {
    PENDING_REVIEW: { label: 'Pending Review', cls: 'pending' },
    APPROVED:       { label: 'Approved',        cls: 'approved' },
    REJECTED:       { label: 'Rejected',        cls: 'rejected' },
    DRAFT:          { label: 'Draft',           cls: 'draft' },
    IN_PROGRESS:    { label: 'In Progress',     cls: 'draft' },
  }
  const { label, cls } = map[status] || { label: status, cls: 'draft' }
  return <span className={`sar-status-badge ${cls}`}>{label}</span>
}

const SkeletonBlock = ({ h = 16, w = '100%' }) => (
  <div className="sar-skeleton" style={{ height: h, width: w, borderRadius: 6 }} />
)

/* ─── main page ─── */
const StaffApplicationReviewPage = () => {
  const { referenceNumber } = useParams()
  const navigate = useNavigate()
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [activeTab, setActiveTab] = useState('Customer Details')
  const [appData, setAppData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [actionLoading, setActionLoading] = useState(false)
  const [modal, setModal] = useState({ open: false, type: null })
  const [docViewer, setDocViewer] = useState({ blobUrl: null, fileName: null, contentType: null })

  const staffAuth = (() => {
    try { return JSON.parse(localStorage.getItem('ykb_staff_auth') || '{}') } catch { return {} }
  })()
  const staffName = [staffAuth.firstName, staffAuth.lastName].filter(Boolean).join(' ') || 'Staff User'

  const loadData = () => {
    setLoading(true)
    setError(null)
    getApplicationFullDetailsStaff(referenceNumber)
      .then((res) => {
        if (res?.success) setAppData(res.data)
        else setError(res?.message || 'Unable to load application details.')
      })
      .catch((err) => setError(err.message || 'Unable to load application details.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadData() }, [referenceNumber])

  const handleApprove = async () => {
    setModal({ open: true, type: 'approve' })
  }

  const doApprove = async () => {
    setModal({ open: false, type: null })
    setActionLoading(true)
    try {
      const res = await approveApplication(referenceNumber)
      if (!res?.success) throw new Error(res?.message || 'Approval failed.')
      toast.success('Application Approved Successfully')
      loadData()
    } catch (err) {
      toast.error(err.message || 'Approval Failed')
    } finally {
      setActionLoading(false)
    }
  }

  const handleReject = async () => {
    if (!rejectionReason.trim()) { toast.error('Please enter a rejection reason.'); return }
    setModal({ open: true, type: 'reject' })
  }

  const doReject = async () => {
    setModal({ open: false, type: null })
    setActionLoading(true)
    try {
      const res = await rejectApplication(referenceNumber, rejectionReason.trim())
      if (!res?.success) throw new Error(res?.message || 'Rejection failed.')
      toast.success('Application Rejected Successfully')
      setRejectionReason('')
      loadData()
    } catch (err) {
      toast.error(err.message || 'Rejection Failed')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDocAction = async (docId, fileName, mode) => {
    try {
      const res = await downloadDocument(docId)
      // Determine MIME type: extension wins over server header (server often sends octet-stream)
      const ext = (fileName || '').split('.').pop().toLowerCase()
      const EXT_MIME = {
        pdf: 'application/pdf',
        jpg: 'image/jpeg', jpeg: 'image/jpeg',
        png: 'image/png', gif: 'image/gif',
        webp: 'image/webp', bmp: 'image/bmp',
      }
      const serverType = (res.data.type || res.headers['content-type'] || '').split(';')[0].trim()
      // Prefer extension-derived MIME; fall back to server type if no mapping found
      const contentType = EXT_MIME[ext] || serverType || 'application/octet-stream'
      // Always create a new blob with the resolved MIME type so the browser renders correctly
      const blob = new Blob([res.data], { type: contentType })
      const url = URL.createObjectURL(blob)
      if (mode === 'view') {
        setDocViewer({ blobUrl: url, fileName, contentType })
      } else {
        const a = document.createElement('a')
        a.href = url
        a.download = fileName || `document_${docId}`
        a.click()
        toast.success('Document Download Started')
        setTimeout(() => URL.revokeObjectURL(url), 10000)
      }
    } catch {
      toast.error('Unable to load document.')
    }
  }

  const closeDocViewer = () => {
    if (docViewer.blobUrl) URL.revokeObjectURL(docViewer.blobUrl)
    setDocViewer({ blobUrl: null, fileName: null, contentType: null })
  }

  const handleLogout = () => { localStorage.removeItem('ykb_staff_auth'); navigate('/login') }

  const menuItems = [
    { label: 'Dashboard', icon: FiFileText },
    { label: 'Pending Applications', icon: FiClock },
    { label: 'Rejected Applications', icon: FiAlertCircle },
    { label: 'Approved Applications', icon: FiCheckCircle },
  ]

  const handleMenuClick = (menu) => {
    if (menu === 'Dashboard') navigate('/staff/dashboard')
    else if (menu === 'Pending Applications') navigate('/staff/pending-applications')
    else if (menu === 'Rejected Applications') navigate('/staff/rejected-applications')
    else if (menu === 'Approved Applications') navigate('/staff/approved-applications')
  }

  const status = appData?.kycStatus
  const isPending = status === 'PENDING_REVIEW'
  const permanent = appData?.addressDetails?.find((a) => a.addressType === 'PERMANENT') || {}
  const communication = appData?.addressDetails?.find((a) => a.addressType === 'COMMUNICATION') || {}
  const documents = appData?.documentDetails || []

  const DOC_LABELS = { AADHAAR: 'Aadhaar Card', PAN: 'PAN Card', PHOTO: 'Photograph' }

  return (
    <div className="dashboard-page dashboard-shell">
      <DocViewerModal
        blobUrl={docViewer.blobUrl}
        fileName={docViewer.fileName}
        contentType={docViewer.contentType}
        onClose={closeDocViewer}
      />
      <ConfirmModal
        open={modal.open}
        title={modal.type === 'approve' ? 'Approve Application' : 'Reject Application'}
        message={
          modal.type === 'approve'
            ? 'Are you sure you want to approve this application? A Customer ID will be generated and the account will be created.'
            : `Are you sure you want to reject this application? Reason: "${rejectionReason}"`
        }
        confirmLabel={modal.type === 'approve' ? 'Approve' : 'Reject'}
        confirmCls={modal.type === 'approve' ? 'approve' : 'reject'}
        onConfirm={modal.type === 'approve' ? doApprove : doReject}
        onCancel={() => setModal({ open: false, type: null })}
      />
      <DashboardSidebar
        menuItems={menuItems}
        activeMenu=""
        onMenuClick={handleMenuClick}
        onLogout={handleLogout}
      />
      <div className="dashboard-content-shell">
        <DashboardHeader
          title="Application Review"
          customerNumber={staffName}
          unreadNotifications={0}
          showProfileMenu={showProfileMenu}
          onToggleProfileMenu={() => setShowProfileMenu((p) => !p)}
          onProfileAction={(action) => { if (action === 'logout') handleLogout() }}
        />

        <main className="dashboard-main">

          {/* ── Back + Title ── */}
          <div className="sar-page-top">
            <button type="button" className="sar-back-btn" onClick={() => navigate('/staff/dashboard')}>
              <FiArrowLeft size={15} /> Back to Applications
            </button>
            <div className="sar-title-row">
              <div className="sar-title-left">
                <h2 className="sar-page-title">Application Review</h2>
                {referenceNumber && <span className="sar-ref-tag">Ref No: {referenceNumber}</span>}
              </div>
              {!loading && appData && <StatusBadge status={status} />}
            </div>
          </div>

          {/* ── Loading ── */}
          {loading && (
            <div className="sar-card">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 20, marginBottom: 24 }}>
                {[1,2,3,4,5].map((i) => <SkeletonBlock key={i} h={40} />)}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[1,2,3,4,5,6].map((i) => <SkeletonBlock key={i} h={52} />)}
              </div>
            </div>
          )}

          {/* ── Error ── */}
          {!loading && error && (
            <div className="sar-card sar-error-card">
              <FiAlertCircle size={28} color="#dc2626" />
              <h4>Unable to Load Application</h4>
              <p>{error}</p>
              <button type="button" className="sar-retry-btn" onClick={loadData}>
                <FiRefreshCw size={14} /> Retry
              </button>
            </div>
          )}

          {/* ── Main content ── */}
          {!loading && appData && (
            <div className="sar-layout">
              <div className="sar-main">

                {/* Summary strip */}
                <div className="sar-summary-strip">
                  <div className="sar-summary-field">
                    <span className="sar-summary-label">Customer Name</span>
                    <span className="sar-summary-value">{[appData.firstName, appData.lastName].filter(Boolean).join(' ') || '-'}</span>
                  </div>
                  <div className="sar-summary-field">
                    <span className="sar-summary-label">Mobile Number</span>
                    <span className="sar-summary-value">{appData.mobileNumber || '-'}</span>
                  </div>
                  <div className="sar-summary-field">
                    <span className="sar-summary-label">Application Date</span>
                    <span className="sar-summary-value">{fmtDateTime(appData.submittedAt)}</span>
                  </div>
                  <div className="sar-summary-field">
                    <span className="sar-summary-label">Current Status</span>
                    <StatusBadge status={status} />
                  </div>
                  {appData.customerId && (
                    <div className="sar-summary-field">
                      <span className="sar-summary-label">Customer ID</span>
                      <span className="sar-summary-value blue">{appData.customerId}</span>
                    </div>
                  )}
                </div>

                {/* Tabs */}
                <div className="sar-tabs-bar">
                  {TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      className={`sar-tab ${activeTab === tab ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab)}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* ── Customer Details ── */}
                {activeTab === 'Customer Details' && (
                  <div className="sar-card">
                    <div className="sar-fields-grid">
                      <Field label="Full Name" value={[appData.firstName, appData.lastName].filter(Boolean).join(' ')} />
                      <Field label="Guardian Name" value={appData.guardianName} />
                      <Field label="Date of Birth" value={fmtDate(appData.dob)} />
                      <Field label="Mobile Number" value={appData.mobileNumber} />
                      <Field label="Email Address" value={appData.email} />
                      <Field label="Aadhaar Number" value={appData.aadhaarNumber} />
                      <Field label="PAN Number" value={appData.panNumber} />
                      {appData.customerId && <Field label="Customer ID" value={appData.customerId} />}
                    </div>
                  </div>
                )}

                {/* ── Address ── */}
                {activeTab === 'Address' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {[{ label: 'Permanent Address', data: permanent }, { label: 'Communication Address', data: communication }].map(({ label, data }) => (
                      <div key={label} className="sar-card">
                        <h4 className="sar-card-title">{label}</h4>
                        {Object.keys(data).length <= 1 ? (
                          <p className="sar-empty-text">No address details available.</p>
                        ) : (
                          <div className="sar-fields-grid">
                            <Field label="Address Line 1" value={data.addressLine1} />
                            <Field label="Address Line 2" value={data.addressLine2} />
                            <Field label="City" value={data.city} />
                            <Field label="State" value={data.state} />
                            <Field label="Country" value={data.country || 'India'} />
                            <Field label="Pincode" value={data.pincode} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* ── Documents ── */}
                {activeTab === 'Documents' && (
                  <div className="sar-card">
                    <h4 className="sar-card-title">Uploaded Documents</h4>
                    {documents.length === 0 ? (
                      <p className="sar-empty-text">No documents uploaded yet.</p>
                    ) : (
                      <div className="sar-doc-list">
                        {documents.map((doc) => (
                          <div key={doc.documentId} className="sar-doc-row">
                            <div className="sar-doc-info">
                              <div className="sar-doc-icon"><FiFileText size={18} /></div>
                              <div>
                                <p className="sar-doc-name">{DOC_LABELS[doc.documentType] || doc.documentType}</p>
                                <p className="sar-doc-meta">
                                  {doc.fileName} &nbsp;·&nbsp; Uploaded {fmtDate(doc.uploadedAt)}
                                </p>
                              </div>
                            </div>
                            <div className="sar-doc-status-wrap">
                              <span className={`sar-doc-status ${(doc.documentStatus || '').toLowerCase()}`}>
                                {doc.documentStatus || 'UPLOADED'}
                              </span>
                              <div className="sar-doc-actions">
                                <button
                                  type="button"
                                  className="staff-action-btn view"
                                  onClick={() => handleDocAction(doc.documentId, doc.fileName, 'view')}
                                >
                                  <FiEye size={13} /> View
                                </button>
                                <button
                                  type="button"
                                  className="staff-action-btn edit"
                                  onClick={() => handleDocAction(doc.documentId, doc.fileName, 'download')}
                                >
                                  <FiDownload size={13} /> Download
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* ── Preview ── */}
                {activeTab === 'Preview' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="sar-card">
                      <h4 className="sar-card-title">Application Summary</h4>
                      <div className="sar-fields-grid">
                        <Field label="Reference Number" value={appData.referenceNumber} />
                        <Field label="KYC Status" value={status?.replaceAll('_', ' ')} />
                        <Field label="Customer Name" value={[appData.firstName, appData.lastName].filter(Boolean).join(' ')} />
                        <Field label="Mobile Number" value={appData.mobileNumber} />
                        <Field label="Aadhaar Number" value={appData.aadhaarNumber} />
                        <Field label="PAN Number" value={appData.panNumber} />
                        <Field label="Submitted On" value={fmtDateTime(appData.submittedAt)} />
                        <Field label="Reviewed On" value={fmtDateTime(appData.reviewedAt)} />
                        {appData.customerId && <Field label="Customer ID" value={appData.customerId} />}
                        {appData.rejectionReason && <Field label="Rejection Reason" value={appData.rejectionReason} />}
                      </div>
                    </div>
                    <div className="sar-card">
                      <h4 className="sar-card-title">Address Summary</h4>
                      <div className="sar-fields-grid">
                        <Field label="Permanent – City" value={permanent.city} />
                        <Field label="Permanent – State" value={permanent.state} />
                        <Field label="Permanent – Pincode" value={permanent.pincode} />
                        <Field label="Communication – City" value={communication.city} />
                        <Field label="Communication – State" value={communication.state} />
                        <Field label="Communication – Pincode" value={communication.pincode} />
                      </div>
                    </div>
                    <div className="sar-card">
                      <h4 className="sar-card-title">Documents ({documents.length})</h4>
                      {documents.length === 0 ? <p className="sar-empty-text">No documents uploaded.</p> : (
                        <div className="sar-doc-list">
                          {documents.map((doc) => (
                            <div key={doc.documentId} className="sar-doc-row compact">
                              <span className="sar-doc-name">{DOC_LABELS[doc.documentType] || doc.documentType}</span>
                              <span className={`sar-doc-status ${(doc.documentStatus || '').toLowerCase()}`}>{doc.documentStatus || 'UPLOADED'}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Approved result card */}
                {status === 'APPROVED' && (
                  <div className="sar-result-card approved">
                    <FiCheckCircle size={22} />
                    <div>
                      <strong>Application Approved</strong>
                      <p>Customer account has been created successfully.</p>
                      {appData.customerId && <p>Customer ID: <strong>{appData.customerId}</strong></p>}
                      {appData.reviewedAt && <p>Approved On: {fmtDate(appData.reviewedAt)}</p>}
                    </div>
                  </div>
                )}

                {/* Rejected result card */}
                {status === 'REJECTED' && (
                  <div className="sar-result-card rejected">
                    <FiXCircle size={22} />
                    <div>
                      <strong>Application Rejected</strong>
                      {appData.rejectionReason && <p>Reason: {appData.rejectionReason}</p>}
                      {appData.reviewedAt && <p>Rejected On: {fmtDate(appData.reviewedAt)}</p>}
                    </div>
                  </div>
                )}

              </div>

              {/* ── Right: Action Panel (only for PENDING_REVIEW) ── */}
              {isPending && (
                <aside className="sar-action-panel">
                  {/* Approve */}
                  <div className="sar-action-card approve">
                    <div className="sar-action-head">
                      <FiCheckCircle size={18} className="sar-action-icon approve" />
                      <div>
                        <p className="sar-action-title approve">Approve Application</p>
                        <p className="sar-action-desc">On approval, Customer ID will be generated and account will be created.</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="sar-approve-btn"
                      onClick={handleApprove}
                      disabled={actionLoading}
                    >
                      {actionLoading ? 'Processing...' : 'Approve Application'}
                    </button>
                  </div>

                  {/* Reject */}
                  <div className="sar-action-card reject">
                    <div className="sar-action-head">
                      <FiXCircle size={18} className="sar-action-icon reject" />
                      <div>
                        <p className="sar-action-title reject">Reject Application</p>
                        <p className="sar-action-desc">Provide reason for rejection.</p>
                      </div>
                    </div>
                    <label className="sar-reject-label">Rejection Reason <span>*</span></label>
                    <textarea
                      className="sar-reject-textarea"
                      placeholder="Enter rejection reason"
                      maxLength={500}
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      rows={4}
                    />
                    <p className="sar-char-count">{rejectionReason.length}/500</p>
                    <button
                      type="button"
                      className="sar-reject-btn"
                      onClick={handleReject}
                      disabled={actionLoading || !rejectionReason.trim()}
                    >
                      {actionLoading ? 'Processing...' : 'Reject Application'}
                    </button>
                  </div>

                  {/* Warning note */}
                  <div className="sar-warning-note">
                    <FiAlertCircle size={15} />
                    <span>Please verify all the details and documents carefully before approving or rejecting the application.</span>
                  </div>
                </aside>
              )}
            </div>
          )}
        </main>

        <DashboardFooter />
      </div>
    </div>
  )
}

export default StaffApplicationReviewPage
