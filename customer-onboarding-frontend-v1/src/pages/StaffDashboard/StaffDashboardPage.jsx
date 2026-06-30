import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiEdit2,
  FiEye,
  FiFileText,
  FiHome,
  FiLifeBuoy,
  FiUsers,
  FiBarChart2,
  FiUser,
  FiPlayCircle,
} from 'react-icons/fi'
import DashboardHeader from '../../components/dashboard/Header/DashboardHeader'
import DashboardSidebar from '../../components/dashboard/Sidebar/DashboardSidebar'
import DashboardFooter from '../../components/dashboard/Footer/DashboardFooter'
import { getStaffDashboard, getStaffPendingApplications, getStaffRejectedApplications } from '../../services/staffService'

const fmt = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'

const SkeletonRow = () => (
  <tr className="staff-skeleton-row">
    {[1, 2, 3, 4].map((i) => (
      <td key={i}><div className="staff-skeleton-cell" /></td>
    ))}
  </tr>
)

const StaffDashboardPage = () => {
  const navigate = useNavigate()
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [counts, setCounts] = useState(null)
  const [pending, setPending] = useState([])
  const [rejected, setRejected] = useState([])
  const [loading, setLoading] = useState(true)

  const staffAuth = (() => {
    try { return JSON.parse(localStorage.getItem('ykb_staff_auth') || '{}') } catch { return {} }
  })()

  const staffName = [staffAuth.firstName, staffAuth.lastName].filter(Boolean).join(' ') || 'Staff User'

  const menuItems = [
    { label: 'Dashboard', icon: FiHome },
    { label: 'Pending Applications', icon: FiClock },
    { label: 'Rejected Applications', icon: FiAlertCircle },
    { label: 'Approved Applications', icon: FiCheckCircle },
    { label: 'Customers', icon: FiUsers },
    { label: 'Reports', icon: FiBarChart2 },
    { label: 'Profile', icon: FiUser },
    { label: 'Support', icon: FiLifeBuoy },
  ]

  useEffect(() => {
    let active = true
    Promise.all([
      getStaffDashboard(),
      getStaffPendingApplications(),
      getStaffRejectedApplications(),
    ])
      .then(([dash, pend, rej]) => {
        if (!active) return
        if (dash?.success) setCounts(dash.data)
        if (pend?.success) setPending(Array.isArray(pend.data) ? pend.data : [])
        if (rej?.success) setRejected(Array.isArray(rej.data) ? rej.data : [])
      })
      .catch((err) => { if (active) toast.error(err.message || 'Failed to load dashboard data.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const handleMenuClick = (menu) => {
    setActiveMenu(menu)
    if (menu === 'Pending Applications') { navigate('/staff/pending-applications'); return }
    if (menu === 'Rejected Applications') { navigate('/staff/rejected-applications'); return }
    if (menu === 'Approved Applications') { navigate('/staff/approved-applications'); return }
    if (menu === 'Support') toast.info('Support module will be available soon.')
  }

  const handleLogout = () => {
    localStorage.removeItem('ykb_staff_auth')
    navigate('/login')
  }

  const handleProfileAction = (action) => {
    if (action === 'logout') { handleLogout(); return }
    toast.info(`${action} module coming soon.`)
    setShowProfileMenu(false)
  }

  return (
    <div className="dashboard-page dashboard-shell">
      <DashboardSidebar
        menuItems={menuItems}
        activeMenu={activeMenu}
        onMenuClick={handleMenuClick}
        onLogout={handleLogout}
      />

      <div className="dashboard-content-shell">
        <DashboardHeader
          title="Dashboard"
          customerNumber={staffName}
          unreadNotifications={counts?.pendingReviewCount || 0}
          showProfileMenu={showProfileMenu}
          onToggleProfileMenu={() => setShowProfileMenu((p) => !p)}
          onProfileAction={handleProfileAction}
        />

        <main className="dashboard-main">

          {/* ── Stat cards ── */}
          <div className="staff-stat-row">
            <div className="staff-stat-card pending">
              <div className="staff-stat-icon-wrap pending">
                <FiClock size={26} />
              </div>
              <div className="staff-stat-body">
                <p className="staff-stat-title">Pending Applications</p>
                <h2 className="staff-stat-count pending">
                  {loading ? <span className="staff-skeleton-num" /> : (counts?.pendingReviewCount ?? '-')}
                </h2>
                <p className="staff-stat-sub">Awaiting review</p>
              </div>
            </div>

            <div className="staff-stat-card rejected">
              <div className="staff-stat-icon-wrap rejected">
                <FiAlertCircle size={26} />
              </div>
              <div className="staff-stat-body">
                <p className="staff-stat-title">Rejected Applications</p>
                <h2 className="staff-stat-count rejected">
                  {loading ? <span className="staff-skeleton-num" /> : (counts?.rejectedCount ?? '-')}
                </h2>
                <p className="staff-stat-sub">Require attention</p>
              </div>
            </div>

            <div className="staff-stat-card approved">
              <div className="staff-stat-icon-wrap approved">
                <FiCheckCircle size={26} />
              </div>
              <div className="staff-stat-body">
                <p className="staff-stat-title">Approved Applications</p>
                <h2 className="staff-stat-count approved">
                  {loading ? <span className="staff-skeleton-num" /> : (counts?.approvedCount ?? '-')}
                </h2>
                <p className="staff-stat-sub">Successfully approved</p>
              </div>
            </div>
          </div>

          {/* ── Two-column tables ── */}
          <div className="staff-tables-row">

            {/* Pending table */}
            <section className="staff-table-card">
              <div className="staff-table-head">
                <h3 className="staff-table-title">Pending Applications</h3>
                <button
                  type="button"
                  className="staff-viewall-btn"
                  onClick={() => navigate('/staff/pending-applications')}
                >
                  View All →
                </button>
              </div>
              <table className="staff-table">
                <thead>
                  <tr>
                    <th>Reference Number</th>
                    <th>Customer Name</th>
                    <th>Submitted On</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading
                    ? Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
                    : pending.length === 0
                    ? (
                      <tr>
                        <td colSpan={4} className="staff-empty-cell">
                          <FiFileText size={20} />
                          <span>No pending applications</span>
                        </td>
                      </tr>
                    )
                    : pending.slice(0, 5).map((app) => (
                      <tr key={app.referenceNumber}>
                        <td>
                          <button
                            type="button"
                            className="staff-ref-link"
                            onClick={() => navigate(`/staff/application/${app.referenceNumber}`)}
                          >
                            {app.referenceNumber}
                          </button>
                        </td>
                        <td>{[app.firstName, app.lastName].filter(Boolean).join(' ') || '-'}</td>
                        <td>{fmt(app.submittedAt)}</td>
                        <td>
                          <div className="staff-action-btns">
                            <button
                              type="button"
                              className="staff-action-btn view"
                              onClick={() => navigate(`/staff/application/${app.referenceNumber}`)}
                            >
                              <FiEye size={13} /> View
                            </button>
                            <button
                              type="button"
                              className="staff-action-btn edit"
                              onClick={() => navigate(`/staff/application/${app.referenceNumber}/review`)}
                            >
                              <FiEdit2 size={13} /> Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {!loading && pending.length > 0 && (
                <p className="staff-table-footer">
                  Showing 1 to {Math.min(pending.length, 5)} of {pending.length} entries
                </p>
              )}
            </section>

            {/* Rejected table */}
            <section className="staff-table-card">
              <div className="staff-table-head">
                <h3 className="staff-table-title">Rejected Applications</h3>
                <button
                  type="button"
                  className="staff-viewall-btn"
                  onClick={() => navigate('/staff/rejected-applications')}
                >
                  View All →
                </button>
              </div>
              <table className="staff-table">
                <thead>
                  <tr>
                    <th>Reference Number</th>
                    <th>Customer Name</th>
                    <th>Rejected On</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading
                    ? Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
                    : rejected.length === 0
                    ? (
                      <tr>
                        <td colSpan={4} className="staff-empty-cell">
                          <FiFileText size={20} />
                          <span>No rejected applications</span>
                        </td>
                      </tr>
                    )
                    : rejected.slice(0, 5).map((app) => (
                      <tr key={app.referenceNumber}>
                        <td>
                          <button
                            type="button"
                            className="staff-ref-link"
                            onClick={() => navigate(`/staff/application/${app.referenceNumber}`)}
                          >
                            {app.referenceNumber}
                          </button>
                        </td>
                        <td>{[app.firstName, app.lastName].filter(Boolean).join(' ') || '-'}</td>
                        <td>{fmt(app.submittedAt)}</td>
                        <td>
                          <div className="staff-action-btns">
                            <button
                              type="button"
                              className="staff-action-btn view"
                              onClick={() => navigate(`/staff/application/${app.referenceNumber}`)}
                            >
                              <FiEye size={13} /> View
                            </button>
                            <button
                              type="button"
                              className="staff-action-btn edit"
                              onClick={() => navigate(`/staff/application/${app.referenceNumber}/review`)}
                            >
                              <FiEdit2 size={13} /> Edit
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {!loading && rejected.length > 0 && (
                <p className="staff-table-footer">
                  Showing 1 to {Math.min(rejected.length, 5)} of {rejected.length} entries
                </p>
              )}
            </section>

          </div>
        </main>

        <DashboardFooter />
      </div>
    </div>
  )
}

export default StaffDashboardPage
