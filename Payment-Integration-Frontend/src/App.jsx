import './App.css'
import { Routes, Route } from 'react-router'
import PaymentPage from './pages/PaymentPage'

function App() {

  return (
    <Routes>
      <Route path='/' element={<PaymentPage />} />
    </Routes>
  )
}

export default App
