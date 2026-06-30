const QuickActionCard = ({ icon: Icon, title, description, onClick }) => {
  return (
    <button type="button" className="quick-action-btn" onClick={onClick}>
      <span>
        <Icon />
      </span>
      <strong>{title}</strong>
      <small>{description}</small>
    </button>
  )
}

export default QuickActionCard
