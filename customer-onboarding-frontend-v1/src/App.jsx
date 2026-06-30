import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import AppRoutes from './routes/AppRoutes'
import './styles/onboarding.css'
import './styles/staff.css'

const App = () => {
  return (
    <>
      <AppRoutes />
      <ToastContainer position="top-center" autoClose={2500} hideProgressBar closeOnClick />
    </>
  )
}

export default App
