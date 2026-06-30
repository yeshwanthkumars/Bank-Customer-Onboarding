import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import PrimaryButton from '../../components/common/PrimaryButton'
import OnboardingLayout from '../../components/onboarding/OnboardingLayout'
import { uploadCustomerDocument } from '../../services/authService'
import { getOnboardingSession, updateOnboardingSession } from '../../utils/onboardingSession'

const DOCUMENT_CONFIG = [
  { type: 'AADHAAR', accept: '.pdf,.jpg,.jpeg,.png', label: 'Aadhaar Card', maxSize: '5 MB' },
  { type: 'PAN', accept: '.pdf,.jpg,.jpeg,.png', label: 'PAN Card', maxSize: '5 MB' },
  { type: 'PHOTO', accept: '.jpg,.jpeg,.png', label: 'Photograph', maxSize: '2 MB' },
]

const DocumentsPage = () => {
  const navigate = useNavigate()
  const [session, setSession] = useState(getOnboardingSession())
  const existingDocuments = session?.uploadedDocuments || []
  const [files, setFiles] = useState({
    AADHAAR: null,
    PAN: null,
    PHOTO: null,
  })
  const [uploadingType, setUploadingType] = useState('')
  const [uploaded, setUploaded] = useState({
    AADHAAR: existingDocuments.some((item) => item.documentType === 'AADHAAR'),
    PAN: existingDocuments.some((item) => item.documentType === 'PAN'),
    PHOTO: existingDocuments.some((item) => item.documentType === 'PHOTO'),
  })

  const onSelectFile = (docType, file) => {
    setFiles((prev) => ({
      ...prev,
      [docType]: file,
    }))
  }

  const onUpload = async (documentType) => {
    if (!session?.referenceNumber) {
      toast.error('Draft application is not available.')
      navigate('/onboarding/draft-application')
      return
    }

    const file = files[documentType]
    if (!file) {
      toast.error(`Please select ${documentType} file first.`)
      return
    }

    try {
      setUploadingType(documentType)
      const response = await uploadCustomerDocument({
        referenceNumber: session.referenceNumber,
        documentType,
        file,
      })

      if (!response?.success) {
        throw new Error(response?.message || `Unable to upload ${documentType}.`)
      }

      setUploaded((prev) => ({
        ...prev,
        [documentType]: true,
      }))

      const nextDocuments = [
        ...existingDocuments.filter((item) => item.documentType !== documentType),
        response?.data,
      ]

      const nextSession = updateOnboardingSession({
        uploadedDocuments: nextDocuments,
      })
      setSession(nextSession)

      toast.success(response?.message || `${documentType} uploaded successfully.`)
    } catch (error) {
      toast.error(error.message || `Unable to upload ${documentType}.`)
    } finally {
      setUploadingType('')
    }
  }

  const onContinue = () => {
    const allUploaded = uploaded.AADHAAR && uploaded.PAN && uploaded.PHOTO
    if (!allUploaded) {
      toast.error('Please upload all required documents.')
      return
    }

    const nextSession = updateOnboardingSession({
      completedSteps: {
        documents: true,
      },
    })
    setSession(nextSession)

    navigate('/onboarding/preview')
  }

  return (
    <OnboardingLayout
      session={session}
      currentStep={4}
    >
      <p className="form-section-title">Documents Upload</p>
      <p className="section-copy">
        Please upload clear documents. Blurred or unreadable documents may delay your application.
      </p>

      <div className="upload-grid">
        {DOCUMENT_CONFIG.map((config) => (
          <article className="upload-card" key={config.type}>
            <div className="upload-card-left">
              <div className="upload-card-info">
                <span className="upload-doc-label">{config.label}</span>
                <span className="upload-doc-meta">Formats: {config.accept.replaceAll('.', '').toUpperCase().replaceAll(',', ', ')} &nbsp;·&nbsp; Max: {config.maxSize}</span>
              </div>
              <div className="upload-file-row">
                <input
                  type="file"
                  accept={config.accept}
                  onChange={(event) => onSelectFile(config.type, event.target.files?.[0] || null)}
                />
                {uploaded[config.type]
                  ? <span className="upload-status-badge uploaded">✓ Uploaded</span>
                  : <span className="upload-status-badge pending">Pending</span>
                }
              </div>
              {files[config.type]
                ? <span className="upload-filename">{files[config.type].name}</span>
                : session?.uploadedDocuments?.filter((item) => item.documentType === config.type).map((item) => (
                    <span className="upload-filename" key={item.documentType}>{item.fileName}</span>
                  ))
              }
            </div>
            <div className="upload-card-actions">
              <PrimaryButton
                onClick={() => onUpload(config.type)}
                disabled={uploadingType === config.type}
              >
                {uploadingType === config.type ? 'Uploading...' : `Upload ${config.label}`}
              </PrimaryButton>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  onSelectFile(config.type, null)
                  setUploaded((prev) => ({ ...prev, [config.type]: false }))
                  const nextSession = updateOnboardingSession({
                    uploadedDocuments: (session?.uploadedDocuments || []).filter(
                      (item) => item.documentType !== config.type,
                    ),
                  })
                  setSession(nextSession)
                }}
              >
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>

      <div className="inline-actions">
        <button type="button" className="secondary-btn" onClick={() => navigate('/onboarding/address')}>
          Back
        </button>
        <PrimaryButton onClick={onContinue}>Save & Continue</PrimaryButton>
      </div>
    </OnboardingLayout>
  )
}

export default DocumentsPage
