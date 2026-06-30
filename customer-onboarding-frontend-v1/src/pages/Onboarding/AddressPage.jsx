import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import FormInput from '../../components/common/FormInput'
import PrimaryButton from '../../components/common/PrimaryButton'
import OnboardingLayout from '../../components/onboarding/OnboardingLayout'
import { updateCustomerAddresses } from '../../services/authService'
import { getOnboardingSession, updateOnboardingSession } from '../../utils/onboardingSession'

const AddressPage = () => {
  const navigate = useNavigate()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [session, setSession] = useState(getOnboardingSession())
  const [sameAsPermanent, setSameAsPermanent] = useState(
    session?.addressDetails?.sameAsPermanent ?? true,
  )

  const permanentAddress = session?.addressDetails?.permanentAddress || {}
  const communicationAddress = session?.addressDetails?.communicationAddress || {}

  const {
    register,
    getValues,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      sameAsPermanent: session?.addressDetails?.sameAsPermanent ?? true,
      permanentAddressLine1: permanentAddress.addressLine1 || '',
      permanentAddressLine2: permanentAddress.addressLine2 || '',
      permanentCity: permanentAddress.city || '',
      permanentState: permanentAddress.state || '',
      permanentCountry: permanentAddress.country || 'India',
      permanentPincode: permanentAddress.pincode || '',
      communicationAddressLine1: communicationAddress.addressLine1 || '',
      communicationAddressLine2: communicationAddress.addressLine2 || '',
      communicationCity: communicationAddress.city || '',
      communicationState: communicationAddress.state || '',
      communicationCountry: communicationAddress.country || 'India',
      communicationPincode: communicationAddress.pincode || '',
    },
  })

  const syncCommunicationAddress = () => {
    setValue('communicationAddressLine1', getValues('permanentAddressLine1'))
    setValue('communicationAddressLine2', getValues('permanentAddressLine2'))
    setValue('communicationCity', getValues('permanentCity'))
    setValue('communicationState', getValues('permanentState'))
    setValue('communicationCountry', getValues('permanentCountry'))
    setValue('communicationPincode', getValues('permanentPincode'))
  }

  const onSubmit = async (values) => {
    if (!session?.referenceNumber) {
      toast.error('Draft application is not available.')
      navigate('/onboarding/draft-application')
      return
    }

    const payload = {
      sameAsPermanent: values.sameAsPermanent,
      permanentAddress: {
        addressLine1: values.permanentAddressLine1,
        addressLine2: values.permanentAddressLine2,
        city: values.permanentCity,
        state: values.permanentState,
        country: values.permanentCountry,
        pincode: values.permanentPincode,
      },
    }

    if (!values.sameAsPermanent) {
      payload.communicationAddress = {
        addressLine1: values.communicationAddressLine1,
        addressLine2: values.communicationAddressLine2,
        city: values.communicationCity,
        state: values.communicationState,
        country: values.communicationCountry,
        pincode: values.communicationPincode,
      }
    }

    try {
      setIsSubmitting(true)
      const response = await updateCustomerAddresses(session.referenceNumber, payload)
      if (!response?.success) {
        throw new Error(response?.message || 'Unable to save address.')
      }

      const addresses = response?.data?.addresses || []
      const savedPermanentAddress =
        addresses.find((item) => item.addressType === 'PERMANENT') || payload.permanentAddress
      const savedCommunicationAddress =
        addresses.find((item) => item.addressType === 'COMMUNICATION') ||
        (payload.sameAsPermanent ? payload.permanentAddress : payload.communicationAddress)

      const nextSession = updateOnboardingSession({
        addressDetails: {
          sameAsPermanent: response?.data?.sameAsPermanent ?? payload.sameAsPermanent,
          permanentAddress: savedPermanentAddress,
          communicationAddress: savedCommunicationAddress,
        },
        completedSteps: {
          address: true,
        },
      })
      setSession(nextSession)

      toast.success(response?.message || 'Address saved successfully.')
      navigate('/onboarding/documents')
    } catch (error) {
      toast.error(error.message || 'Unable to save address.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <OnboardingLayout
      session={session}
      currentStep={3}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <p className="form-section-title">Address Details</p>
        <h3 className="section-title">Permanent Address</h3>
        <div className="form-grid-three">
          <FormInput
            id="permanentAddressLine1"
            label="Address Line 1"
            placeholder="House/Street"
            register={register}
            validation={{ required: 'Address line 1 is required' }}
            error={errors.permanentAddressLine1}
          />
          <FormInput
            id="permanentAddressLine2"
            label="Address Line 2"
            placeholder="Area/Landmark"
            register={register}
            error={errors.permanentAddressLine2}
          />
          <FormInput
            id="permanentCity"
            label="City"
            placeholder="City"
            register={register}
            validation={{ required: 'City is required' }}
            error={errors.permanentCity}
          />
          <FormInput
            id="permanentState"
            label="State"
            placeholder="State"
            register={register}
            validation={{ required: 'State is required' }}
            error={errors.permanentState}
          />
          <FormInput
            id="permanentCountry"
            label="Country"
            placeholder="Country"
            register={register}
            validation={{ required: 'Country is required' }}
            error={errors.permanentCountry}
          />
          <FormInput
            id="permanentPincode"
            label="Pincode"
            placeholder="Pincode"
            register={register}
            validation={{
              required: 'Pincode is required',
              pattern: {
                value: /^\d{6}$/,
                message: 'Pincode must be 6 digits',
              },
            }}
            error={errors.permanentPincode}
          />
        </div>

        <label className="checkbox-row">
          <input
            type="checkbox"
            {...register('sameAsPermanent')}
            onChange={(event) => {
              setSameAsPermanent(event.target.checked)
              setValue('sameAsPermanent', event.target.checked)
              if (event.target.checked) {
                syncCommunicationAddress()
              }
            }}
          />
          Communication address same as permanent address
        </label>

        {!sameAsPermanent ? (
          <>
            <h3 className="section-title">Communication Address</h3>
            <div className="form-grid-three">
              <FormInput
                id="communicationAddressLine1"
                label="Address Line 1"
                placeholder="House/Street"
                register={register}
                validation={{ required: 'Address line 1 is required' }}
                error={errors.communicationAddressLine1}
              />
              <FormInput
                id="communicationAddressLine2"
                label="Address Line 2"
                placeholder="Area/Landmark"
                register={register}
                error={errors.communicationAddressLine2}
              />
              <FormInput
                id="communicationCity"
                label="City"
                placeholder="City"
                register={register}
                validation={{ required: 'City is required' }}
                error={errors.communicationCity}
              />
              <FormInput
                id="communicationState"
                label="State"
                placeholder="State"
                register={register}
                validation={{ required: 'State is required' }}
                error={errors.communicationState}
              />
              <FormInput
                id="communicationCountry"
                label="Country"
                placeholder="Country"
                register={register}
                validation={{ required: 'Country is required' }}
                error={errors.communicationCountry}
              />
              <FormInput
                id="communicationPincode"
                label="Pincode"
                placeholder="Pincode"
                register={register}
                validation={{
                  required: 'Pincode is required',
                  pattern: {
                    value: /^\d{6}$/,
                    message: 'Pincode must be 6 digits',
                  },
                }}
                error={errors.communicationPincode}
              />
            </div>
          </>
        ) : null}

        <div className="inline-actions">
          <button type="button" className="secondary-btn" onClick={() => navigate('/onboarding/customer-details')}>
            Back
          </button>
          <PrimaryButton type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving Address...' : 'Save Address And Continue'}
          </PrimaryButton>
        </div>
      </form>
    </OnboardingLayout>
  )
}

export default AddressPage
