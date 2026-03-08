import { useState } from 'react'
import {
    Users, Briefcase, Calendar, MessageSquare, ChevronDown,
    Bell, Check, X
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function AlumniDashboard() {
    const { user } = useAuth()

    // Collapsible sections
    const [collapsed, setCollapsed] = useState({
        mentorship: false,
        jobs: true,
        events: true,
        messages: true
    })

    const toggle = (section) => setCollapsed(prev => ({ ...prev, [section]: !prev[section] }))

    const mentorshipRequests = [
        { id: 1, name: 'Alex Johnson', major: 'Computer Science', year: '3rd Year', message: 'Looking for FAANG guidance' },
        { id: 2, name: 'Priya Sharma', major: 'Data Science', year: '4th Year', message: 'Need interview prep help' },
        { id: 3, name: 'James Lee', major: 'Software Engineering', year: '3rd Year', message: 'Career advice needed' }
    ]

    const myMentees = [
        { id: 1, name: 'Sarah Chen', major: 'CS', status: 'Active', lastChat: '2 days ago' },
        { id: 2, name: 'Mike Park', major: 'DS', status: 'Active', lastChat: '1 week ago' }
    ]

    const jobReferrals = [
        { id: 1, title: 'Software Engineer', company: user?.company || 'Google', applicants: 12, status: 'active' },
        { id: 2, title: 'Data Analyst', company: user?.company || 'Google', applicants: 8, status: 'active' }
    ]

    const events = [
        { id: 1, title: 'Class of 2020 Reunion', date: '2024-02-15', type: 'reunion' },
        { id: 2, title: 'Tech Networking Night', date: '2024-01-28', type: 'networking' },
        { id: 3, title: 'Career Panel', date: '2024-02-05', type: 'panel' }
    ]

    const messages = [
        { id: 1, from: 'Sarah Chen', preview: 'Thank you for the advice!', time: '2h ago', unread: true },
        { id: 2, from: 'Admin', preview: 'Your mentorship was approved', time: '1d ago', unread: false }
    ]

    const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'

    return (
        <div className="role-dashboard alumni-dashboard">
            {/* Header */}
            <div className="dashboard-header">
                <div className="welcome-section">
                    <h1>Welcome, {user?.name?.split(' ')[0] || 'Alumni'} 🎓</h1>
                    <p>{user?.jobTitle || 'Software Engineer'} at {user?.company || 'Tech Company'}</p>
                </div>
            </div>

            {/* Dashboard Grid */}
            <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

                {/* 🤝 MENTORSHIP - Primary Section */}
                <div className={`dashboard-card collapsible-card ${collapsed.mentorship ? 'collapsed' : ''}`} style={{ gridColumn: 'span 2' }}>
                    <div className="card-header" onClick={() => toggle('mentorship')}>
                        <h3>
                            <Users size={20} /> Mentorship
                            {collapsed.mentorship && <span className="badge danger">{mentorshipRequests.length} requests</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            {/* Pending Requests */}
                            <div>
                                <h4 style={{ fontSize: '0.9rem', color: '#888', marginBottom: '0.5rem' }}>
                                    <Bell size={14} style={{ marginRight: '4px' }} />
                                    Pending Requests ({mentorshipRequests.length})
                                </h4>
                                <div style={{ display: 'grid', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto' }}>
                                    {mentorshipRequests.map(r => (
                                        <div key={r.id} style={{
                                            display: 'flex', alignItems: 'center', gap: '0.75rem',
                                            padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px'
                                        }}>
                                            <div style={{
                                                width: '40px', height: '40px', borderRadius: '50%',
                                                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontWeight: '600', fontSize: '0.85rem'
                                            }}>{getInitials(r.name)}</div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ color: 'white', fontSize: '0.9rem' }}>{r.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#888' }}>{r.major} • {r.year}</div>
                                            </div>
                                            <div style={{ display: 'flex', gap: '4px' }}>
                                                <button style={{ padding: '6px', background: 'rgba(34,197,94,0.2)', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                                    <Check size={14} style={{ color: '#22c55e' }} />
                                                </button>
                                                <button style={{ padding: '6px', background: 'rgba(239,68,68,0.2)', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                                    <X size={14} style={{ color: '#ef4444' }} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            {/* Active Mentees */}
                            <div>
                                <h4 style={{ fontSize: '0.9rem', color: '#888', marginBottom: '0.5rem' }}>
                                    <Users size={14} style={{ marginRight: '4px' }} />
                                    Your Mentees ({myMentees.length})
                                </h4>
                                <div style={{ display: 'grid', gap: '0.5rem' }}>
                                    {myMentees.map(m => (
                                        <div key={m.id} style={{
                                            display: 'flex', alignItems: 'center', gap: '0.75rem',
                                            padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px'
                                        }}>
                                            <div style={{
                                                width: '40px', height: '40px', borderRadius: '50%',
                                                background: 'linear-gradient(135deg, #22d3ee, #6366f1)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                fontWeight: '600', fontSize: '0.85rem'
                                            }}>{getInitials(m.name)}</div>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ color: 'white', fontSize: '0.9rem' }}>{m.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: '#888' }}>{m.major} • {m.lastChat}</div>
                                            </div>
                                            <Link to="/messages" style={{ color: '#22d3ee', fontSize: '0.8rem' }}>Chat</Link>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 💼 JOB REFERRALS */}
                <div className={`dashboard-card collapsible-card compact ${collapsed.jobs ? 'collapsed' : ''}`}>
                    <div className="card-header" onClick={() => toggle('jobs')}>
                        <h3>
                            <Briefcase size={20} /> Job Referrals
                            {collapsed.jobs && <span className="badge">{jobReferrals.length}</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {jobReferrals.map(j => (
                                <div key={j.id} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '6px'
                                }}>
                                    <div>
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{j.title}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#888' }}>{j.company} • {j.applicants} applicants</div>
                                    </div>
                                    <span style={{
                                        fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px',
                                        background: j.status === 'active' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)',
                                        color: j.status === 'active' ? '#22c55e' : '#ef4444'
                                    }}>{j.status}</span>
                                </div>
                            ))}
                        </div>
                        <Link to="/jobs" className="view-all" style={{ display: 'block', marginTop: '0.75rem', fontSize: '0.85rem' }}>Post New Referral →</Link>
                    </div>
                </div>

                {/* 🎉 EVENTS */}
                <div className={`dashboard-card collapsible-card compact ${collapsed.events ? 'collapsed' : ''}`}>
                    <div className="card-header" onClick={() => toggle('events')}>
                        <h3>
                            <Calendar size={20} /> Alumni Events
                            {collapsed.events && <span className="badge">{events.length}</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {events.map(e => (
                                <div key={e.id} style={{
                                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                                    padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '6px'
                                }}>
                                    <div style={{
                                        background: 'rgba(99,102,241,0.2)', padding: '4px 8px',
                                        borderRadius: '4px', fontSize: '0.7rem', color: '#a5b4fc'
                                    }}>{new Date(e.date).toLocaleDateString('en', { day: '2-digit', month: 'short' })}</div>
                                    <span style={{ color: 'white', fontSize: '0.9rem' }}>{e.title}</span>
                                </div>
                            ))}
                        </div>
                        <Link to="/events" className="view-all" style={{ display: 'block', marginTop: '0.75rem', fontSize: '0.85rem' }}>View All Events →</Link>
                    </div>
                </div>

                {/* 💬 MESSAGES */}
                <div className={`dashboard-card collapsible-card compact ${collapsed.messages ? 'collapsed' : ''}`} style={{ gridColumn: 'span 2' }}>
                    <div className="card-header" onClick={() => toggle('messages')}>
                        <h3>
                            <MessageSquare size={20} /> Recent Messages
                            {collapsed.messages && messages.some(m => m.unread) && <span className="badge danger">New</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {messages.map(m => (
                                <div key={m.id} style={{
                                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                                    padding: '0.5rem', background: m.unread ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.03)',
                                    borderRadius: '6px', borderLeft: m.unread ? '3px solid #6366f1' : '3px solid transparent'
                                }}>
                                    <div style={{
                                        width: '36px', height: '36px', borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #22d3ee, #6366f1)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: '600', fontSize: '0.8rem'
                                    }}>{getInitials(m.from)}</div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{m.from}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#888' }}>{m.preview}</div>
                                    </div>
                                    <span style={{ fontSize: '0.7rem', color: '#666' }}>{m.time}</span>
                                </div>
                            ))}
                        </div>
                        <Link to="/messages" className="view-all" style={{ display: 'block', marginTop: '0.75rem', fontSize: '0.85rem' }}>View All Messages →</Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AlumniDashboard
