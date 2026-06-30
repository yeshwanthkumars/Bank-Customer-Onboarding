import { FaSignOutAlt } from 'react-icons/fa'

const DashboardNavbar = ({
  customerNumber,
  activeItem,
  onNavigate,
  onStartNew,
  onProfile,
  onLogout,
  isActionLoading,
}) => {
  const navItems = ['Dashboard', 'My Applications']

  return (
    <header className="dashboard-navbar">
      <div className="dashboard-brand">
        <h1>YK BANK</h1>
        <p>Customer Onboarding Portal</p>
      </div>

      <div className="dashboard-navbar-right">
        <span className="customer-chip">Mobile: {customerNumber}</span>

        <nav className="dashboard-nav-menu" aria-label="Dashboard Navigation">
          {navItems.map((item) => (
            <button
              key={item}
              type="button"
              className={activeItem === item ? 'dashboard-nav-btn active' : 'dashboard-nav-btn'}
              onClick={() => onNavigate(item)}
            >
              {item}
            </button>
          ))}

          <button
            type="button"
            className="dashboard-nav-btn cta"
            onClick={onStartNew}
            disabled={isActionLoading}
          >
            Start New Onboarding
          </button>

          <button type="button" className="dashboard-nav-btn" onClick={onProfile}>
            Profile
          </button>
        </nav>

        <button className="logout-btn" type="button" onClick={onLogout}>
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </header>
  )
}

export default DashboardNavbar
