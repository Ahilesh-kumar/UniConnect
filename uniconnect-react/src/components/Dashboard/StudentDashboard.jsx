import { useState, useEffect, useCallback, useMemo } from 'react'
import {
    BookOpen, FileText, Calendar, Clock, Download, Search, Filter,
    ChevronDown, ChevronUp, CheckCircle, AlertCircle, Briefcase, BarChart3,
    Star, Eye, StickyNote, MapPin, Users, Bell, Upload, Link2,
    TrendingUp, TrendingDown, Award, Bookmark, Building, DollarSign
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { jobsAPI, eventsAPI, gradesAPI, materialsAPI, productivityAPI } from '../../services/api'
import PDFViewer from '../PDFViewer/PDFViewer'
import './StudentDashboard.css'

function StudentDashboard() {

    // Helper function - must be defined before useState that uses it
    function getWeekDates() {
        const today = new Date()
        const week = []
        const startOfWeek = new Date(today)
        startOfWeek.setDate(today.getDate() - today.getDay())
        for (let i = 0; i < 7; i++) {
            const day = new Date(startOfWeek)
            day.setDate(startOfWeek.getDate() + i)
            week.push(day)
        }
        return week
    }

    const { user } = useAuth()
    const [materials, setMaterials] = useState([])
    const [events, setEvents] = useState([])
    const [submissions, setSubmissions] = useState([]) // Mapped from deadlines
    const [grades, setGrades] = useState([])
    const [jobs, setJobs] = useState([])
    const [gpa, setGpa] = useState('0.0')

    const [viewingMaterial, setViewingMaterial] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterCourse, setFilterCourse] = useState('all')
    const [filterType, setFilterType] = useState('all')
    const [groupByCourse, setGroupByCourse] = useState(false)
    const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('materialFavorites') || '[]'))
    const [notes, setNotes] = useState(() => JSON.parse(localStorage.getItem('materialNotes') || '{}'))
    const [editingNote, setEditingNote] = useState(null)
    const [noteText, setNoteText] = useState('')
    const [rsvpStatus, setRsvpStatus] = useState(() => JSON.parse(localStorage.getItem('eventRsvp') || '{}'))
    const [reminders, setReminders] = useState(() => JSON.parse(localStorage.getItem('eventReminders') || '[]'))
    const [savedJobs, setSavedJobs] = useState(() => JSON.parse(localStorage.getItem('savedJobs') || '[]'))
    const [appliedJobs, setAppliedJobs] = useState(() => JSON.parse(localStorage.getItem('appliedJobs') || '[]'))
    const [expandedGrade, setExpandedGrade] = useState(null)
    const [calendarWeek] = useState(getWeekDates())

    const [collapsed, setCollapsed] = useState({
        materials: false, events: false, submissions: false, grades: false, jobs: false
    })

    const toggle = (section) => setCollapsed(prev => ({ ...prev, [section]: !prev[section] }))

    // Time-based greeting
    const getGreeting = () => {
        const hour = new Date().getHours()
        if (hour < 12) return 'Good Morning'
        if (hour < 17) return 'Good Afternoon'
        return 'Good Evening'
    }

    const formatDate = () => {
        return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
    }

    const studentYear = user?.graduationYear ? (new Date().getFullYear() - (user.graduationYear - 4)) : 2
    const canAccessJobs = studentYear >= 3
    const enrolledCourses = grades.map(g => g.course)


    // Data Fetching
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // 1. Materials
                try {
                    const matRes = await materialsAPI.getStudentMaterials()
                    setMaterials(matRes.materials.map(m => ({
                        ...m,
                        views: Math.floor(Math.random() * 50) + 10, // Mock views for now
                        tag: m.file_type?.includes('PDF') ? 'Lecture' : 'Assignment'
                    })))
                } catch (e) { console.error("Materials fetch error", e) }

                // 2. Events
                try {
                    const eventsRes = await eventsAPI.getUpcomingEvents(5)
                    setEvents(eventsRes.events.map(e => ({
                        ...e,
                        emoji: '🎉', // Default emoji if missing
                        isOnline: e.location?.toLowerCase().includes('online') || false
                    })))
                } catch (e) { console.error("Events fetch error", e) }

                // 3. Grades & GPA
                try {
                    const gradesRes = await gradesAPI.getGrades()
                    const fetchedGrades = gradesRes.grades.map(g => ({
                        course: g.course_code || g.course_name,
                        name: g.course_name,
                        grade: g.grade || 'N/A',
                        credits: g.credits,
                        score: g.score || 0,
                        trend: 'up', // Mock trend
                        rank: 10, // Mock rank
                        totalStudents: 50,
                        breakdown: { final: g.score || 0 }
                    }))
                    setGrades(fetchedGrades)

                    // Calc GPA
                    if (fetchedGrades.length > 0) {
                        const gradePoints = { 'A+': 4.0, 'A': 4.0, 'A-': 3.7, 'B+': 3.3, 'B': 3.0, 'B-': 2.7, 'C+': 2.3, 'C': 2.0, 'C-': 1.7, 'D': 1.0, 'F': 0.0 }
                        let totalPoints = 0
                        let totalCredits = 0
                        fetchedGrades.forEach(g => {
                            const points = gradePoints[g.grade] || 0
                            totalPoints += points * g.credits
                            totalCredits += g.credits
                        })
                        setGpa(totalCredits ? (totalPoints / totalCredits).toFixed(2) : '0.0')
                    }
                } catch (e) { console.error("Grades fetch error", e) }

                // 4. Deadlines (mapped to submissions)
                try {
                    const deadlinesRes = await productivityAPI.getDeadlines()
                    // Map deadlines to submission-like objects
                    const mappedSubmissions = deadlinesRes.deadlines.map(d => ({
                        id: d.id,
                        title: d.title,
                        course: 'General', // Deadline model doesn't store course yet
                        due: d.due_date,
                        status: 'pending',
                        progress: 0,
                        totalSubmitted: 0,
                        totalStudents: 0
                    }))
                    setSubmissions(mappedSubmissions)
                } catch (e) { console.error("Deadlines fetch error", e) }

                // 5. Jobs
                if (canAccessJobs) {
                    try {
                        const jobsRes = await jobsAPI.getRecentJobs(3)
                        setJobs(jobsRes.jobs.map(j => ({
                            ...j,
                            logo: '💼',
                            matchScore: 85, // Mock
                            alumniCount: 5 // Mock
                        })))
                    } catch (e) { console.error("Jobs fetch error", e) }
                }

            } catch (error) {
                console.error("Dashboard data fetch failed", error)
            }
        }

        if (user) fetchDashboardData()
    }, [user, canAccessJobs])

    // Filter materials based on search and filters
    const filteredMaterials = useMemo(() => {
        return materials.filter(m => {
            const matchesSearch = !searchTerm ||
                m.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                m.course?.toLowerCase().includes(searchTerm.toLowerCase())
            const matchesCourse = filterCourse === 'all' || m.course === filterCourse
            const matchesType = filterType === 'all' || m.tag === filterType
            return matchesSearch && matchesCourse && matchesType
        })
    }, [materials, searchTerm, filterCourse, filterType])

    // ... (rest of render logic)

    const getCountdown = (dateStr) => {
        const diff = new Date(dateStr) - new Date()
        if (diff < 0) return 'Passed'
        const days = Math.floor(diff / (1000 * 60 * 60 * 24))
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
        if (days > 0) return `${days}d ${hours}h left`
        return `${hours}h left`
    }

    const getEventColor = (type) => {
        const colors = { career: '#3b82f6', workshop: '#8b5cf6', deadline: '#ef4444', networking: '#10b981' }
        return colors[type] || '#6366f1'
    }

    const toggleRsvp = (id, status) => {
        const newRsvp = { ...rsvpStatus, [id]: rsvpStatus[id] === status ? null : status }
        setRsvpStatus(newRsvp)
        localStorage.setItem('eventRsvp', JSON.stringify(newRsvp))
    }

    const toggleReminder = (id) => {
        const newReminders = reminders.includes(id) ? reminders.filter(r => r !== id) : [...reminders, id]
        setReminders(newReminders)
        localStorage.setItem('eventReminders', JSON.stringify(newReminders))
    }

    const hasEventOnDate = (date) => events.some(e => new Date(e.date).toDateString() === date.toDateString())

    const getTimeRemaining = (dateStr) => {
        const diff = new Date(dateStr) - new Date()
        const days = Math.floor(diff / (1000 * 60 * 60 * 24))
        if (days < 0) return { text: `Overdue by ${Math.abs(days)} day${Math.abs(days) > 1 ? 's' : ''}`, overdue: true }
        if (days === 0) return { text: 'Due today!', urgent: true }
        if (days === 1) return { text: 'Due tomorrow', urgent: true }
        return { text: `Due in ${days} days`, overdue: false }
    }

    const toggleSaveJob = (id) => {
        const newSaved = savedJobs.includes(id) ? savedJobs.filter(j => j !== id) : [...savedJobs, id]
        setSavedJobs(newSaved)
        localStorage.setItem('savedJobs', JSON.stringify(newSaved))
    }

    const toggleApplyJob = (id) => {
        const newApplied = appliedJobs.includes(id) ? appliedJobs.filter(j => j !== id) : [...appliedJobs, id]
        setAppliedJobs(newApplied)
        localStorage.setItem('appliedJobs', JSON.stringify(newApplied))
    }

    const getFileIcon = (type) => {
        if (type?.includes('PDF')) return '📕'
        if (type?.includes('Word')) return '📘'
        return '📄'
    }

    const getTagColor = (tag) => {
        const colors = { Lecture: '#22d3ee', Assignment: '#f59e0b', Reference: '#a855f7' }
        return colors[tag] || '#6366f1'
    }

    return (
        <div className="role-dashboard student-dashboard enhanced">
            {/* ENHANCED HEADER */}
            <div className="dashboard-header-enhanced">
                <div className="header-pattern" />
                <div className="header-content">
                    <div className="header-left">
                        <h1 className="greeting">{getGreeting()}, {user?.name?.split(' ')[0] || 'Student'} <span>👋</span></h1>
                        <p className="header-date">{formatDate()}</p>
                        <p className="header-info">Year {studentYear} • {enrolledCourses.length} Courses Enrolled</p>
                    </div>
                    <div className="header-stats">
                        <div className="header-stat-box">
                            <div className="stat-value">{gpa}</div>
                            <div className="stat-label">GPA</div>
                        </div>
                        <div className="header-stat-box urgent">
                            <div className="stat-value">{submissions.filter(s => s.status === 'pending').length}</div>
                            <div className="stat-label">Pending</div>
                        </div>
                        <div className="header-stat-box">
                            <div className="stat-value">{events.length}</div>
                            <div className="stat-label">Events</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="dashboard-grid">
                {/* STUDY MATERIALS - Enhanced */}
                <div className="dashboard-card full-width materials-card">
                    <div className="card-accent cyan" />
                    <div className="card-header" onClick={() => toggle('materials')}>
                        <h3><span className="icon-box cyan"><BookOpen size={20} /></span> Study Materials <span className="badge cyan">{materials.length}</span></h3>
                        {collapsed.materials ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                    </div>
                    {!collapsed.materials && (
                        <div className="card-content">
                            <div className="materials-toolbar">
                                <div className="search-box">
                                    <Search size={16} />
                                    <input type="text" placeholder="Search materials..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                                </div>
                                <div className="filter-group">
                                    <select value={filterCourse} onChange={e => setFilterCourse(e.target.value)}>
                                        <option value="all">All Courses</option>
                                        {enrolledCourses.map(c => <option key={c} value={c}>{c}</option>)}
                                    </select>
                                    <select value={filterType} onChange={e => setFilterType(e.target.value)}>
                                        <option value="all">All Types</option>
                                        <option value="Lecture">Lecture</option>
                                        <option value="Assignment">Assignment</option>
                                        <option value="Reference">Reference</option>
                                    </select>
                                    <button className={`group-btn ${groupByCourse ? 'active' : ''}`} onClick={() => setGroupByCourse(!groupByCourse)}>
                                        <Filter size={14} /> Group
                                    </button>
                                </div>
                            </div>
                            <div className="materials-list">
                                {groupByCourse ? (
                                    Object.entries(groupedMaterials || {}).map(([course, items]) => (
                                        <div key={course} className="material-group">
                                            <h4 className="group-title">{course}</h4>
                                            {items.map(m => <MaterialItem key={m.id} m={m} favorites={favorites} notes={notes} toggleFavorite={toggleFavorite} editingNote={editingNote} setEditingNote={setEditingNote} noteText={noteText} setNoteText={setNoteText} saveNote={saveNote} getFileIcon={getFileIcon} getTagColor={getTagColor} setViewingMaterial={setViewingMaterial} />)}
                                        </div>
                                    ))
                                ) : (
                                    filteredMaterials.map(m => <MaterialItem key={m.id} m={m} favorites={favorites} notes={notes} toggleFavorite={toggleFavorite} editingNote={editingNote} setEditingNote={setEditingNote} noteText={noteText} setNoteText={setNoteText} saveNote={saveNote} getFileIcon={getFileIcon} getTagColor={getTagColor} setViewingMaterial={setViewingMaterial} />)
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* EVENTS - Enhanced */}
                <div className="dashboard-card events-card">
                    <div className="card-accent orange" />
                    <div className="card-header" onClick={() => toggle('events')}>
                        <h3><span className="icon-box orange"><Calendar size={20} /></span> Upcoming Events <span className="badge orange">{events.length}</span></h3>
                        {collapsed.events ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                    </div>
                    {!collapsed.events && (
                        <div className="card-content">
                            <div className="mini-calendar">
                                {calendarWeek.map((day, i) => (
                                    <div key={i} className={`calendar-day ${day.toDateString() === new Date().toDateString() ? 'today' : ''}`}>
                                        <span className="day-name">{day.toLocaleDateString('en', { weekday: 'short' })}</span>
                                        <span className="day-num">{day.getDate()}</span>
                                        {hasEventOnDate(day) && <span className="event-dot" />}
                                    </div>
                                ))}
                            </div>
                            <div className="events-list">
                                {events.map(e => (
                                    <div key={e.id} className={`event-item ${e.urgent ? 'urgent' : ''}`} style={{ borderLeftColor: getEventColor(e.type) }}>
                                        <div className="event-main">
                                            <span className="event-emoji">{e.emoji}</span>
                                            <div className="event-info">
                                                <div className="event-title">{e.title}</div>
                                                <div className="event-meta">
                                                    <span><MapPin size={12} /> {e.location}</span>
                                                    {e.attendees > 0 && <span><Users size={12} /> {e.attendees} attending</span>}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="event-right">
                                            <div className="event-countdown">{getCountdown(e.date)}</div>
                                            <div className="event-actions">
                                                <button className={`rsvp-btn ${rsvpStatus[e.id] === 'going' ? 'active' : ''}`} onClick={() => toggleRsvp(e.id, 'going')}>Going</button>
                                                <button className={`reminder-btn ${reminders.includes(e.id) ? 'active' : ''}`} onClick={() => toggleReminder(e.id)}><Bell size={14} /></button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Link to="/events" className="view-all-link">View All Events →</Link>
                        </div>
                    )}
                </div>

                {/* SUBMISSIONS - Enhanced */}
                <div className="dashboard-card submissions-card">
                    <div className="card-accent green" />
                    <div className="card-header" onClick={() => toggle('submissions')}>
                        <h3><span className="icon-box green"><FileText size={20} /></span> Submissions <span className="badge red">{submissions.filter(s => s.status === 'pending').length}</span></h3>
                        {collapsed.submissions ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                    </div>
                    {!collapsed.submissions && (
                        <div className="card-content">
                            {submissions.map(s => {
                                const timeInfo = getTimeRemaining(s.due)
                                return (
                                    <div key={s.id} className={`submission-item ${timeInfo.overdue ? 'overdue' : ''} ${timeInfo.urgent ? 'urgent' : ''}`}>
                                        <div className="submission-header">
                                            <div className="submission-info">
                                                <div className="submission-title">{s.title}</div>
                                                <div className="submission-meta">{s.course} • <span className={timeInfo.overdue ? 'text-red' : timeInfo.urgent ? 'text-orange' : ''}>{timeInfo.text}</span></div>
                                            </div>
                                            <div className="submission-status">{s.status === 'submitted' ? <CheckCircle size={18} className="text-green" /> : <AlertCircle size={18} className="text-orange" />}</div>
                                        </div>
                                        <div className="submission-progress">
                                            <div className="progress-bar"><div className="progress-fill" style={{ width: `${s.progress}%`, background: s.progress === 100 ? 'var(--green)' : 'var(--orange)' }} /></div>
                                            <span className="progress-text">{s.progress}%</span>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>

                {/* GRADES - Enhanced */}
                <div className="dashboard-card grades-card">
                    <div className="card-accent purple" />
                    <div className="card-header" onClick={() => toggle('grades')}>
                        <h3><span className="icon-box purple"><BarChart3 size={20} /></span> Grades <span className="badge purple">GPA {gpa}</span></h3>
                        {collapsed.grades ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                    </div>
                    {!collapsed.grades && (
                        <div className="card-content">
                            {grades.map(g => (
                                <div key={g.course} className="grade-item">
                                    <div className="grade-main" onClick={() => setExpandedGrade(expandedGrade === g.course ? null : g.course)}>
                                        <div className="grade-info">
                                            <div className="grade-name">{g.name}</div>
                                            <div className="grade-meta">{g.course} • {g.credits} credits</div>
                                        </div>
                                        <div className="grade-stats">
                                            <div className="grade-rank"><Award size={14} /> Top {Math.round((g.rank / g.totalStudents) * 100)}%</div>
                                            <div className="grade-trend">{g.trend === 'up' ? <TrendingUp size={16} className="text-green" /> : <TrendingDown size={16} className="text-red" />}</div>
                                            <div className="grade-score-bar"><div style={{ width: `${g.score}%` }} /></div>
                                            <span className="grade-letter">{g.grade}</span>
                                        </div>
                                    </div>
                                    {expandedGrade === g.course && (
                                        <div className="grade-breakdown">
                                            <h5>Score Breakdown</h5>
                                            <div className="breakdown-grid">
                                                {Object.entries(g.breakdown).map(([key, val]) => (
                                                    <div key={key} className="breakdown-item">
                                                        <span className="breakdown-label">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                                                        <div className="breakdown-bar"><div style={{ width: `${val}%` }} /></div>
                                                        <span className="breakdown-value">{val}%</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                            <Link to="/grades" className="view-all-link">View All Grades →</Link>
                        </div>
                    )}
                </div>

                {/* JOBS - Enhanced (3rd year+) */}
                {canAccessJobs && (
                    <div className="dashboard-card full-width jobs-card">
                        <div className="card-accent blue" />
                        <div className="card-header" onClick={() => toggle('jobs')}>
                            <h3><span className="icon-box blue"><Briefcase size={20} /></span> Jobs & Internships <span className="badge blue">{jobs.length} new</span></h3>
                            {collapsed.jobs ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                        </div>
                        {!collapsed.jobs && (
                            <div className="card-content">
                                <div className="jobs-grid">
                                    {jobs.map(j => (
                                        <div key={j.id} className={`job-item ${appliedJobs.includes(j.id) ? 'applied' : ''}`}>
                                            <div className="job-header">
                                                <span className="job-logo">{j.logo}</span>
                                                <div className="job-match"><span className="match-score">{j.matchScore}%</span> match</div>
                                            </div>
                                            <div className="job-title">{j.title}</div>
                                            <div className="job-company"><Building size={14} /> {j.company}</div>
                                            <div className="job-details">
                                                <span><MapPin size={12} /> {j.location}</span>
                                                <span className={`remote-tag ${j.remote.toLowerCase()}`}>{j.remote}</span>
                                            </div>
                                            <div className="job-salary"><DollarSign size={14} /> {j.salary}</div>
                                            <div className="job-footer">
                                                <span className="job-deadline"><Clock size={12} /> Apply by {new Date(j.deadline).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</span>
                                                <span className="job-alumni"><Users size={12} /> {j.alumniCount} alumni</span>
                                            </div>
                                            <div className="job-actions">
                                                <button className={`save-btn ${savedJobs.includes(j.id) ? 'saved' : ''}`} onClick={() => toggleSaveJob(j.id)}><Bookmark size={14} /> {savedJobs.includes(j.id) ? 'Saved' : 'Save'}</button>
                                                <button className={`apply-btn ${appliedJobs.includes(j.id) ? 'applied' : ''}`} onClick={() => toggleApplyJob(j.id)}>{appliedJobs.includes(j.id) ? '✓ Applied' : 'Apply'}</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <Link to="/jobs" className="view-all-link">Browse All Opportunities →</Link>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {viewingMaterial && <PDFViewer material={viewingMaterial} onClose={() => setViewingMaterial(null)} />}
        </div>
    )
}

function MaterialItem({ m, favorites, notes, toggleFavorite, editingNote, setEditingNote, noteText, setNoteText, saveNote, getFileIcon, getTagColor, setViewingMaterial }) {
    return (
        <div className="material-item">
            <div className="material-main" onClick={() => m.download_url && setViewingMaterial(m)}>
                <span className="material-icon">{getFileIcon(m.file_type)}</span>
                <div className="material-info">
                    <div className="material-title">{m.title}</div>
                    <div className="material-meta">{m.course_name} • {m.teacher_name}</div>
                </div>
            </div>
            <div className="material-extras">
                <span className="material-tag" style={{ background: getTagColor(m.tag) + '20', color: getTagColor(m.tag) }}>{m.tag}</span>
                <span className="material-views"><Eye size={12} /> {m.views}</span>
            </div>
            <div className="material-actions">
                <button className={`fav-btn ${favorites.includes(m.id) ? 'active' : ''}`} onClick={(e) => { e.stopPropagation(); toggleFavorite(m.id) }}><Star size={14} /></button>
                <button className="note-btn" onClick={(e) => { e.stopPropagation(); setEditingNote(editingNote === m.id ? null : m.id); setNoteText(notes[m.id] || '') }}><StickyNote size={14} /></button>
                {m.download_url && <Download size={14} className="download-icon" />}
            </div>
            {editingNote === m.id && (
                <div className="note-editor" onClick={e => e.stopPropagation()}>
                    <textarea value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="Add your notes..." />
                    <button onClick={() => saveNote(m.id)}>Save</button>
                </div>
            )}
            {notes[m.id] && editingNote !== m.id && <div className="material-note">{notes[m.id]}</div>}
        </div>
    )
}

export default StudentDashboard
