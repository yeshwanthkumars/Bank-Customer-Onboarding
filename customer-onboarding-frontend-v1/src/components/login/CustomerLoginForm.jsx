import { useForm } from 'react-hook-form'
import { FaUserCircle } from 'react-icons/fa'
import FormInput from '../common/FormInput'
import PrimaryButton from '../common/PrimaryButton'

const CustomerLoginForm = ({ onSubmit, isSubmitting }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      mobileNumber: '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
      <div className="auth-form-heading">
        <div className="auth-icon">
          <FaUserCircle />
        </div>
        <h2>Customer Login</h2>
        <p>Login using your registered mobile number</p>
      </div>

      <FormInput
        id="mobileNumber"
        label="Mobile Number"
        placeholder="Enter 10-digit mobile number"
        register={register}
        validation={{
          required: 'Mobile number is required',
          pattern: {
            value: /^\d{10}$/,
            message: 'Enter a valid 10-digit mobile number',
          },
        }}
        error={errors.mobileNumber}
        maxLength={10}
      />

      <PrimaryButton type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Generating OTP...' : 'Generate OTP'}
      </PrimaryButton>
    </form>
  )
}

export default CustomerLoginForm
