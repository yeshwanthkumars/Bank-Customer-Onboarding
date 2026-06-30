import { FaSignOutAlt } from 'react-icons/fa'
import logo from '../../../assets/logo/yk-bank-logo.png'

const DashboardSidebar = ({ menuItems, activeMenu, onMenuClick, onLogout }) => {
  return (
    <aside className="dashboard-sidebar">
      <div className="sidebar-logo-block">
        <img src={logo} alt="YK Bank Logo" className="sidebar-logo" />
      </div>

      <nav className="sidebar-nav" aria-label="Customer Dashboard Menu">
        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.label}
              type="button"
              className={activeMenu === item.label ? 'sidebar-nav-btn active' : 'sidebar-nav-btn'}
              onClick={() => onMenuClick(item.label)}
            >
              <Icon />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      <button className="sidebar-nav-btn sidebar-logout" type="button" onClick={onLogout}>
        <FaSignOutAlt />
        <span>Logout</span>
      </button>
    </aside>
  )
}

export default DashboardSidebar
