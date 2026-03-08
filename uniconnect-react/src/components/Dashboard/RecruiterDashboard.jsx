import { useState } from 'react'
import {
    Briefcase, Users, Calendar, MessageSquare, ChevronDown,
    Plus, Eye, Clock, CheckCircle
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

function RecruiterDashboard() {
    const { user } = useAuth()

    // Collapsible sections
    const [collapsed, setCollapsed] = useState({
        postings: false,
        candidates: true,
        events: true,
        messages: true
    })

    const toggle = (section) => setCollapsed(prev => ({ ...prev, [section]: !prev[section] }))

    const jobPostings = [
        { id: 1, title: 'Software Engineer', applicants: 45, status: 'active', posted: '2024-01-10' },
        { id: 2, title: 'Data Analyst', applicants: 32, status: 'active', posted: '2024-01-08' },
        { id: 3, title: 'Product Manager', applicants: 28, status: 'closed', posted: '2024-01-01' }
    ]

    const candidates = [
        { id: 1, name: 'Alex Johnson', role: 'Software Engineer', status: 'Interview', match: '95%' },
        { id: 2, name: 'Sarah Chen', role: 'Data Analyst', status: 'Screening', match: '88%' },
        { id: 3, name: 'Mike Park', role: 'Software Engineer', status: 'Offered', match: '92%' }
    ]

    const events = [
        { id: 1, title: 'Tech Career Fair', date: '2024-01-25', attendees: 150 },
        { id: 2, title: 'On-campus Interviews', date: '2024-02-01', attendees: 20 }
    ]

    const messages = [
        { id: 1, from: 'Alex Johnson', preview: 'Thank you for the opportunity!', time: '1h ago', unread: true },
        { id: 2, from: 'Career Services', preview: 'Your booth is confirmed', time: '2d ago', unread: false }
    ]

    const getInitials = (name) => name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'

    return (
        <div className="role-dashboard recruiter-dashboard">
            {/* Header */}
            <div className="dashboard-header">
                <div className="welcome-section">
                    <h1>Welcome, {user?.name?.split(' ')[0] || 'Recruiter'} 💼</h1>
                    <p>{user?.company || 'Your Company'} • {jobPostings.filter(j => j.status === 'active').length} Active Postings</p>
                </div>
            </div>

            {/* Dashboard Grid */}
            <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

                {/* 💼 JOB POSTINGS - Primary Section */}
                <div className={`dashboard-card collapsible-card ${collapsed.postings ? 'collapsed' : ''}`} style={{ gridColumn: 'span 2' }}>
                    <div className="card-header" onClick={() => toggle('postings')}>
                        <h3>
                            <Briefcase size={20} /> Job Postings
                            {collapsed.postings && <span className="badge">{jobPostings.length}</span>}
                        </h3>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <button onClick={(e) => { e.stopPropagation(); }} style={{
                                padding: '6px 12px', background: 'linear-gradient(135deg, #8b5cf6, #d946ef)',
                                border: 'none', borderRadius: '6px', color: 'white', fontSize: '0.8rem', cursor: 'pointer'
                            }}>
                                <Plus size={14} style={{ marginRight: '4px' }} /> New Job
                            </button>
                            <span className="collapse-toggle"><ChevronDown size={16} /></span>
                        </div>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {jobPostings.map(j => (
                                <div key={j.id} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{
                                            width: '40px', height: '40px', borderRadius: '8px',
                                            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}>
                                            <Briefcase size={18} />
                                        </div>
                                        <div>
                                            <div style={{ color: 'white', fontSize: '0.95rem', fontWeight: '500' }}>{j.title}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#888' }}>{j.applicants} applicants • Posted {j.posted}</div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <span style={{
                                            fontSize: '0.7rem', padding: '4px 10px', borderRadius: '6px',
                                            background: j.status === 'active' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)',
                                            color: j.status === 'active' ? '#22c55e' : '#ef4444'
                                        }}>{j.status}</span>
                                        <button style={{ padding: '6px', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                                            <Eye size={14} style={{ color: '#22d3ee' }} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Link to="/jobs" className="view-all" style={{ display: 'block', marginTop: '0.75rem', fontSize: '0.85rem' }}>Manage All Jobs →</Link>
                    </div>
                </div>

                {/* 👥 CANDIDATES */}
                <div className={`dashboard-card collapsible-card compact ${collapsed.candidates ? 'collapsed' : ''}`}>
                    <div className="card-header" onClick={() => toggle('candidates')}>
                        <h3>
                            <Users size={20} /> Top Candidates
                            {collapsed.candidates && <span className="badge">{candidates.length}</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {candidates.map(c => (
                                <div key={c.id} style={{
                                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                                    padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '6px'
                                }}>
                                    <div style={{
                                        width: '36px', height: '36px', borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #22d3ee, #6366f1)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: '600', fontSize: '0.8rem'
                                    }}>{getInitials(c.name)}</div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{c.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#888' }}>{c.role}</div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.8rem', color: '#22d3ee', fontWeight: '600' }}>{c.match}</div>
                                        <div style={{ fontSize: '0.7rem', color: '#888' }}>{c.status}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Link to="/directory" className="view-all" style={{ display: 'block', marginTop: '0.75rem', fontSize: '0.85rem' }}>View All Candidates →</Link>
                    </div>
                </div>

                {/* 🎉 EVENTS */}
                <div className={`dashboard-card collapsible-card compact ${collapsed.events ? 'collapsed' : ''}`}>
                    <div className="card-header" onClick={() => toggle('events')}>
                        <h3>
                            <Calendar size={20} /> Upcoming Events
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
                                        background: 'rgba(99,102,241,0.2)', padding: '6px 10px',
                                        borderRadius: '6px', fontSize: '0.7rem', color: '#a5b4fc', textAlign: 'center'
                                    }}>
                                        <div style={{ fontWeight: '600' }}>{new Date(e.date).toLocaleDateString('en', { day: '2-digit' })}</div>
                                        <div>{new Date(e.date).toLocaleDateString('en', { month: 'short' })}</div>
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{e.title}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#888' }}>{e.attendees} expected attendees</div>
                                    </div>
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

export default RecruiterDashboard
