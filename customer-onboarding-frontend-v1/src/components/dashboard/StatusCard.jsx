const StatusCard = ({ title, value, tone }) => {
  return (
    <article className={`status-card ${tone}`}>
      <p>{title}</p>
      <h4>{value}</h4>
    </article>
  )
}

export default StatusCard
