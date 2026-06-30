import { useForm } from 'react-hook-form'
import { FaUserTie } from 'react-icons/fa'
import FormInput from '../common/FormInput'
import PrimaryButton from '../common/PrimaryButton'

const StaffLoginForm = ({ onSubmit, isSubmitting }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      loginId: '',
      password: '',
    },
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="auth-form" noValidate>
      <div className="auth-form-heading">
        <div className="auth-icon">
          <FaUserTie />
        </div>
        <h2>Staff Login</h2>
        <p>Enter your credentials to continue</p>
      </div>

      <FormInput
        id="loginId"
        label="Login ID"
        placeholder="Enter login ID"
        register={register}
        validation={{
          required: 'Login ID is required',
        }}
        error={errors.loginId}
      />

      <FormInput
        id="password"
        label="Password"
        placeholder="Enter password"
        type="password"
        register={register}
        validation={{
          required: 'Password is required',
        }}
        error={errors.password}
      />

      <PrimaryButton type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Logging in...' : 'Login'}
      </PrimaryButton>
    </form>
  )
}

export default StaffLoginForm
