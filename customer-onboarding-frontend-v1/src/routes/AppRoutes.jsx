import { Navigate, Route, Routes } from 'react-router-dom'
import LoginPage from '../pages/Login/LoginPage'
import OtpVerificationPage from '../pages/OtpVerification/OtpVerificationPage'
import CustomerDashboardPage from '../pages/CustomerDashboard/CustomerDashboardPage'
import MyApplicationsPage from '../pages/MyApplications/MyApplicationsPage'
import NewOnboardingPage from '../pages/NewOnboarding/NewOnboardingPage'
import StartOnboardingPage from '../pages/Onboarding/StartOnboardingPage'
import AadhaarGenerateOtpPage from '../pages/Onboarding/AadhaarGenerateOtpPage'
import AadhaarVerifyOtpPage from '../pages/Onboarding/AadhaarVerifyOtpPage'
import DraftApplicationPage from '../pages/Onboarding/DraftApplicationPage'
import CustomerDetailsPage from '../pages/Onboarding/CustomerDetailsPage'
import AddressPage from '../pages/Onboarding/AddressPage'
import DocumentsPage from '../pages/Onboarding/DocumentsPage'
import PreviewApplicationPage from '../pages/Onboarding/PreviewApplicationPage'
import SubmissionDeclarationPage from '../pages/Onboarding/SubmissionDeclarationPage'
import FinalSubmitPage from '../pages/Onboarding/FinalSubmitPage'
import SubmissionSuccessPage from '../pages/Onboarding/SubmissionSuccessPage'
import StaffDashboardPage from '../pages/StaffDashboard/StaffDashboardPage'
import StaffApplicationReviewPage from '../pages/StaffApplicationReview/StaffApplicationReviewPage'
import StaffApplicationListPage from '../pages/StaffApplicationList/StaffApplicationListPage'
import { useAuth } from '../hooks/useAuth'

const OtpProtectedRoute = ({ children }) => {
  const { otpSession, isAuthenticated } = useAuth()

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  if (!otpSession?.mobileNumber || !otpSession?.otp) {
    return <Navigate to="/login" replace />
  }

  return children
}

const AuthProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth()

  const hasStoredAuth = (() => {
    try {
      const storedAuthRaw = localStorage.getItem('ykb_auth')
      if (!storedAuthRaw) return false

      const storedAuth = JSON.parse(storedAuthRaw)
      return Boolean(storedAuth?.accessToken)
    } catch {
      return false
    }
  })()

  if (!isAuthenticated && !hasStoredAuth) {
    return <Navigate to="/login" replace />
  }

  return children
}

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/otp-verification"
        element={
          <OtpProtectedRoute>
            <OtpVerificationPage />
          </OtpProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <AuthProtectedRoute>
            <CustomerDashboardPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/my-applications"
        element={
          <AuthProtectedRoute>
            <MyApplicationsPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/new-onboarding"
        element={
          <AuthProtectedRoute>
            <NewOnboardingPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/onboarding/start"
        element={
          <AuthProtectedRoute>
            <StartOnboardingPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/onboarding/aadhaar-generate"
        element={
          <AuthProtectedRoute>
            <AadhaarGenerateOtpPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/onboarding/aadhaar-verify"
        element={
          <AuthProtectedRoute>
            <AadhaarVerifyOtpPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/onboarding/draft-application"
        element={
          <AuthProtectedRoute>
            <DraftApplicationPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/onboarding/customer-details"
        element={
          <AuthProtectedRoute>
            <CustomerDetailsPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/onboarding/address"
        element={
          <AuthProtectedRoute>
            <AddressPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/onboarding/documents"
        element={
          <AuthProtectedRoute>
            <DocumentsPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/onboarding/preview"
        element={
          <AuthProtectedRoute>
            <PreviewApplicationPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/onboarding/declaration"
        element={
          <AuthProtectedRoute>
            <SubmissionDeclarationPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/onboarding/final-submit"
        element={
          <AuthProtectedRoute>
            <FinalSubmitPage />
          </AuthProtectedRoute>
        }
      />
      <Route
        path="/onboarding/submission-success"
        element={
          <AuthProtectedRoute>
            <SubmissionSuccessPage />
          </AuthProtectedRoute>
        }
      />
      <Route path="/staff/dashboard" element={<StaffDashboardPage />} />
      <Route path="/staff/application/:referenceNumber" element={<StaffApplicationReviewPage />} />
      <Route path="/staff/application/:referenceNumber/review" element={<StaffApplicationReviewPage />} />
      <Route path="/staff/pending-applications" element={<StaffApplicationListPage type="pending" />} />
      <Route path="/staff/rejected-applications" element={<StaffApplicationListPage type="rejected" />} />
      <Route path="/staff/approved-applications" element={<StaffApplicationListPage type="approved" />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default AppRoutes
