import { FaBell, FaRegUserCircle } from 'react-icons/fa'

const DashboardHeader = ({
  title = 'Dashboard',
  customerNumber,
  unreadNotifications,
  showProfileMenu,
  onToggleProfileMenu,
  onProfileAction,
}) => {
  return (
    <header className="dashboard-top-header">
      <div className="header-title">{title}</div>

      <div className="header-actions">
        <div className="header-notification" role="button" tabIndex={0}>
          <FaBell />
          {unreadNotifications > 0 ? <span>{unreadNotifications}</span> : null}
        </div>

        <span className="header-customer-number">{customerNumber}</span>

        <div className="header-profile-group">
          <button className="header-profile-btn" type="button" onClick={onToggleProfileMenu}>
            <FaRegUserCircle />
            Profile
          </button>

          {showProfileMenu ? (
            <div className="profile-dropdown">
              <button type="button" onClick={() => onProfileAction('profile')}>
                Profile
              </button>
              <button type="button" onClick={() => onProfileAction('settings')}>
                Settings
              </button>
              <button type="button" onClick={() => onProfileAction('logout')}>
                Logout
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}

export default DashboardHeader
