import { useState } from 'react'
import { FiFileText, FiHome, FiLifeBuoy, FiPlayCircle, FiUser } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import DashboardFooter from '../dashboard/Footer/DashboardFooter'
import DashboardHeader from '../dashboard/Header/DashboardHeader'
import DashboardSidebar from '../dashboard/Sidebar/DashboardSidebar'
import { useAuth } from '../../hooks/useAuth'
import { ONBOARDING_STEPS } from '../../utils/onboardingSession'

const OnboardingLayout = ({ title, description, session, children, currentStep = 1, showStepper = true }) => {
  const navigate = useNavigate()
  const { authState, logout } = useAuth()
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  const menuItems = [
    { label: 'Dashboard', icon: FiHome },
    { label: 'My Applications', icon: FiFileText },
    { label: 'New Onboarding', icon: FiPlayCircle },
    { label: 'Profile', icon: FiUser },
    { label: 'Support', icon: FiLifeBuoy },
  ]

  const handleMenuClick = (menu) => {
    if (menu === 'Dashboard') {
      navigate('/dashboard')
      return
    }

    if (menu === 'New Onboarding') {
      navigate('/onboarding/start')
      return
    }

    toast.info(`${menu} module will be available in next phase.`)
  }

  const handleProfileAction = (action) => {
    if (action === 'logout') {
      logout()
      navigate('/login')
      return
    }

    toast.info(`${action} module will be available in next phase.`)
    setShowProfileMenu(false)
  }

  return (
    <div className="dashboard-page dashboard-shell">
      <DashboardSidebar
        menuItems={menuItems}
        activeMenu="New Onboarding"
        onMenuClick={handleMenuClick}
        onLogout={() => {
          logout()
          navigate('/login')
        }}
      />

      <div className="dashboard-content-shell">
        <DashboardHeader
          title="New Onboarding"
          customerNumber={authState.customerNumber}
          unreadNotifications={0}
          showProfileMenu={showProfileMenu}
          onToggleProfileMenu={() => setShowProfileMenu((prev) => !prev)}
          onProfileAction={handleProfileAction}
        />

        <main className="dashboard-main onboarding-main-shell">
          {title ? (
            <header className="onboarding-header">
              <h1>{title}</h1>
              {description ? <p>{description}</p> : null}
            </header>
          ) : null}

          {showStepper ? (
            <section className="onboarding-progress-card">
              <h3>Onboarding Progress</h3>
              <div className="onboarding-progress-grid">
                {ONBOARDING_STEPS.map((step, index) => {
                  const isDone = Boolean(session?.completedSteps?.[step.key])
                  const isActive = currentStep === index + 1
                  const className = isDone
                    ? 'progress-step done'
                    : isActive
                      ? 'progress-step active'
                      : 'progress-step'

                  return (
                    <article key={step.key} className={className}>
                      <span>{isDone ? '✓' : index + 1}</span>
                      <small>{step.label}</small>
                    </article>
                  )
                })}
              </div>
            </section>
          ) : null}

          <section className="onboarding-content-card">{children}</section>
        </main>

        <DashboardFooter />
      </div>
    </div>
  )
}

export default OnboardingLayout
