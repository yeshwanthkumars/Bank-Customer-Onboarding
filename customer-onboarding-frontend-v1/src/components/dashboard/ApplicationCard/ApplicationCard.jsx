import { FaChevronRight } from 'react-icons/fa'

const ApplicationCard = ({ application, onActionClick }) => {
  return (
    <article className="application-item">
      <div className="application-head">
        <h5>{application.referenceNumber}</h5>
        <span className={`status-pill ${application.tone}`}>{application.statusText}</span>
      </div>

      <div className="application-meta-grid">
        <p>
          <strong>Current Step:</strong> {application.step}
        </p>
        <p>
          <strong>Last Updated:</strong> {application.lastUpdated}
        </p>
      </div>

      <div className="progress-wrap" role="progressbar" aria-valuenow={application.progress}>
        <div className="progress-fill" style={{ width: `${application.progress}%` }} />
      </div>
      <p className="progress-label">{application.progress}%</p>

      {application.isRejected && application.rejectionReason ? (
        <div className="rejection-reason">
          <p>
            <strong>Rejection Reason:</strong> {application.rejectionReason}
          </p>
        </div>
      ) : null}

      <div className="application-actions">
        <button
          className={`outline-action-btn ${application.isRejected ? 'primary' : ''}`}
          type="button"
          onClick={onActionClick}
        >
          {application.actionLabel}
        </button>

        <button className="text-action-btn" type="button">
          View Details <FaChevronRight />
        </button>
      </div>
    </article>
  )
}

export default ApplicationCard
