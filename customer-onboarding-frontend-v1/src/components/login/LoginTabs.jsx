const LoginTabs = ({ activeTab, onTabChange }) => {
  return (
    <div className="login-tabs" role="tablist" aria-label="Login Type Tabs">
      <button
        type="button"
        className={activeTab === 'customer' ? 'login-tab active' : 'login-tab'}
        onClick={() => onTabChange('customer')}
        role="tab"
        aria-selected={activeTab === 'customer'}
      >
        Customer Login
      </button>

      <button
        type="button"
        className={activeTab === 'staff' ? 'login-tab active' : 'login-tab'}
        onClick={() => onTabChange('staff')}
        role="tab"
        aria-selected={activeTab === 'staff'}
      >
        Staff Login
      </button>
    </div>
  )
}

export default LoginTabs
