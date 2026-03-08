import { useAuth } from '../context/AuthContext'
import StudentDashboard from '../components/Dashboard/StudentDashboard'
import AlumniDashboard from '../components/Dashboard/AlumniDashboard'
import TeacherDashboard from '../components/Dashboard/TeacherDashboard'
import RecruiterDashboard from '../components/Dashboard/RecruiterDashboard'
import AdminDashboard from '../components/Dashboard/AdminDashboard'
import '../components/Dashboard/RoleDashboards.css'
import './DashboardPage.css'

function DashboardPage() {
    const { user } = useAuth()

    // Get user role - default to student if not set
    const userRole = user?.role?.toLowerCase() || 'student'

    // Render the appropriate dashboard based on role
    const renderDashboard = () => {
        switch (userRole) {
            case 'student':
                return <StudentDashboard />
            case 'alumni':
                return <AlumniDashboard />
            case 'teacher':
                return <TeacherDashboard />
            case 'recruiter':
                return <RecruiterDashboard />
            case 'admin':
                return <AdminDashboard />
            default:
                return <StudentDashboard />
        }
    }

    return (
        <div className="dashboard-page">
            {renderDashboard()}
        </div>
    )
}

export default DashboardPage
