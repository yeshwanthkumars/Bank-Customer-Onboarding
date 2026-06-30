import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import PrimaryButton from '../../components/common/PrimaryButton'
import OnboardingLayout from '../../components/onboarding/OnboardingLayout'
import { getApplicationFullDetails } from '../../services/authService'
import { getOnboardingSession, updateOnboardingSession } from '../../utils/onboardingSession'

const Field = ({ label, value }) => (
  <div className="preview-field">
    <span className="pf-label">{label}</span>
    <span className="pf-value">{value || '-'}</span>
  </div>
)

const PreviewApplicationPage = () => {
  const navigate = useNavigate()
  const session = getOnboardingSession()
  const [appData, setAppData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const referenceNumber = session?.referenceNumber
    if (!referenceNumber) {
      navigate('/onboarding/aadhaar-generate')
      return
    }

    getApplicationFullDetails(referenceNumber)
      .then((res) => {
        if (res?.success) {
          setAppData(res.data)
        } else {
          toast.error(res?.message || 'Unable to load application details.')
        }
      })
      .catch(() => toast.error('Unable to load application details.'))
      .finally(() => setLoading(false))
  }, [])

  const onContinue = () => {
    updateOnboardingSession({ completedSteps: { preview: true } })
    navigate('/onboarding/declaration')
  }

  const details = appData || {}
  const addresses = appData?.addressDetails || []
  const permanent = addresses.find((a) => a.addressType === 'PERMANENT') || {}
  const communication = addresses.find((a) => a.addressType === 'COMMUNICATION') || {}
  const documents = appData?.documentDetails || []

  return (
    <OnboardingLayout session={session} currentStep={5}>
      <p className="form-section-title">Review &amp; Confirm</p>

      {loading ? (
        <p className="section-copy">Loading application details...</p>
      ) : (
        <>
          <article className="preview-detail-card">
            <div className="preview-detail-head"><h4>Application Info</h4></div>
            <div className="preview-detail-grid">
              <Field label="Reference Number" value={appData?.referenceNumber} />
              <Field label="Status" value={appData?.kycStatus || 'Draft'} />
              <Field label="Aadhaar Number" value={appData?.aadhaarNumber} />
              <Field label="Mobile Number" value={appData?.mobileNumber} />
            </div>
          </article>

          <article className="preview-detail-card">
            <div className="preview-detail-head">
              <h4>Personal Details</h4>
              <button type="button" className="text-action-btn" onClick={() => navigate('/onboarding/customer-details')}>Edit</button>
            </div>
            <div className="preview-detail-grid">
              <Field label="First Name" value={details.firstName} />
              <Field label="Last Name" value={details.lastName} />
              <Field label="Guardian Name" value={details.guardianName} />
              <Field label="Date of Birth" value={details.dob} />
              <Field label="Email" value={details.email} />
              <Field label="PAN Number" value={details.panNumber} />
            </div>
          </article>

          <article className="preview-detail-card">
            <div className="preview-detail-head">
              <h4>Permanent Address</h4>
              <button type="button" className="text-action-btn" onClick={() => navigate('/onboarding/address')}>Edit</button>
            </div>
            <div className="preview-detail-grid">
              <Field label="Address Line 1" value={permanent.addressLine1} />
              <Field label="Address Line 2" value={permanent.addressLine2} />
              <Field label="City" value={permanent.city} />
              <Field label="State" value={permanent.state} />
              <Field label="PIN Code" value={permanent.pincode} />
              <Field label="Country" value={permanent.country} />
            </div>
          </article>

          <article className="preview-detail-card">
            <div className="preview-detail-head">
              <h4>Communication Address</h4>
              <button type="button" className="text-action-btn" onClick={() => navigate('/onboarding/address')}>Edit</button>
            </div>
            <div className="preview-detail-grid">
              <Field label="Address Line 1" value={communication.addressLine1} />
              <Field label="Address Line 2" value={communication.addressLine2} />
              <Field label="City" value={communication.city} />
              <Field label="State" value={communication.state} />
              <Field label="PIN Code" value={communication.pincode} />
              <Field label="Country" value={communication.country} />
            </div>
          </article>

          <article className="preview-detail-card">
            <div className="preview-detail-head">
              <h4>Uploaded Documents</h4>
              <button type="button" className="text-action-btn" onClick={() => navigate('/onboarding/documents')}>Edit</button>
            </div>
            <div className="preview-detail-grid">
              {documents.length > 0 ? documents.map((item) => (
                <Field key={item.documentId} label={item.documentType} value={item.fileName} />
              )) : (
                <div className="preview-field"><span className="pf-value">No documents uploaded.</span></div>
              )}
            </div>
          </article>
        </>
      )}

      <div className="inline-actions">
        <button type="button" className="secondary-btn" onClick={() => navigate('/onboarding/documents')}>Back</button>
        <PrimaryButton onClick={onContinue} disabled={loading}>Proceed to Declaration</PrimaryButton>
      </div>
    </OnboardingLayout>
  )
}

export default PreviewApplicationPage
