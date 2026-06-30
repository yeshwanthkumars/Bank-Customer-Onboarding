const OtpDisplay = ({ digits }) => {
  return (
    <div className="otp-grid" aria-label="Generated OTP">
      {digits.map((digit, index) => (
        <div className="otp-box" key={`${digit}-${index}`}>
          {digit.trim() || '-'}
        </div>
      ))}
    </div>
  )
}

export default OtpDisplay
