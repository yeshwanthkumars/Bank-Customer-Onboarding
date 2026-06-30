import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PrimaryButton from '../../components/common/PrimaryButton'
import OnboardingLayout from '../../components/onboarding/OnboardingLayout'
import {
  getOnboardingSession,
} from '../../utils/onboardingSession'

const DraftApplicationPage = () => {
  const navigate = useNavigate()
  const [session] = useState(getOnboardingSession())

  const referenceNumber = session?.referenceNumber
  const todayLabel = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

  if (!referenceNumber) {
    navigate('/onboarding/aadhaar-generate')
    return null
  }

  return (
    <OnboardingLayout
      session={session}
      showStepper={false}
    >
      <section className="draft-success-shell">
        <section className="success-panel draft-success-hero">
          <div className="success-icon-wrap">✓</div>
          <h2>Application Created Successfully</h2>
          <p>Your onboarding application has been created successfully.</p>
        </section>

        <article className="draft-summary-card draft-summary-premium">
          <h4>Application Summary</h4>
          <div className="draft-meta-grid">
            <p>
              <strong>Reference Number</strong>
              <span>{session.referenceNumber}</span>
            </p>
            <p>
              <strong>Status</strong>
              <span className="draft-status-badge">Draft</span>
            </p>
            <p>
              <strong>Created On</strong>
              <span>{todayLabel}</span>
            </p>
            <p>
              <strong>Last Updated</strong>
              <span>{todayLabel}</span>
            </p>
          </div>
        </article>

        <article className="draft-info-card">
          <p>
            Your application has been saved as Draft and can be resumed later from your dashboard.
          </p>
        </article>

        <div className="draft-continue-wrap">
          <PrimaryButton onClick={() => navigate('/onboarding/customer-details')}>Continue</PrimaryButton>
        </div>
      </section>
    </OnboardingLayout>
  )
}

export default DraftApplicationPage
