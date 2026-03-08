import { NavLink } from 'react-router-dom'
import {
    LayoutDashboard,
    MessageSquare,
    Calendar,
    Briefcase,
    Users,
    TrendingUp,
    User,
    Bot,
    Target,
    Network,
    ChevronLeft,
    ChevronRight,
    GraduationCap,
    Shield,
    FileText,
    Mic,
    BookOpen,
    CalendarDays
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

// Define nav items with role access
const allNavItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['student', 'alumni', 'teacher', 'recruiter', 'admin'] },
    { path: '/messages', icon: MessageSquare, label: 'Messages', roles: ['student', 'alumni', 'teacher', 'recruiter', 'admin'] },
    { path: '/events', icon: Calendar, label: 'Events', roles: ['student', 'alumni', 'teacher', 'recruiter', 'admin'] },
    { path: '/jobs', icon: Briefcase, label: 'Jobs', roles: ['student', 'alumni', 'recruiter', 'admin'] },
    { path: '/directory', icon: Users, label: 'Directory', roles: ['student', 'alumni', 'teacher', 'recruiter', 'admin'] },
    { path: '/forums', icon: MessageSquare, label: 'Forums', roles: ['student', 'alumni', 'teacher'] },
    { path: '/career-path', icon: TrendingUp, label: 'Career Path', roles: ['student', 'alumni'] },
    { path: '/grades', icon: BookOpen, label: 'Grades', roles: ['student', 'teacher', 'admin'] },
    { path: '/timetable', icon: CalendarDays, label: 'Timetable', roles: ['student', 'teacher', 'admin'] },
    { path: '/ai-tools', icon: Bot, label: 'AI Tools', roles: ['student', 'alumni'] },
    { path: '/productivity', icon: Target, label: 'Productivity', roles: ['student', 'alumni', 'teacher'] },
    { path: '/networking', icon: Network, label: 'Networking', roles: ['student', 'alumni', 'teacher', 'recruiter'] },
    { path: '/profile', icon: User, label: 'Profile', roles: ['student', 'alumni', 'teacher', 'recruiter', 'admin'] },
]

function Sidebar({ collapsed, onToggle }) {
    const { user, logout } = useAuth()
    const userRole = user?.role?.toLowerCase() || 'student'

    // Calculate student year (for hiding jobs for 1st/2nd year)
    const studentYear = user?.graduationYear
        ? (new Date().getFullYear() - (user.graduationYear - 4))
        : 2 // Default to 2nd year
    const canAccessJobs = userRole !== 'student' || studentYear >= 3

    // Filter nav items based on user role and year
    const navItems = allNavItems.filter(item => {
        // Basic role check
        if (!item.roles.includes(userRole)) return false
        // Hide Jobs for students below 3rd year
        if (item.path === '/jobs' && !canAccessJobs) return false
        return true
    })

    // Get user initials for avatar fallback
    const getInitials = (name) => {
        if (!name) return 'U'
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    }

    // Get role display name
    const getRoleDisplay = (role) => {
        const displays = {
            student: '👨‍🎓 Student',
            alumni: '🎓 Alumni',
            teacher: '👨‍🏫 Teacher',
            recruiter: '💼 Recruiter',
            admin: '🔐 Admin'
        }
        return displays[role] || role
    }

    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            <div className="sidebar-header">
                <div className="logo">
                    <GraduationCap className="logo-icon" />
                    {!collapsed && <span className="logo-text">UniConnect</span>}
                </div>
                <button className="toggle-btn" onClick={onToggle}>
                    {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
            </div>

            <nav className="sidebar-nav">
                {navItems.map(item => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                        <item.icon className="nav-icon" size={20} />
                        {!collapsed && <span className="nav-label">{item.label}</span>}
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                {user && (
                    <div className="user-info">
                        {user.avatar ? (
                            <img src={user.avatar} alt={user.name} className="user-avatar" />
                        ) : (
                            <div className="user-avatar-fallback">{getInitials(user.name)}</div>
                        )}
                        {!collapsed && (
                            <div className="user-details">
                                <span className="user-name">{user.name}</span>
                                <span className="user-role">{getRoleDisplay(userRole)}</span>
                            </div>
                        )}
                    </div>
                )}
                <button className="logout-btn" onClick={logout}>
                    {collapsed ? '👋' : 'Logout'}
                </button>
            </div>
        </aside>
    )
}

export default Sidebar
