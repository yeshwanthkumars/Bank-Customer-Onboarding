const FormInput = ({
  id,
  label,
  placeholder,
  type = 'text',
  register,
  validation,
  error,
  maxLength,
}) => {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        className={error ? 'form-input has-error' : 'form-input'}
        {...register(id, validation)}
        maxLength={maxLength}
      />
      {error ? <span className="form-error">{error.message}</span> : null}
    </div>
  )
}

export default FormInput
