import { FaHeadset } from 'react-icons/fa'

const SupportCard = () => {
  return (
    <section className="support-card" id="help-support">
      <div className="support-icon">
        <FaHeadset />
      </div>
      <h4>Need Help?</h4>
      <p>Our support team is here to assist you.</p>
      <button type="button" className="support-link-btn">
        Contact Support
      </button>
    </section>
  )
}

export default SupportCard
