import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Search, Settings, Moon, Sun, Check } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { notificationsAPI } from '../../services/api'

function Header() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [darkMode, setDarkMode] = useState(() => {
        const saved = localStorage.getItem('theme')
        return saved ? saved === 'dark' : true
    })
    const [searchQuery, setSearchQuery] = useState('')
    const [showNotifications, setShowNotifications] = useState(false)
    const [notifications, setNotifications] = useState([])
    const [unreadCount, setUnreadCount] = useState(0)
    const [loading, setLoading] = useState(false)

    // Fetch notifications on mount
    useEffect(() => {
        fetchNotifications()
    }, [])

    const fetchNotifications = async () => {
        try {
            const data = await notificationsAPI.getNotifications()
            setNotifications(data.notifications || [])
            setUnreadCount(data.notifications?.filter(n => !n.read).length || 0)
        } catch {
            // Fallback to sample notifications if API fails
            setNotifications([
                { id: 1, icon: '💬', message: 'New message from Sarah Chen', time: '2 minutes ago', read: false },
                { id: 2, icon: '🎉', message: "You've been accepted to Tech Career Fair!", time: '1 hour ago', read: false },
                { id: 3, icon: '💼', message: 'New job matching your profile', time: '3 hours ago', read: true }
            ])
            setUnreadCount(2)
        }
    }

    const markAllRead = async () => {
        setLoading(true)
        try {
            await notificationsAPI.markAllRead()
            setNotifications(prev => prev.map(n => ({ ...n, read: true })))
            setUnreadCount(0)
        } catch {
            // Fallback: just update local state
            setNotifications(prev => prev.map(n => ({ ...n, read: true })))
            setUnreadCount(0)
        }
        setLoading(false)
    }

    // Apply theme on mount and when it changes
    useEffect(() => {
        const theme = darkMode ? 'dark' : 'light'
        document.documentElement.setAttribute('data-theme', theme)
        localStorage.setItem('theme', theme)
    }, [darkMode])

    const toggleTheme = () => {
        setDarkMode(prev => !prev)
    }

    // Get user initials for avatar fallback
    const getInitials = (name) => {
        if (!name) return 'U'
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    }

    const getTimeAgo = (timestamp) => {
        if (!timestamp) return 'Just now'
        const diff = Date.now() - new Date(timestamp).getTime()
        const mins = Math.floor(diff / 60000)
        if (mins < 1) return 'Just now'
        if (mins < 60) return `${mins} minutes ago`
        const hours = Math.floor(mins / 60)
        if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`
        return `${Math.floor(hours / 24)} day${Math.floor(hours / 24) > 1 ? 's' : ''} ago`
    }

    return (
        <header className="header">
            <div className="header-left">
                <div className="search-box">
                    <Search className="search-icon" size={18} />
                    <input
                        type="text"
                        placeholder="Search anything..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="header-right">
                <button className="header-btn" onClick={toggleTheme} title="Toggle theme">
                    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                <div className="notification-wrapper">
                    <button
                        className="header-btn"
                        onClick={() => setShowNotifications(!showNotifications)}
                        title="Notifications"
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && <span className="notification-dot"></span>}
                    </button>

                    {showNotifications && (
                        <div className="notifications-dropdown">
                            <div className="dropdown-header">
                                <h4>Notifications</h4>
                                <button
                                    className="mark-read-btn"
                                    onClick={markAllRead}
                                    disabled={loading || unreadCount === 0}
                                >
                                    {loading ? 'Marking...' : <><Check size={14} /> Mark all read</>}
                                </button>
                            </div>
                            <div className="notification-list">
                                {notifications.length === 0 ? (
                                    <div className="notification-empty">No notifications</div>
                                ) : (
                                    notifications.map(notif => (
                                        <div key={notif.id} className={`notification-item ${!notif.read ? 'unread' : ''}`}>
                                            <div className="notification-icon">{notif.icon || '🔔'}</div>
                                            <div className="notification-content">
                                                <p>{notif.message}</p>
                                                <span className="notification-time">
                                                    {notif.time || getTimeAgo(notif.created_at)}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <button className="header-btn" title="Settings" onClick={() => navigate('/settings')}>
                    <Settings size={20} />
                </button>

                <div className="header-user">
                    {user?.avatar ? (
                        <img src={user.avatar} alt={user?.name} className="header-avatar" />
                    ) : (
                        <div className="header-avatar">{getInitials(user?.name)}</div>
                    )}
                </div>
            </div>
        </header>
    )
}

export default Header
