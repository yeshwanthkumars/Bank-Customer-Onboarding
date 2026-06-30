import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const rawAuthState = localStorage.getItem('ykb_auth')

    if (rawAuthState) {
      const authState = JSON.parse(rawAuthState)
      const { accessToken, tokenType } = authState || {}

      if (accessToken && tokenType) {
        config.headers.Authorization = `${tokenType} ${accessToken}`
      }
    }

    return config
  },
  (error) => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error ||
      'Something went wrong. Please try again.'

    return Promise.reject(new Error(message))
  },
)

export default api
