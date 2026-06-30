import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import FormInput from '../../components/common/FormInput'
import PrimaryButton from '../../components/common/PrimaryButton'
import OnboardingLayout from '../../components/onboarding/OnboardingLayout'
import { updateCustomerDetails } from '../../services/authService'
import { getOnboardingSession, updateOnboardingSession } from '../../utils/onboardingSession'

const CustomerDetailsPage = () => {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [session, setSession] = useState(getOnboardingSession())

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: session?.customerDetails?.firstName || '',
      lastName: session?.customerDetails?.lastName || '',
      guardianName: session?.customerDetails?.guardianName || '',
      dob: session?.customerDetails?.dob || '',
      email: session?.customerDetails?.email || '',
      panNumber: session?.customerDetails?.panNumber || '',
      consentAccepted: Boolean(session?.customerDetails?.consentAccepted),
    },
  })

  const onSubmit = async (values) => {
    if (!session?.referenceNumber) {
      toast.error('Draft application is not available.')
      navigate('/onboarding/draft-application')
      return
    }

    try {
      setIsSubmitting(true)
      const response = await updateCustomerDetails(session.referenceNumber, values)
      if (!response?.success) {
        throw new Error(response?.message || 'Unable to save customer details.')
      }

      const nextSession = updateOnboardingSession({
        kycStatus: response?.data?.kycStatus || session.kycStatus,
        customerDetails: {
          firstName: response?.data?.firstName || values.firstName,
          lastName: response?.data?.lastName || values.lastName,
          guardianName: response?.data?.guardianName || values.guardianName,
          dob: response?.data?.dob || values.dob,
          email: response?.data?.email || values.email,
          panNumber: response?.data?.panNumber || values.panNumber,
          consentAccepted: response?.data?.consentAccepted ?? values.consentAccepted,
        },
        completedSteps: {
          details: true,
        },
      })

      setSession(nextSession)
      toast.success(response?.message || 'Customer details saved successfully.')
      navigate('/onboarding/address')
    } catch (error) {
      toast.error(error.message || 'Unable to save customer details.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <OnboardingLayout
      session={session}
      currentStep={2}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <p className="form-section-title">Customer Details</p>
        <div className="form-grid-two">
          <FormInput
            id="firstName"
            label="First Name"
            placeholder="Enter first name"
            register={register}
            validation={{ required: 'First name is required' }}
            error={errors.firstName}
          />
          <FormInput
            id="lastName"
            label="Last Name"
            placeholder="Enter last name"
            register={register}
            validation={{ required: 'Last name is required' }}
            error={errors.lastName}
          />
          <FormInput
            id="guardianName"
            label="Guardian Name"
            placeholder="Enter guardian name"
            register={register}
            validation={{ required: 'Guardian name is required' }}
            error={errors.guardianName}
          />
          <FormInput
            id="dob"
            label="Date of Birth"
            type="date"
            placeholder="Select date of birth"
            register={register}
            validation={{ required: 'Date of birth is required' }}
            error={errors.dob}
          />
          <FormInput
            id="email"
            label="Email"
            type="email"
            placeholder="Enter email"
            register={register}
            validation={{
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Enter valid email',
              },
            }}
            error={errors.email}
          />
          <FormInput
            id="panNumber"
            label="PAN Number"
            placeholder="ABCDE1234F"
            register={register}
            validation={{
              required: 'PAN number is required',
              pattern: {
                value: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
                message: 'Enter valid PAN number',
              },
            }}
            error={errors.panNumber}
          />
        </div>

        <label className="checkbox-row">
          <input type="checkbox" {...register('consentAccepted', { required: true })} />
          I accept the consent terms
        </label>
        {errors.consentAccepted ? <p className="form-error">Consent is required</p> : null}

        <div className="inline-actions">
          <button type="button" className="secondary-btn" onClick={() => navigate('/onboarding/draft-application')}>
            Back
          </button>
          <PrimaryButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving Details...' : 'Save And Continue'}
          </PrimaryButton>
        </div>
      </form>
    </OnboardingLayout>
  )
}

export default CustomerDetailsPage
