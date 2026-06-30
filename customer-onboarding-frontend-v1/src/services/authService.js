import api from './api'

export const customerLogin = async (mobileNumber) => {
  const response = await api.post('/api/v1/customer/auth/login', {
    mobileNumber,
  })

  return response.data
}

export const verifyCustomerOtp = async ({ mobileNumber, otp }) => {
  const response = await api.post('/api/v1/customer/auth/verify-otp', {
    mobileNumber,
    otp,
  })

  return response.data
}

export const staffLogin = async ({ loginId, password }) => {
  const response = await api.post('/api/v1/staff/auth/login', {
    loginId,
    password,
  })

  return response.data
}

export const getCustomerDashboard = async () => {
  const response = await api.get('/api/v1/customer/application/dashboard')
  return response.data
}

export const createCustomerApplication = async () => {
  const response = await api.post('/api/v1/customer/application')
  return response.data
}

export const getCustomerApplicationStatus = async (referenceNumber) => {
  const response = await api.get(`/api/v1/customer/application/${referenceNumber}/status`)
  return response.data
}

export const generateAadhaarOtp = async (aadhaarNumber) => {
  const response = await api.post('/api/v1/customer/aadhaar/generate-otp', {
    aadhaarNumber,
  })

  return response.data
}

export const verifyAadhaarOtp = async ({ aadhaarNumber, otp }) => {
  const response = await api.post('/api/v1/customer/aadhaar/verify-otp', {
    aadhaarNumber,
    otp,
  })

  return response.data
}

export const updateCustomerDetails = async (referenceNumber, payload) => {
  const response = await api.put(`/api/v1/customer/application/${referenceNumber}/details`, payload)
  return response.data
}

export const updateCustomerAddresses = async (referenceNumber, payload) => {
  const response = await api.post(`/api/v1/customer/application/${referenceNumber}/addresses`, payload)
  return response.data
}

export const uploadCustomerDocument = async ({ referenceNumber, documentType, file }) => {
  const formData = new FormData()
  formData.append('documentType', documentType)
  formData.append('file', file)

  const response = await api.post(`/api/v1/customer/application/${referenceNumber}/documents`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  return response.data
}

export const submitCustomerApplication = async (referenceNumber) => {
  const response = await api.post(`/api/v1/customer/application/${referenceNumber}/submit`)
  return response.data
}

export const resubmitCustomerApplication = async (referenceNumber) => {
  const response = await api.post(`/api/v1/customer/application/${referenceNumber}/resubmit`)
  return response.data
}

export const getApplicationFullDetails = async (referenceNumber) => {
  const response = await api.get(`/api/v1/application/${referenceNumber}/full-details`)
  return response.data
}
