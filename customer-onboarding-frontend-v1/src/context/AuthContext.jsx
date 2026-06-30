import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './authContextObject'

const OTP_STORAGE_KEY = 'ykb_otp_session'
const AUTH_STORAGE_KEY = 'ykb_auth'

const getInitialOtpSession = () => {
  const rawOtpSession = localStorage.getItem(OTP_STORAGE_KEY)
  return rawOtpSession ? JSON.parse(rawOtpSession) : null
}

const getInitialAuthState = () => {
  const rawAuthState = localStorage.getItem(AUTH_STORAGE_KEY)
  return rawAuthState
    ? JSON.parse(rawAuthState)
    : {
        accessToken: '',
        tokenType: '',
        expiresIn: 0,
        customerNumber: '',
      }
}

export const AuthProvider = ({ children }) => {
  const [otpSession, setOtpSessionState] = useState(getInitialOtpSession)
  const [authState, setAuthState] = useState(getInitialAuthState)

  const setOtpSession = useCallback((otpData) => {
    const nextOtpSession = {
      mobileNumber: otpData.mobileNumber,
      otp: otpData.otp,
      expiryInSeconds: otpData.expiryInSeconds,
      generatedAt: Date.now(),
    }

    setOtpSessionState(nextOtpSession)
    localStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(nextOtpSession))
  }, [])

  const clearOtpSession = useCallback(() => {
    setOtpSessionState(null)
    localStorage.removeItem(OTP_STORAGE_KEY)
  }, [])

  const setVerifiedAuth = useCallback((authData) => {
    const nextAuthState = {
      accessToken: authData.accessToken,
      tokenType: authData.tokenType,
      expiresIn: authData.expiresIn,
      customerNumber: authData.customerNumber,
    }

    setAuthState(nextAuthState)
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuthState))
  }, [])

  const logout = useCallback(() => {
    setAuthState({
      accessToken: '',
      tokenType: '',
      expiresIn: 0,
      customerNumber: '',
    })
    clearOtpSession()
    localStorage.removeItem(AUTH_STORAGE_KEY)
  }, [clearOtpSession])

  const value = useMemo(
    () => ({
      otpSession,
      authState,
      isAuthenticated: Boolean(authState.accessToken),
      setOtpSession,
      clearOtpSession,
      setVerifiedAuth,
      logout,
    }),
    [authState, clearOtpSession, logout, otpSession, setOtpSession, setVerifiedAuth],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
