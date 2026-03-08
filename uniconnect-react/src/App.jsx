import { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout/Layout'
import Spotlight from './components/Spotlight/Spotlight'
import ErrorBoundary from './components/ErrorBoundary/ErrorBoundary'
import LoginPage from './pages/LoginPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import DashboardPage from './pages/DashboardPage'
import MessagesPage from './pages/MessagesPage'
import EventsPage from './pages/EventsPage'
import JobsPage from './pages/JobsPage'
import DirectoryPage from './pages/DirectoryPage'
import CareerPathPage from './pages/CareerPathPage'
import ProfilePage from './pages/ProfilePage'
import AIToolsPage from './pages/AIToolsPage'
import ProductivityPage from './pages/ProductivityPage'
import NetworkingPage from './pages/NetworkingPage'
import SettingsPage from './pages/SettingsPage'
import ResumePage from './pages/ResumePage'
import InterviewPrepPage from './pages/InterviewPrepPage'
import ForumsPage from './pages/ForumsPage'
import GradesPage from './pages/GradesPage'
import TimetablePage from './pages/TimetablePage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Loading UniConnect...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  const [spotlightOpen, setSpotlightOpen] = useState(false)
  const { user } = useAuth()

  // Global keyboard shortcut for Spotlight (Ctrl/Cmd + K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        if (user) {
          setSpotlightOpen(prev => !prev)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [user])

  return (
    <ErrorBoundary>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Protected Routes */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />
                  <Route path="dashboard" element={<DashboardPage />} />
                  <Route path="messages" element={<MessagesPage />} />
                  <Route path="events" element={<EventsPage />} />
                  <Route path="jobs" element={<JobsPage />} />
                  <Route path="directory" element={<DirectoryPage />} />
                  <Route path="career-path" element={<CareerPathPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="ai-tools" element={<AIToolsPage />} />
                  <Route path="productivity" element={<ProductivityPage />} />
                  <Route path="networking" element={<NetworkingPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  {/* New Feature Routes */}
                  <Route path="resume" element={<ResumePage />} />
                  <Route path="interview-prep" element={<InterviewPrepPage />} />
                  <Route path="forums" element={<ForumsPage />} />
                  <Route path="grades" element={<GradesPage />} />
                  <Route path="timetable" element={<TimetablePage />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* Spotlight Command Palette */}
      <Spotlight isOpen={spotlightOpen} onClose={() => setSpotlightOpen(false)} />
    </ErrorBoundary>
  )
}

export default App

