import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store/useStore'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'

function PrivateRoute({ children }) {
  const user = useStore((state) => state.user)
  if (!user) return <Navigate to="/login" />
  if (!user.yearlyFocus) return <Navigate to="/onboarding" />
  return <>{children}</>
}

function ProtectedRouteWrapper({ children }) {
  const user = useStore((state) => state.user)
  if (!user) return <Navigate to="/login" />
  return <>{children}</>
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route 
          path="/onboarding" 
          element={
            <ProtectedRouteWrapper>
              <Onboarding />
            </ProtectedRouteWrapper>
          } 
        />
        <Route 
          path="/" 
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
