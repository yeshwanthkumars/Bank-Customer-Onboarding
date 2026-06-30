import staffApi from './staffApi'
import api from './api'

export const getStaffDashboard = async () => {
  const res = await staffApi.get('/api/v1/staff/dashboard')
  return res.data
}

export const getStaffPendingApplications = async () => {
  const res = await staffApi.get('/api/v1/staff/applications/pending')
  return res.data
}

export const getStaffRejectedApplications = async () => {
  const res = await staffApi.get('/api/v1/staff/applications/rejected')
  return res.data
}

export const getStaffApprovedApplications = async () => {
  const res = await staffApi.get('/api/v1/staff/applications/approved')
  return res.data
}

export const getStaffApplicationDetail = async (referenceNumber) => {
  const res = await staffApi.get(`/api/v1/staff/applications/${referenceNumber}`)
  return res.data
}

export const getApplicationFullDetailsStaff = async (referenceNumber) => {
  const res = await staffApi.get(`/api/v1/application/${referenceNumber}/full-details`)
  return res.data
}

export const approveApplication = async (referenceNumber) => {
  const res = await staffApi.post(`/api/v1/staff/applications/${referenceNumber}/approve`)
  return res.data
}

export const rejectApplication = async (referenceNumber, comments) => {
  const res = await staffApi.post(`/api/v1/staff/applications/${referenceNumber}/reject`, { comments })
  return res.data
}

export const downloadDocument = async (documentId) => {
  const res = await staffApi.get(`/api/v1/customer/application/documents/${documentId}`, {
    responseType: 'blob',
  })
  return res
}
