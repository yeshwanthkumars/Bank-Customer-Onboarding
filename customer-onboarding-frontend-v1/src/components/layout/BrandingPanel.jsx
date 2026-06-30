import { FiClock, FiLock, FiShield, FiUserPlus } from 'react-icons/fi'
import logo from '../../assets/logo/yk-bank-logo.png'
import bankImage from '../../assets/images/Bank-Image.png'

const brandingPoints = [
  {
    title: 'Secure & Trusted',
    description: 'Security first',
    icon: FiShield,
  },
  {
    title: 'Quick Onboarding',
    description: 'Open account faster',
    icon: FiUserPlus,
  },
  {
    title: 'Real-time Updates',
    description: 'Track progress live',
    icon: FiClock,
  },
  {
    title: 'Your Data, Our Priority',
    description: 'Data protection always',
    icon: FiLock,
  },
]

const BrandingPanel = () => {
  return (
    <aside className="branding-panel">
      <div className="branding-top">
        <div className="brand-header">
          <img src={logo} alt="YK Bank Logo" className="brand-logo" />
        </div>

        <div className="branding-copy">
          <h1>Welcome to</h1>
          <h2>YK BANK</h2>
          <p>Banking simplified.</p>
        </div>

        <ul className="branding-list">
          {brandingPoints.map((item) => {
            const Icon = item.icon

            return (
              <li key={item.title}>
              <span>
                  <Icon />
              </span>
                <div>
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="branding-image-wrap">
          <img src={bankImage} alt="YK Bank digital onboarding" className="branding-image" />
        </div>
      </div>
    </aside>
  )
}

export default BrandingPanel
