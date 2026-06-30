import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import PrimaryButton from '../../components/common/PrimaryButton'
import OnboardingLayout from '../../components/onboarding/OnboardingLayout'
import { updateOnboardingSession } from '../../utils/onboardingSession'
import { getOnboardingSession } from '../../utils/onboardingSession'

const SubmissionDeclarationPage = () => {
  const navigate = useNavigate()
  const session = getOnboardingSession()
  const [checks, setChecks] = useState({
    one: false,
    two: false,
    three: false,
  })

  const onContinue = () => {
    if (!checks.one || !checks.two || !checks.three) {
      toast.error('Please accept all declarations before submitting.')
      return
    }

    updateOnboardingSession({
      completedSteps: {
        declaration: true,
      },
    })
    navigate('/onboarding/final-submit')
  }

  return (
    <OnboardingLayout
      session={session}
      currentStep={6}
    >
      <p className="form-section-title">Declaration</p>
      <div className="declaration-grid">
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={checks.one}
            onChange={(event) => setChecks((prev) => ({ ...prev, one: event.target.checked }))}
          />
          I declare that all information provided is true and correct.
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={checks.two}
            onChange={(event) => setChecks((prev) => ({ ...prev, two: event.target.checked }))}
          />
          I authorise YK Bank to verify my information with relevant authorities.
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={checks.three}
            onChange={(event) => setChecks((prev) => ({ ...prev, three: event.target.checked }))}
          />
          I agree to the Terms & Conditions and Privacy Policy.
        </label>
      </div>

      <div className="inline-actions">
        <button type="button" className="secondary-btn" onClick={() => navigate('/onboarding/preview')}>
          Back
        </button>
        <PrimaryButton onClick={onContinue}>Submit Application</PrimaryButton>
      </div>
    </OnboardingLayout>
  )
}

export default SubmissionDeclarationPage
