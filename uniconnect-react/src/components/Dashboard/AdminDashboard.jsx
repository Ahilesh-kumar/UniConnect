import { useState } from 'react'
import {
    Users, Shield, BarChart3, ChevronDown, Settings,
    CheckCircle, XCircle, Clock, AlertTriangle, Ban
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function AdminDashboard() {
    useAuth() // Ensure auth context is active

    // Collapsible sections
    const [collapsed, setCollapsed] = useState({
        users: false,
        verifications: false,
        analytics: true,
        reports: true
    })

    const toggle = (section) => setCollapsed(prev => ({ ...prev, [section]: !prev[section] }))

    const stats = {
        totalUsers: 1256,
        students: 892,
        alumni: 234,
        teachers: 78,
        pendingVerifications: 12,
        activeToday: 234
    }

    const pendingVerifications = [
        { id: 1, name: 'John Smith', email: 'john@university.edu', role: 'student', date: '2024-01-12' },
        { id: 2, name: 'Jane Doe', email: 'jane@company.com', role: 'recruiter', date: '2024-01-11' },
        { id: 3, name: 'Prof. Williams', email: 'williams@university.edu', role: 'teacher', date: '2024-01-10' }
    ]

    const recentUsers = [
        { id: 1, name: 'Alex Johnson', role: 'student', status: 'active', joined: '2024-01-15' },
        { id: 2, name: 'Sarah Chen', role: 'alumni', status: 'active', joined: '2024-01-14' },
        { id: 3, name: 'Mike Park', role: 'student', status: 'active', joined: '2024-01-13' },
        { id: 4, name: 'Spam User', role: 'student', status: 'suspended', joined: '2024-01-10' }
    ]

    const reports = [
        { id: 1, type: 'Fake Account', user: 'User123', by: 'User456', date: '2024-01-12' },
        { id: 2, type: 'Spam', user: 'SpamBot', by: 'User789', date: '2024-01-11' }
    ]

    const approveUser = (id) => alert(`User ${id} approved!`)
    const rejectUser = (id) => alert(`User ${id} rejected!`)
    const toggleStatus = (id) => alert(`User ${id} status toggled!`)

    const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'
    const getRoleBadge = (role) => {
        const colors = { student: '#22d3ee', alumni: '#8b5cf6', teacher: '#22c55e', recruiter: '#f59e0b', admin: '#ef4444' }
        return { background: `${colors[role]}20`, color: colors[role] }
    }

    return (
        <div className="role-dashboard admin-dashboard">
            {/* Header */}
            <div className="dashboard-header">
                <div className="welcome-section">
                    <h1>Admin Dashboard 🔐</h1>
                    <p>{stats.totalUsers} Total Users • {stats.activeToday} Active Today</p>
                </div>
            </div>

            {/* Quick Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
                {[
                    { label: 'Students', value: stats.students, color: '#22d3ee' },
                    { label: 'Alumni', value: stats.alumni, color: '#8b5cf6' },
                    { label: 'Teachers', value: stats.teachers, color: '#22c55e' },
                    { label: 'Pending', value: stats.pendingVerifications, color: '#f59e0b' }
                ].map(s => (
                    <div key={s.label} style={{
                        padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px',
                        borderLeft: `3px solid ${s.color}`
                    }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: s.color }}>{s.value}</div>
                        <div style={{ fontSize: '0.85rem', color: '#888' }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Dashboard Grid */}
            <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

                {/* ✅ PENDING VERIFICATIONS */}
                <div className={`dashboard-card collapsible-card ${collapsed.verifications ? 'collapsed' : ''}`}>
                    <div className="card-header" onClick={() => toggle('verifications')}>
                        <h3>
                            <Shield size={20} /> Pending Verifications
                            {collapsed.verifications && <span className="badge danger">{pendingVerifications.length}</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {pendingVerifications.map(v => (
                                <div key={v.id} style={{
                                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                                    padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px'
                                }}>
                                    <div style={{
                                        width: '40px', height: '40px', borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: '600', fontSize: '0.85rem'
                                    }}>{getInitials(v.name)}</div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{v.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#888' }}>
                                            <span style={{ ...getRoleBadge(v.role), padding: '1px 6px', borderRadius: '4px', fontSize: '0.7rem' }}>{v.role}</span>
                                            {' '} • {v.date}
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                        <button onClick={() => approveUser(v.id)} style={{ padding: '6px', background: 'rgba(34,197,94,0.2)', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                            <CheckCircle size={14} style={{ color: '#22c55e' }} />
                                        </button>
                                        <button onClick={() => rejectUser(v.id)} style={{ padding: '6px', background: 'rgba(239,68,68,0.2)', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                            <XCircle size={14} style={{ color: '#ef4444' }} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 👥 RECENT USERS */}
                <div className={`dashboard-card collapsible-card ${collapsed.users ? 'collapsed' : ''}`}>
                    <div className="card-header" onClick={() => toggle('users')}>
                        <h3>
                            <Users size={20} /> Recent Users
                            {collapsed.users && <span className="badge">{recentUsers.length}</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {recentUsers.map(u => (
                                <div key={u.id} style={{
                                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                                    padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '6px',
                                    opacity: u.status === 'suspended' ? 0.5 : 1
                                }}>
                                    <div style={{
                                        width: '32px', height: '32px', borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #22d3ee, #6366f1)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: '600', fontSize: '0.75rem'
                                    }}>{getInitials(u.name)}</div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{u.name}</div>
                                        <div style={{ fontSize: '0.7rem', color: '#888' }}>
                                            <span style={{ ...getRoleBadge(u.role), padding: '1px 6px', borderRadius: '4px' }}>{u.role}</span>
                                        </div>
                                    </div>
                                    <button onClick={() => toggleStatus(u.id)} style={{
                                        padding: '4px 8px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.7rem',
                                        background: u.status === 'active' ? 'rgba(239,68,68,0.2)' : 'rgba(34,197,94,0.2)',
                                        color: u.status === 'active' ? '#ef4444' : '#22c55e'
                                    }}>
                                        {u.status === 'active' ? 'Suspend' : 'Activate'}
                                    </button>
                                </div>
                            ))}
                        </div>
                        <Link to="/directory" className="view-all" style={{ display: 'block', marginTop: '0.75rem', fontSize: '0.85rem' }}>Manage All Users →</Link>
                    </div>
                </div>

                {/* 📊 ANALYTICS */}
                <div className={`dashboard-card collapsible-card compact ${collapsed.analytics ? 'collapsed' : ''}`}>
                    <div className="card-header" onClick={() => toggle('analytics')}>
                        <h3>
                            <BarChart3 size={20} /> Platform Analytics
                            {collapsed.analytics && <span className="badge">{stats.activeToday} active</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <div style={{ padding: '1rem', background: 'rgba(34,211,238,0.1)', borderRadius: '8px', textAlign: 'center' }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#22d3ee' }}>{stats.activeToday}</div>
                                <div style={{ fontSize: '0.8rem', color: '#888' }}>Active Today</div>
                            </div>
                            <div style={{ padding: '1rem', background: 'rgba(139,92,246,0.1)', borderRadius: '8px', textAlign: 'center' }}>
                                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#8b5cf6' }}>{stats.totalUsers}</div>
                                <div style={{ fontSize: '0.8rem', color: '#888' }}>Total Users</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ⚠️ REPORTS */}
                <div className={`dashboard-card collapsible-card compact ${collapsed.reports ? 'collapsed' : ''}`}>
                    <div className="card-header" onClick={() => toggle('reports')}>
                        <h3>
                            <AlertTriangle size={20} /> Reports
                            {collapsed.reports && reports.length > 0 && <span className="badge danger">{reports.length}</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {reports.map(r => (
                                <div key={r.id} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '0.5rem', background: 'rgba(239,68,68,0.05)', borderRadius: '6px',
                                    borderLeft: '3px solid #ef4444'
                                }}>
                                    <div>
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{r.type}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#888' }}>Reported: {r.user}</div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '4px' }}>
                                        <button style={{ padding: '4px 8px', background: 'rgba(239,68,68,0.2)', border: 'none', borderRadius: '4px', color: '#ef4444', fontSize: '0.7rem', cursor: 'pointer' }}>
                                            <Ban size={12} /> Ban
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AdminDashboard
