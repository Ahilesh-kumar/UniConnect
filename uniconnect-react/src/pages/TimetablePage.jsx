import { useState, useEffect, useRef } from 'react'
import { Calendar, Plus, ChevronLeft, ChevronRight, Clock, Users, Trash2, Edit2, Save, X, Download } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { timetableAPI } from '../services/api'
import './TimetablePage.css'

// Time slots for the timetable grid
const TIME_SLOTS = [
    '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
]

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// Demo classes for dropdown
const CLASS_OPTIONS = [
    { id: 'CS_3rd_A', label: 'B.Tech CS - 3rd Year - Section A' },
    { id: 'CS_3rd_B', label: 'B.Tech CS - 3rd Year - Section B' },
    { id: 'CS_2nd_A', label: 'B.Tech CS - 2nd Year - Section A' },
    { id: 'IT_3rd_A', label: 'B.Tech IT - 3rd Year - Section A' },
    { id: 'EC_2nd_B', label: 'B.Tech EC - 2nd Year - Section B' },
]

function TimetablePage() {
    const { user } = useAuth()
    const userRole = user?.role?.toLowerCase() || 'student'
    const canEdit = userRole === 'teacher' || userRole === 'admin'

    // Get user's class from their profile
    const getUserClassId = () => {
        if (user?.course && user?.year && user?.section) {
            const courseCode = user.course === 'Computer Science' ? 'CS' :
                user.course === 'Information Technology' ? 'IT' :
                    user.course === 'Electronics' ? 'EC' : 'ME'
            const yearNum = user.year?.replace(/[^0-9]/g, '') || '1'
            return `${courseCode}_${yearNum}${user.year?.includes('st') ? 'st' : user.year?.includes('nd') ? 'nd' : user.year?.includes('rd') ? 'rd' : 'th'}_${user.section}`
        }
        return 'CS_3rd_A' // Default
    }

    const [selectedClass, setSelectedClass] = useState(canEdit ? CLASS_OPTIONS[0].id : getUserClassId())
    const [currentSlots, setCurrentSlots] = useState([])
    const [showAddSlot, setShowAddSlot] = useState(false)
    const [editingSlot, setEditingSlot] = useState(null)
    const [loading, setLoading] = useState(false)
    const [newSlot, setNewSlot] = useState({
        day: 'Monday',
        time: '09:00 AM',
        subject: '',
        teacher: '',
        room: ''
    })

    // Fetch slots when selected class changes
    useEffect(() => {
        const fetchTimetable = async () => {
            setLoading(true)
            try {
                const data = await timetableAPI.getTimetable(selectedClass)
                setCurrentSlots(data.slots)
            } catch (error) {
                console.error('Failed to fetch timetable:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchTimetable()
    }, [selectedClass])

    // Get slot for specific day and time
    const getSlot = (day, time) => {
        return currentSlots.find(slot => slot.day === day && slot.time === time)
    }

    // Add new slot
    const handleAddSlot = async () => {
        if (!newSlot.subject || !newSlot.teacher || !newSlot.room) return

        const colors = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4']
        const randomColor = colors[Math.floor(Math.random() * colors.length)]

        try {
            const slotData = {
                ...newSlot,
                class_id: selectedClass,
                color: randomColor
            }

            const res = await timetableAPI.addSlot(slotData)
            setCurrentSlots([...currentSlots, res.slot])
            setShowAddSlot(false)
            setNewSlot({ day: 'Monday', time: '09:00 AM', subject: '', teacher: '', room: '' })
        } catch (error) {
            console.error('Failed to add slot:', error)
        }
    }

    // Update slot
    const handleUpdateSlot = async () => {
        if (!editingSlot) return

        try {
            const res = await timetableAPI.updateSlot(editingSlot.id, editingSlot)
            setCurrentSlots(currentSlots.map(slot =>
                slot.id === editingSlot.id ? res.slot : slot
            ))
            setEditingSlot(null)
        } catch (error) {
            console.error('Failed to update slot:', error)
        }
    }

    // Delete slot
    const handleDeleteSlot = async (slotId) => {
        if (!window.confirm('Are you sure you want to delete this slot?')) return

        try {
            await timetableAPI.deleteSlot(slotId)
            setCurrentSlots(currentSlots.filter(slot => slot.id !== slotId))
        } catch (error) {
            console.error('Failed to delete slot:', error)
        }
    }

    // Export timetable to ICS calendar format
    const exportToICS = () => {
        if (currentSlots.length === 0) {
            alert('No slots to export!')
            return
        }

        const dayMap = { 'Monday': 'MO', 'Tuesday': 'TU', 'Wednesday': 'WE', 'Thursday': 'TH', 'Friday': 'FR', 'Saturday': 'SA' }
        const dayNumMap = { 'Monday': 1, 'Tuesday': 2, 'Wednesday': 3, 'Thursday': 4, 'Friday': 5, 'Saturday': 6 }

        // Convert time to 24-hour format
        const convertTo24Hour = (time12) => {
            const [time, modifier] = time12.split(' ')
            let [hours, minutes] = time.split(':')
            hours = parseInt(hours)
            if (modifier === 'PM' && hours !== 12) hours += 12
            if (modifier === 'AM' && hours === 12) hours = 0
            return `${hours.toString().padStart(2, '0')}${minutes}00`
        }

        // Get next occurrence of a day
        const getNextDayDate = (dayNum) => {
            const now = new Date()
            const currentDay = now.getDay() === 0 ? 7 : now.getDay()
            let daysUntil = dayNum - currentDay
            if (daysUntil <= 0) daysUntil += 7
            const nextDate = new Date(now)
            nextDate.setDate(now.getDate() + daysUntil)
            return nextDate
        }

        const formatDate = (date) => {
            return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
        }

        let icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//UniConnect//Timetable//EN',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH'
        ]

        currentSlots.forEach(slot => {
            const dayNum = dayNumMap[slot.day]
            const startDate = getNextDayDate(dayNum)
            const startTime = convertTo24Hour(slot.time)

            // Set end time to 1 hour after start
            const [startHour] = slot.time.split(':')
            let endHour = parseInt(startHour) + 1
            const isPM = slot.time.includes('PM')
            const isAM = slot.time.includes('AM')
            let endModifier = isPM ? 'PM' : 'AM'
            if (endHour === 12 && isAM) endModifier = 'PM'
            if (endHour > 12) endHour -= 12
            const endTime = convertTo24Hour(`${endHour.toString().padStart(2, '0')}:00 ${endModifier}`)

            const dateStr = startDate.toISOString().split('T')[0].replace(/-/g, '')

            icsContent.push(
                'BEGIN:VEVENT',
                `UID:${slot.id}-${Date.now()}@uniconnect`,
                `DTSTART:${dateStr}T${startTime}`,
                `DTEND:${dateStr}T${endTime}`,
                `RRULE:FREQ=WEEKLY;BYDAY=${dayMap[slot.day]};COUNT=16`,
                `SUMMARY:${slot.subject}`,
                `DESCRIPTION:Teacher: ${slot.teacher}\\nRoom: ${slot.room}`,
                `LOCATION:Room ${slot.room}`,
                'END:VEVENT'
            )
        })

        icsContent.push('END:VCALENDAR')

        const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `timetable-${selectedClass}.ics`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }

    return (
        <div className="timetable-page">
            <div className="timetable-header">
                <div className="header-content">
                    <Calendar size={28} className="header-icon" />
                    <div>
                        <h1>Timetable</h1>
                        <p>{canEdit ? 'Manage class schedules' : 'View your class schedule'}</p>
                    </div>
                </div>

                {/* Class Selector (for teachers/admins) */}
                {canEdit && (
                    <div className="class-selector">
                        <label>Select Class:</label>
                        <select
                            value={selectedClass}
                            onChange={(e) => setSelectedClass(e.target.value)}
                        >
                            {CLASS_OPTIONS.map(opt => (
                                <option key={opt.id} value={opt.id}>{opt.label}</option>
                            ))}
                        </select>
                        <button className="btn btn-primary" onClick={() => setShowAddSlot(true)}>
                            <Plus size={16} />
                            Add Slot
                        </button>
                        <button className="btn btn-secondary export-btn" onClick={exportToICS} title="Export to Calendar">
                            <Download size={16} />
                            Export
                        </button>
                    </div>
                )}

                {/* Student class info */}
                {!canEdit && (
                    <div className="student-class-info">
                        <span className="class-badge">
                            📚 {user?.degree || 'B.Tech'} {user?.course || 'CS'} - {user?.year || '3rd Year'} - Section {user?.section || 'A'}
                        </span>
                        <button className="btn btn-secondary export-btn" onClick={exportToICS} title="Export to Calendar">
                            <Download size={16} />
                            Export to Calendar
                        </button>
                    </div>
                )}
            </div>

            {/* Weekly Timetable Grid */}
            <div className="timetable-content">
                <div className="timetable-grid">
                    {/* Header Row */}
                    <div className="grid-header">
                        <div className="time-label">Time</div>
                        {DAYS.map(day => (
                            <div key={day} className="day-header">{day}</div>
                        ))}
                    </div>

                    {/* Time Slots */}
                    {TIME_SLOTS.map(time => (
                        <div key={time} className="grid-row">
                            <div className="time-cell">{time}</div>
                            {DAYS.map(day => {
                                const slot = getSlot(day, time)
                                return (
                                    <div key={`${day}-${time}`} className="slot-cell">
                                        {slot ? (
                                            <div
                                                className="slot-content"
                                                style={{
                                                    background: `${slot.color}20`,
                                                    borderLeft: `3px solid ${slot.color}`
                                                }}
                                            >
                                                <span className="slot-subject">{slot.subject}</span>
                                                <span className="slot-details">
                                                    <Users size={12} /> {slot.teacher}
                                                </span>
                                                <span className="slot-room">📍 {slot.room}</span>

                                                {canEdit && (
                                                    <div className="slot-actions">
                                                        <button
                                                            className="action-btn edit"
                                                            onClick={() => setEditingSlot(slot)}
                                                        >
                                                            <Edit2 size={12} />
                                                        </button>
                                                        <button
                                                            className="action-btn delete"
                                                            onClick={() => handleDeleteSlot(slot.id)}
                                                        >
                                                            <Trash2 size={12} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            canEdit && (
                                                <button
                                                    className="add-slot-btn"
                                                    onClick={() => {
                                                        setNewSlot(prev => ({ ...prev, day, time }))
                                                        setShowAddSlot(true)
                                                    }}
                                                >
                                                    <Plus size={14} />
                                                </button>
                                            )
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    ))}
                </div>

                {/* Legend */}
                <div className="timetable-legend">
                    <h4>Today's Classes</h4>
                    <div className="legend-items">
                        {currentSlots.slice(0, 4).map(slot => (
                            <div key={slot.id} className="legend-item" style={{ borderColor: slot.color }}>
                                <span className="dot" style={{ background: slot.color }}></span>
                                <span>{slot.subject}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Add Slot Modal */}
            {showAddSlot && (
                <div className="modal-overlay">
                    <div className="modal slot-modal">
                        <div className="modal-header">
                            <h3>Add Timetable Slot</h3>
                            <button onClick={() => setShowAddSlot(false)}><X size={20} /></button>
                        </div>
                        <div className="modal-body">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Day</label>
                                    <select value={newSlot.day} onChange={e => setNewSlot({ ...newSlot, day: e.target.value })}>
                                        {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Time</label>
                                    <select value={newSlot.time} onChange={e => setNewSlot({ ...newSlot, time: e.target.value })}>
                                        {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Subject</label>
                                <input
                                    type="text"
                                    value={newSlot.subject}
                                    onChange={e => setNewSlot({ ...newSlot, subject: e.target.value })}
                                    placeholder="e.g., Data Structures"
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Teacher</label>
                                    <input
                                        type="text"
                                        value={newSlot.teacher}
                                        onChange={e => setNewSlot({ ...newSlot, teacher: e.target.value })}
                                        placeholder="e.g., Dr. Smith"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Room</label>
                                    <input
                                        type="text"
                                        value={newSlot.room}
                                        onChange={e => setNewSlot({ ...newSlot, room: e.target.value })}
                                        placeholder="e.g., 101"
                                    />
                                </div>
                            </div>
                            <button
                                className="btn btn-primary"
                                onClick={handleAddSlot}
                                disabled={!newSlot.subject || !newSlot.teacher || !newSlot.room}
                            >
                                <Save size={16} /> Add Slot
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Slot Modal */}
            {editingSlot && (
                <div className="modal-overlay">
                    <div className="modal slot-modal">
                        <div className="modal-header">
                            <h3>Edit Timetable Slot</h3>
                            <button onClick={() => setEditingSlot(null)}><X size={20} /></button>
                        </div>
                        <div className="modal-body">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Day</label>
                                    <select
                                        value={editingSlot.day}
                                        onChange={e => setEditingSlot({ ...editingSlot, day: e.target.value })}
                                    >
                                        {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Time</label>
                                    <select
                                        value={editingSlot.time}
                                        onChange={e => setEditingSlot({ ...editingSlot, time: e.target.value })}
                                    >
                                        {TIME_SLOTS.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Subject</label>
                                <input
                                    type="text"
                                    value={editingSlot.subject}
                                    onChange={e => setEditingSlot({ ...editingSlot, subject: e.target.value })}
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Teacher</label>
                                    <input
                                        type="text"
                                        value={editingSlot.teacher}
                                        onChange={e => setEditingSlot({ ...editingSlot, teacher: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Room</label>
                                    <input
                                        type="text"
                                        value={editingSlot.room}
                                        onChange={e => setEditingSlot({ ...editingSlot, room: e.target.value })}
                                    />
                                </div>
                            </div>
                            <button className="btn btn-primary" onClick={handleUpdateSlot}>
                                <Save size={16} /> Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default TimetablePage
