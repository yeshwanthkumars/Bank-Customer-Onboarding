import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiAlertCircle, FiCheckCircle, FiClock, FiEdit2,
  FiEye, FiFileText, FiHome, FiLifeBuoy, FiSearch, FiUser,
} from 'react-icons/fi'
import DashboardFooter from '../../components/dashboard/Footer/DashboardFooter'
import DashboardHeader from '../../components/dashboard/Header/DashboardHeader'
import DashboardSidebar from '../../components/dashboard/Sidebar/DashboardSidebar'
import {
  getStaffApprovedApplications,
  getStaffPendingApplications,
  getStaffRejectedApplications,
} from '../../services/staffService'

const CONFIG = {
  pending: {
    title: 'Pending Applications',
    menu: 'Pending Applications',
    icon: FiClock,
    tone: 'pending',
    fetchFn: getStaffPendingApplications,
    emptyMsg: 'No pending applications at the moment.',
    cols: ['Reference Number', 'Customer Name', 'Mobile Number', 'Submitted On', 'Actions'],
  },
  rejected: {
    title: 'Rejected Applications',
    menu: 'Rejected Applications',
    icon: FiAlertCircle,
    tone: 'rejected',
    fetchFn: getStaffRejectedApplications,
    emptyMsg: 'No rejected applications found.',
    cols: ['Reference Number', 'Customer Name', 'Mobile Number', 'Submitted On', 'Actions'],
  },
  approved: {
    title: 'Approved Applications',
    menu: 'Approved Applications',
    icon: FiCheckCircle,
    tone: 'approved',
    fetchFn: getStaffApprovedApplications,
    emptyMsg: 'No approved applications yet.',
    cols: ['Reference Number', 'Customer Name', 'Mobile Number', 'Submitted On', 'Actions'],
  },
}

const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'

const StatusBadge = ({ tone }) => {
  const labels = { pending: 'Pending Review', rejected: 'Rejected', approved: 'Approved' }
  return <span className={`sar-status-badge ${tone}`}>{labels[tone] || tone}</span>
}

const SkeletonRow = ({ cols }) => (
  <tr className="staff-skeleton-row">
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i}><div className="staff-skeleton-cell" /></td>
    ))}
  </tr>
)

const StaffApplicationListPage = ({ type }) => {
  const navigate = useNavigate()
  const cfg = CONFIG[type]
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 10

  const staffAuth = (() => {
    try { return JSON.parse(localStorage.getItem('ykb_staff_auth') || '{}') } catch { return {} }
  })()
  const staffName = [staffAuth.firstName, staffAuth.lastName].filter(Boolean).join(' ') || 'Staff User'

  const menuItems = [
    { label: 'Dashboard', icon: FiHome },
    { label: 'Pending Applications', icon: FiClock },
    { label: 'Rejected Applications', icon: FiAlertCircle },
    { label: 'Approved Applications', icon: FiCheckCircle },
    { label: 'Profile', icon: FiUser },
    { label: 'Support', icon: FiLifeBuoy },
  ]

  const load = () => {
    setLoading(true)
    setError(null)
    cfg.fetchFn()
      .then((res) => {
        if (res?.success) setApps(Array.isArray(res.data) ? res.data : [])
        else setError(res?.message || 'Unable to load applications.')
      })
      .catch((err) => setError(err.message || 'Unable to load applications.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [type])

  const handleMenuClick = (menu) => {
    if (menu === 'Dashboard') navigate('/staff/dashboard')
    else if (menu === 'Pending Applications') navigate('/staff/pending-applications')
    else if (menu === 'Rejected Applications') navigate('/staff/rejected-applications')
    else if (menu === 'Approved Applications') navigate('/staff/approved-applications')
    else if (menu === 'Support') toast.info('Support module coming soon.')
  }

  const handleLogout = () => { localStorage.removeItem('ykb_staff_auth'); navigate('/login') }

  const filtered = apps.filter((a) => {
    const q = search.toLowerCase()
    const name = [a.firstName, a.lastName].join(' ').toLowerCase()
    return !q || a.referenceNumber?.toLowerCase().includes(q) || name.includes(q) || a.mobileNumber?.includes(q)
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <div className="dashboard-page dashboard-shell">
      <DashboardSidebar
        menuItems={menuItems}
        activeMenu={cfg.menu}
        onMenuClick={handleMenuClick}
        onLogout={handleLogout}
      />
      <div className="dashboard-content-shell">
        <DashboardHeader
          customerNumber={staffName}
          unreadNotifications={0}
          showProfileMenu={showProfileMenu}
          onToggleProfileMenu={() => setShowProfileMenu((p) => !p)}
          onProfileAction={(action) => { if (action === 'logout') handleLogout() }}
        />

        <main className="dashboard-main">
          {/* Page header */}
          <div className="sal-page-header">
            <div className="sal-header-left">
              <div className={`sal-header-icon ${type}`}><cfg.icon size={22} /></div>
              <div>
                <h2 className="sal-page-title">{cfg.title}</h2>
                <p className="sal-page-sub">
                  {loading ? 'Loading...' : `${filtered.length} application${filtered.length !== 1 ? 's' : ''} found`}
                </p>
              </div>
            </div>
            {/* Search */}
            <div className="sal-search-wrap">
              <FiSearch size={14} className="sal-search-icon" />
              <input
                type="text"
                className="sal-search-input"
                placeholder="Search by reference, name or mobile..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              />
            </div>
          </div>

          {/* Table card */}
          <section className="staff-table-card" style={{ borderRadius: 16 }}>
            {error ? (
              <div className="sar-error-card">
                <FiAlertCircle size={26} color="#dc2626" />
                <h4>Unable to Load Applications</h4>
                <p>{error}</p>
                <button type="button" className="sar-retry-btn" onClick={load}>Retry</button>
              </div>
            ) : (
              <>
                <table className="staff-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      {cfg.cols.map((c) => <th key={c}>{c}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {loading
                      ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={cfg.cols.length + 1} />)
                      : paginated.length === 0
                      ? (
                        <tr>
                          <td colSpan={cfg.cols.length + 1} className="staff-empty-cell">
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '24px 0', color: '#94a3b8' }}>
                              <FiFileText size={28} />
                              <span>{search ? 'No matching applications.' : cfg.emptyMsg}</span>
                            </div>
                          </td>
                        </tr>
                      )
                      : paginated.map((app, idx) => (
                        <tr key={app.referenceNumber}>
                          <td className="sal-row-no">{(page - 1) * PAGE_SIZE + idx + 1}</td>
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
                          <td>{app.mobileNumber || '-'}</td>
                          <td>{fmtDateTime(app.submittedAt)}</td>
                          <td>
                            <div className="staff-action-btns">
                              <button
                                type="button"
                                className="staff-action-btn view"
                                onClick={() => navigate(`/staff/application/${app.referenceNumber}`)}
                              >
                                <FiEye size={13} /> View
                              </button>
                              {type === 'pending' && (
                                <button
                                  type="button"
                                  className="staff-action-btn edit"
                                  onClick={() => navigate(`/staff/application/${app.referenceNumber}/review`)}
                                >
                                  <FiEdit2 size={13} /> Review
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>

                {/* Pagination */}
                {!loading && filtered.length > PAGE_SIZE && (
                  <div className="sal-pagination">
                    <span className="sal-pagination-info">
                      Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} entries
                    </span>
                    <div className="sal-pagination-btns">
                      <button
                        type="button"
                        className="sal-page-btn"
                        disabled={page === 1}
                        onClick={() => setPage((p) => p - 1)}
                      >
                        ← Prev
                      </button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                        .reduce((acc, p, i, arr) => {
                          if (i > 0 && arr[i - 1] !== p - 1) acc.push('...')
                          acc.push(p)
                          return acc
                        }, [])
                        .map((p, i) =>
                          p === '...'
                            ? <span key={`e${i}`} className="sal-page-ellipsis">…</span>
                            : <button key={p} type="button" className={`sal-page-btn num ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                        )}
                      <button
                        type="button"
                        className="sal-page-btn"
                        disabled={page === totalPages}
                        onClick={() => setPage((p) => p + 1)}
                      >
                        Next →
                      </button>
                    </div>
                  </div>
                )}

                {!loading && filtered.length > 0 && filtered.length <= PAGE_SIZE && (
                  <p className="staff-table-footer">
                    Showing {filtered.length} of {apps.length} entries
                  </p>
                )}
              </>
            )}
          </section>
        </main>

        <DashboardFooter />
      </div>
    </div>
  )
}

export default StaffApplicationListPage
