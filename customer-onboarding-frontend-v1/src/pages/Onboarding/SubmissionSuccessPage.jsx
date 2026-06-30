import { useNavigate } from 'react-router-dom'
import PrimaryButton from '../../components/common/PrimaryButton'
import OnboardingLayout from '../../components/onboarding/OnboardingLayout'
import { clearOnboardingSession, getOnboardingSession } from '../../utils/onboardingSession'

const SubmissionSuccessPage = () => {
  const navigate = useNavigate()
  const session = getOnboardingSession()

  const goToDashboard = () => {
    clearOnboardingSession()
    navigate('/dashboard')
  }

  return (
    <OnboardingLayout
      session={session}
      showStepper={false}
    >
      <section className="draft-success-shell">
        <section className="success-panel draft-success-hero">
          <div className="success-icon-wrap">✓</div>
          <h2>Application Submitted Successfully!</h2>
          <p>Your application has been submitted and is under review.</p>
        </section>

        <article className="draft-summary-card draft-summary-premium">
          <h4>Reference Summary</h4>
          <div className="draft-meta-grid">
            <p>
              <strong>Reference Number</strong>
              <span>{session.referenceNumber || '-'}</span>
            </p>
            <p>
              <strong>Status</strong>
              <span className="draft-status-badge">Pending Review</span>
            </p>
          </div>
        </article>

        <article className="draft-info-card">
          <p>You can track your application status from the dashboard.</p>
        </article>

        <div className="draft-continue-wrap">
          <PrimaryButton onClick={goToDashboard}>Go to Dashboard</PrimaryButton>
        </div>
      </section>
    </OnboardingLayout>
  )
}

export default SubmissionSuccessPage
