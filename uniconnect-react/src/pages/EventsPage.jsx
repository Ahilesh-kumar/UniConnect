import { useState, useEffect } from 'react'
import { Calendar, MapPin, Users, Clock, Search, Share2, Check, Plus, X, Grid, CalendarDays, Download, Bell, ExternalLink, ChevronLeft, ChevronRight } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import './EventsPage.css'

const API_URL = 'http://localhost:5000/api'

function EventsPage() {
    const { toggleRsvp } = useApp()
    const { user } = useAuth()
    const [events, setEvents] = useState([])
    const [filter, setFilter] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')
    const [toast, setToast] = useState(null)
    const [copiedId, setCopiedId] = useState(null)
    const [_loading, setLoading] = useState(true)
    const [viewMode, setViewMode] = useState('grid') // 'grid' or 'calendar'
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [selectedEvent, setSelectedEvent] = useState(null)
    const [currentMonth, setCurrentMonth] = useState(new Date())
    const [reminders, setReminders] = useState(() => JSON.parse(localStorage.getItem('eventReminders') || '[]'))
    const [newEvent, setNewEvent] = useState({
        title: '', description: '', date: '', time: '', location: '', type: 'workshop', capacity: 50
    })

    const userRole = user?.role?.toLowerCase() || 'student'
    const canCreateEvents = ['admin', 'teacher'].includes(userRole)

    useEffect(() => {
        fetchEvents()
    }, [])

    const fetchEvents = async () => {
        const rsvpedEventIds = JSON.parse(localStorage.getItem('rsvpedEvents') || '[]')
        const storedEvents = JSON.parse(localStorage.getItem('customEvents') || '[]')

        const demoEvents = [
            { id: 1, title: 'Tech Career Fair 2024', description: 'Meet recruiters from top tech companies including Google, Meta, Amazon, and more!', date: '2024-02-15', time: '10:00 AM - 4:00 PM', location: 'Main Campus Hall A', type: 'career', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400', attendees: 150, capacity: 200 },
            { id: 2, title: 'AI & Machine Learning Workshop', description: 'Hands-on workshop covering neural networks, deep learning, and practical ML applications.', date: '2024-02-20', time: '2:00 PM - 5:00 PM', location: 'Tech Building Room 301', type: 'workshop', image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400', attendees: 45, capacity: 50 },
            { id: 3, title: 'Alumni Networking Night', description: 'Connect with successful alumni from various industries. Great opportunity for mentorship!', date: '2024-02-25', time: '6:00 PM - 9:00 PM', location: 'Innovation Center', type: 'networking', image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400', attendees: 80, capacity: 120 },
            { id: 4, title: 'Startup Pitch Competition', description: 'Watch student startups pitch their ideas to investors. $10,000 prize pool!', date: '2024-03-01', time: '1:00 PM - 6:00 PM', location: 'Auditorium', type: 'career', image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400', attendees: 200, capacity: 300 },
            { id: 5, title: 'Resume Building Workshop', description: 'Learn how to craft a standout resume that gets interviews. Includes 1-on-1 reviews.', date: '2024-03-05', time: '3:00 PM - 5:00 PM', location: 'Career Center', type: 'workshop', image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400', attendees: 25, capacity: 40 },
            { id: 6, title: 'Women in Tech Panel', description: 'Inspiring leaders share their journeys and advice for women pursuing tech careers.', date: '2024-03-10', time: '4:00 PM - 6:00 PM', location: 'Conference Hall B', type: 'networking', image: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=400', attendees: 90, capacity: 150 },
            { id: 7, title: 'Hackathon 2024', description: '48-hour coding challenge. Build innovative solutions and win amazing prizes!', date: '2024-03-15', time: 'All Weekend', location: 'Innovation Hub', type: 'workshop', image: 'https://images.unsplash.com/photo-1504384764586-bb4cdc1707b0?w=400', attendees: 150, capacity: 200 },
            { id: 8, title: 'Interview Skills Bootcamp', description: 'Master behavioral and technical interviews with mock practice sessions.', date: '2024-03-20', time: '10:00 AM - 4:00 PM', location: 'Learning Center', type: 'workshop', image: 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?w=400', attendees: 30, capacity: 50 }
        ]

        const allEvents = [...demoEvents, ...storedEvents].map(event => ({
            ...event,
            isRsvped: rsvpedEventIds.includes(event.id)
        }))

        setEvents(allEvents)
        setLoading(false)
    }

    const filteredEvents = events.filter(event => {
        const matchesSearch = event.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            event.description?.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesFilter = filter === 'all' ||
            (filter === 'rsvped' && event.isRsvped) ||
            (filter === 'upcoming' && new Date(event.date) > new Date()) ||
            event.type?.toLowerCase() === filter
        return matchesSearch && matchesFilter
    })

    const showToast = (message, type = 'info') => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3000)
    }

    const formatDate = (dateStr) => {
        const date = new Date(dateStr)
        return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    }

    const getEventStatus = (event) => {
        const now = new Date()
        const eventDate = new Date(event.date)
        if (eventDate < now) return { label: 'Past', class: 'past' }
        if (event.attendees >= event.capacity) return { label: 'Full', class: 'full' }
        if (event.isRsvped) return { label: 'RSVP\'d', class: 'rsvped' }
        return { label: 'Open', class: 'open' }
    }

    const handleShare = async (event) => {
        const shareUrl = `${window.location.origin}/events?id=${event.id}`
        const shareText = `Check out this event: ${event.title} on ${formatDate(event.date)}`

        if (navigator.share) {
            try {
                await navigator.share({ title: event.title, text: shareText, url: shareUrl })
                showToast('Shared successfully!', 'success')
            } catch (err) {
                if (err.name !== 'AbortError') copyToClipboard(event, shareUrl)
            }
        } else {
            copyToClipboard(event, shareUrl)
        }
    }

    const copyToClipboard = async (event, url) => {
        try {
            await navigator.clipboard.writeText(url)
            setCopiedId(event.id)
            showToast('Link copied to clipboard!', 'success')
            setTimeout(() => setCopiedId(null), 2000)
        } catch {
            showToast('Failed to copy link', 'error')
        }
    }

    const handleRsvp = async (eventId) => {
        const event = events.find(e => e.id === eventId)
        const isCurrentlyRsvped = event?.isRsvped

        const updatedEvents = events.map(e =>
            e.id === eventId ? { ...e, isRsvped: !e.isRsvped, attendees: e.isRsvped ? e.attendees - 1 : e.attendees + 1 } : e
        )
        setEvents(updatedEvents)

        const rsvpedEventIds = updatedEvents.filter(e => e.isRsvped).map(e => e.id)
        localStorage.setItem('rsvpedEvents', JSON.stringify(rsvpedEventIds))
        toggleRsvp(eventId)

        showToast(isCurrentlyRsvped ? 'RSVP cancelled' : 'Successfully RSVP\'d! 🎉', isCurrentlyRsvped ? 'info' : 'success')
    }

    const handleAddToCalendar = (event) => {
        const startDate = new Date(event.date).toISOString().replace(/-|:|\.\d+/g, '')
        const endDate = new Date(new Date(event.date).getTime() + 2 * 60 * 60 * 1000).toISOString().replace(/-|:|\.\d+/g, '')
        const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${startDate}/${endDate}&details=${encodeURIComponent(event.description)}&location=${encodeURIComponent(event.location)}`
        window.open(googleUrl, '_blank')
        showToast('Opening Google Calendar...', 'info')
    }

    const toggleReminder = (eventId) => {
        const newReminders = reminders.includes(eventId)
            ? reminders.filter(id => id !== eventId)
            : [...reminders, eventId]
        setReminders(newReminders)
        localStorage.setItem('eventReminders', JSON.stringify(newReminders))
        showToast(reminders.includes(eventId) ? 'Reminder removed' : 'Reminder set! 🔔', 'success')
    }

    const handleCreateEvent = () => {
        if (!newEvent.title || !newEvent.date) {
            showToast('Please fill in required fields', 'error')
            return
        }
        const eventToAdd = {
            ...newEvent,
            id: Date.now(),
            attendees: 0,
            image: `https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400`,
            isRsvped: false
        }
        const stored = JSON.parse(localStorage.getItem('customEvents') || '[]')
        localStorage.setItem('customEvents', JSON.stringify([...stored, eventToAdd]))
        setEvents(prev => [...prev, eventToAdd])
        setShowCreateModal(false)
        setNewEvent({ title: '', description: '', date: '', time: '', location: '', type: 'workshop', capacity: 50 })
        showToast('Event created successfully! 🎉', 'success')
    }

    // Calendar helpers
    const getDaysInMonth = (date) => {
        const year = date.getFullYear()
        const month = date.getMonth()
        const firstDay = new Date(year, month, 1).getDay()
        const daysInMonth = new Date(year, month + 1, 0).getDate()
        return { firstDay, daysInMonth, year, month }
    }

    const getEventsForDate = (day, month, year) => {
        return events.filter(e => {
            const eventDate = new Date(e.date)
            return eventDate.getDate() === day && eventDate.getMonth() === month && eventDate.getFullYear() === year
        })
    }

    const renderCalendar = () => {
        const { firstDay, daysInMonth, year, month } = getDaysInMonth(currentMonth)
        const days = []
        const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>)
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const dayEvents = getEventsForDate(day, month, year)
            const isToday = new Date().toDateString() === new Date(year, month, day).toDateString()

            days.push(
                <div key={day} className={`calendar-day ${isToday ? 'today' : ''} ${dayEvents.length > 0 ? 'has-events' : ''}`}>
                    <span className="day-number">{day}</span>
                    {dayEvents.slice(0, 2).map(e => (
                        <div key={e.id} className={`calendar-event ${e.type}`} onClick={() => setSelectedEvent(e)}>
                            {e.title.substring(0, 15)}...
                        </div>
                    ))}
                    {dayEvents.length > 2 && <span className="more-events">+{dayEvents.length - 2} more</span>}
                </div>
            )
        }

        return (
            <div className="calendar-view">
                <div className="calendar-header">
                    <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}>
                        <ChevronLeft size={20} />
                    </button>
                    <h3>{currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
                    <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}>
                        <ChevronRight size={20} />
                    </button>
                </div>
                <div className="calendar-weekdays">
                    {weekDays.map(d => <div key={d} className="weekday">{d}</div>)}
                </div>
                <div className="calendar-grid">{days}</div>
            </div>
        )
    }

    return (
        <div className="events-page">
            {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}

            <div className="page-header">
                <div className="header-content">
                    <h1>🎉 Events</h1>
                    <p>Discover and join upcoming events, workshops, and networking opportunities</p>
                </div>
                <div className="header-actions">
                    <div className="view-toggle">
                        <button className={viewMode === 'grid' ? 'active' : ''} onClick={() => setViewMode('grid')} title="Grid View">
                            <Grid size={18} />
                        </button>
                        <button className={viewMode === 'calendar' ? 'active' : ''} onClick={() => setViewMode('calendar')} title="Calendar View">
                            <CalendarDays size={18} />
                        </button>
                    </div>
                    {canCreateEvents && (
                        <button className="create-event-btn" onClick={() => setShowCreateModal(true)}>
                            <Plus size={18} /> Create Event
                        </button>
                    )}
                </div>
            </div>

            <div className="events-toolbar">
                <div className="search-box">
                    <Search size={18} />
                    <input type="text" placeholder="Search events..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>

                <div className="filter-tabs">
                    {['all', 'upcoming', 'rsvped', 'career', 'workshop', 'networking'].map(f => (
                        <button key={f} className={`filter-tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {viewMode === 'calendar' ? renderCalendar() : (
                <div className="events-grid">
                    {filteredEvents.map(event => {
                        const status = getEventStatus(event)
                        return (
                            <div key={event.id} className="event-card">
                                <div className="event-image">
                                    <img src={event.image} alt={event.title} />
                                    <span className={`event-status ${status.class}`}>{status.label}</span>
                                    <span className="event-type-badge">{event.type}</span>
                                </div>

                                <div className="event-content">
                                    <h3>{event.title}</h3>
                                    <p className="event-description">{event.description}</p>

                                    <div className="event-details">
                                        <div className="detail-item"><Calendar size={16} /><span>{formatDate(event.date)}</span></div>
                                        <div className="detail-item"><Clock size={16} /><span>{event.time}</span></div>
                                        <div className="detail-item"><MapPin size={16} /><span>{event.location}</span></div>
                                        <div className="detail-item"><Users size={16} /><span>{event.attendees}/{event.capacity} attending</span></div>
                                    </div>

                                    <div className="event-capacity">
                                        <div className="capacity-bar">
                                            <div className="capacity-fill" style={{ width: `${(event.attendees / event.capacity) * 100}%` }}></div>
                                        </div>
                                        <span className="capacity-text">{event.capacity - event.attendees} spots left</span>
                                    </div>
                                </div>

                                <div className="event-footer">
                                    <button className={`rsvp-btn ${event.isRsvped ? 'rsvped' : ''}`} onClick={() => handleRsvp(event.id)} disabled={status.class === 'full' && !event.isRsvped}>
                                        {event.isRsvped ? '✓ RSVP\'d' : 'RSVP Now'}
                                    </button>
                                    <div className="event-actions">
                                        <button className={`action-btn ${reminders.includes(event.id) ? 'active' : ''}`} onClick={() => toggleReminder(event.id)} title="Set Reminder">
                                            <Bell size={16} />
                                        </button>
                                        <button className="action-btn" onClick={() => handleAddToCalendar(event)} title="Add to Calendar">
                                            <Download size={16} />
                                        </button>
                                        <button className={`action-btn ${copiedId === event.id ? 'active' : ''}`} onClick={() => handleShare(event)} title="Share">
                                            {copiedId === event.id ? <Check size={16} /> : <Share2 size={16} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {filteredEvents.length === 0 && viewMode === 'grid' && (
                <div className="empty-state">
                    <div className="empty-icon">📅</div>
                    <h3>No events found</h3>
                    <p>Try adjusting your filters or search query</p>
                </div>
            )}

            {/* Event Detail Modal */}
            {selectedEvent && (
                <div className="modal-overlay" onClick={() => setSelectedEvent(null)}>
                    <div className="modal event-detail-modal" onClick={e => e.stopPropagation()}>
                        <button className="close-modal" onClick={() => setSelectedEvent(null)}><X size={20} /></button>
                        <img src={selectedEvent.image} alt={selectedEvent.title} className="modal-image" />
                        <div className="modal-body">
                            <span className={`event-type-badge ${selectedEvent.type}`}>{selectedEvent.type}</span>
                            <h2>{selectedEvent.title}</h2>
                            <p>{selectedEvent.description}</p>
                            <div className="modal-details">
                                <div><Calendar size={16} /> {formatDate(selectedEvent.date)}</div>
                                <div><Clock size={16} /> {selectedEvent.time}</div>
                                <div><MapPin size={16} /> {selectedEvent.location}</div>
                                <div><Users size={16} /> {selectedEvent.attendees}/{selectedEvent.capacity}</div>
                            </div>
                            <div className="modal-actions">
                                <button className={`rsvp-btn ${selectedEvent.isRsvped ? 'rsvped' : ''}`} onClick={() => { handleRsvp(selectedEvent.id); setSelectedEvent(null) }}>
                                    {selectedEvent.isRsvped ? '✓ RSVP\'d' : 'RSVP Now'}
                                </button>
                                <button className="secondary-btn" onClick={() => handleAddToCalendar(selectedEvent)}>
                                    <Download size={16} /> Add to Calendar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Create Event Modal */}
            {showCreateModal && (
                <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
                    <div className="modal create-event-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Create New Event</h3>
                            <button className="close-modal" onClick={() => setShowCreateModal(false)}><X size={20} /></button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Event Title *</label>
                                <input type="text" value={newEvent.title} onChange={e => setNewEvent({ ...newEvent, title: e.target.value })} placeholder="Enter event title" />
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea value={newEvent.description} onChange={e => setNewEvent({ ...newEvent, description: e.target.value })} placeholder="Describe your event" rows={3} />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Date *</label>
                                    <input type="date" value={newEvent.date} onChange={e => setNewEvent({ ...newEvent, date: e.target.value })} />
                                </div>
                                <div className="form-group">
                                    <label>Time</label>
                                    <input type="text" value={newEvent.time} onChange={e => setNewEvent({ ...newEvent, time: e.target.value })} placeholder="e.g., 2:00 PM - 5:00 PM" />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Location</label>
                                    <input type="text" value={newEvent.location} onChange={e => setNewEvent({ ...newEvent, location: e.target.value })} placeholder="Event venue" />
                                </div>
                                <div className="form-group">
                                    <label>Capacity</label>
                                    <input type="number" value={newEvent.capacity} onChange={e => setNewEvent({ ...newEvent, capacity: parseInt(e.target.value) })} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Event Type</label>
                                <select value={newEvent.type} onChange={e => setNewEvent({ ...newEvent, type: e.target.value })}>
                                    <option value="workshop">Workshop</option>
                                    <option value="career">Career</option>
                                    <option value="networking">Networking</option>
                                </select>
                            </div>
                            <button className="submit-btn" onClick={handleCreateEvent}>Create Event</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default EventsPage
