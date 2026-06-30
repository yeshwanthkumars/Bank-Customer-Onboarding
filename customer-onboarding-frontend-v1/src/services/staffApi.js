import axios from 'axios'

const staffApi = axios.create({
  baseURL: 'http://localhost:8080',
  headers: { 'Content-Type': 'application/json' },
})

staffApi.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem('ykb_staff_auth')
    if (raw) {
      const { accessToken, tokenType } = JSON.parse(raw) || {}
      if (accessToken && tokenType) {
        config.headers.Authorization = `${tokenType} ${accessToken}`
      }
    }
  } catch { /* ignore */ }
  return config
}, (error) => Promise.reject(error))

staffApi.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      'Something went wrong. Please try again.'
    return Promise.reject(new Error(message))
  },
)

export default staffApi
