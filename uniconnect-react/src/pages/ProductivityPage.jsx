import { useState, useEffect, useRef } from 'react'
import { Target, StickyNote, Clock, Plus, Check, X, Edit2, Trash2, Calendar, Play, Pause, RotateCcw, Coffee, Zap } from 'lucide-react'
import { useApp } from '../context/AppContext'
import './ProductivityPage.css'

function ProductivityPage() {
    const { data, addGoal, toggleGoal, addNote, updateNote, deleteNote, addDeadline } = useApp()
    const [activeTab, setActiveTab] = useState('goals')
    const [showAddModal, setShowAddModal] = useState(false)
    const [newItem, setNewItem] = useState({ title: '', description: '', date: '' })
    const [editingNote, setEditingNote] = useState(null)

    // Pomodoro Timer State
    const [pomodoroTime, setPomodoroTime] = useState(25 * 60) // 25 minutes in seconds
    const [isRunning, setIsRunning] = useState(false)
    const [isBreak, setIsBreak] = useState(false)
    const [pomodoroSessions, setPomodoroSessions] = useState(0)
    const timerRef = useRef(null)
    const audioRef = useRef(null)

    const WORK_TIME = 25 * 60 // 25 minutes
    const BREAK_TIME = 5 * 60 // 5 minutes
    const LONG_BREAK_TIME = 15 * 60 // 15 minutes after 4 sessions

    // Pomodoro Timer Effect
    useEffect(() => {
        if (isRunning && pomodoroTime > 0) {
            timerRef.current = setTimeout(() => {
                setPomodoroTime(prev => prev - 1)
            }, 1000)
        } else if (pomodoroTime === 0) {
            // Timer completed
            if (!isBreak) {
                // Work session completed
                const newSessions = pomodoroSessions + 1
                setPomodoroSessions(newSessions)
                setIsBreak(true)
                // Long break every 4 sessions
                setPomodoroTime(newSessions % 4 === 0 ? LONG_BREAK_TIME : BREAK_TIME)
            } else {
                // Break completed
                setIsBreak(false)
                setPomodoroTime(WORK_TIME)
            }
            setIsRunning(false)
            // Play notification sound (browser beep)
            try {
                const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2teleVggN4TA8uiOXCUzZKTK/cyCTCAmW5fH')
                audio.volume = 0.5
                audio.play().catch(() => { })
            } catch (e) { /* ignore */ }
        }

        return () => clearTimeout(timerRef.current)
    }, [isRunning, pomodoroTime, isBreak, pomodoroSessions])

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }

    const togglePomodoro = () => setIsRunning(!isRunning)

    const resetPomodoro = () => {
        setIsRunning(false)
        setIsBreak(false)
        setPomodoroTime(WORK_TIME)
    }

    const skipToBreak = () => {
        setIsRunning(false)
        setIsBreak(true)
        setPomodoroTime(BREAK_TIME)
    }

    const skipToWork = () => {
        setIsRunning(false)
        setIsBreak(false)
        setPomodoroTime(WORK_TIME)
    }

    const handleAddGoal = () => {
        if (!newItem.title.trim()) return
        addGoal({ title: newItem.title, description: newItem.description })
        setNewItem({ title: '', description: '', date: '' })
        setShowAddModal(false)
    }

    const handleAddNote = () => {
        if (!newItem.title.trim()) return
        if (editingNote) {
            updateNote(editingNote.id, { title: newItem.title, content: newItem.description })
            setEditingNote(null)
        } else {
            addNote({ title: newItem.title, content: newItem.description })
        }
        setNewItem({ title: '', description: '', date: '' })
        setShowAddModal(false)
    }

    const handleEditNote = (note) => {
        setEditingNote(note)
        setNewItem({ title: note.title, description: note.content || '', date: '' })
        setActiveTab('notes')
        setShowAddModal(true)
    }

    const handleAddDeadline = () => {
        if (!newItem.title.trim() || !newItem.date) return
        addDeadline({ title: newItem.title, date: newItem.date, description: newItem.description })
        setNewItem({ title: '', description: '', date: '' })
        setShowAddModal(false)
    }

    const getDaysUntil = (dateStr) => {
        const diff = Math.ceil((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24))
        if (diff < 0) return 'Overdue'
        if (diff === 0) return 'Today'
        if (diff === 1) return 'Tomorrow'
        return `${diff} days`
    }

    return (
        <div className="productivity-page">
            <div className="page-header">
                <h1>Productivity Hub</h1>
                <p>Stay organized and achieve your goals</p>
            </div>

            {/* Stats */}
            <div className="prod-stats">
                <div className="prod-stat">
                    <div className="stat-icon goals-icon"><Target size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-value">{data.goals.filter(g => g.completed).length}/{data.goals.length}</span>
                        <span className="stat-label">Goals Complete</span>
                    </div>
                </div>
                <div className="prod-stat">
                    <div className="stat-icon notes-icon"><StickyNote size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-value">{data.notes.length}</span>
                        <span className="stat-label">Notes</span>
                    </div>
                </div>
                <div className="prod-stat">
                    <div className="stat-icon deadline-icon"><Clock size={24} /></div>
                    <div className="stat-info">
                        <span className="stat-value">{data.deadlines.length}</span>
                        <span className="stat-label">Deadlines</span>
                    </div>
                </div>
            </div>

            {/* Pomodoro Timer */}
            <div className={`pomodoro-section ${isBreak ? 'break-mode' : 'work-mode'}`}>
                <div className="pomodoro-header">
                    <h3>{isBreak ? <><Coffee size={20} /> Break Time</> : <><Clock size={20} /> Focus Session</>}</h3>
                    <span className="pomodoro-sessions">{pomodoroSessions} sessions</span>
                </div>
                <div className="pomodoro-timer">
                    <div className="timer-display">
                        <span className="timer-digits">{formatTime(pomodoroTime)}</span>
                        <span className="timer-label">{isBreak ? 'Take a break!' : 'Stay focused'}</span>
                    </div>
                    <div className="timer-controls">
                        <button className="timer-btn reset" onClick={resetPomodoro} title="Reset">
                            <RotateCcw size={20} />
                        </button>
                        <button className={`timer-btn play ${isRunning ? 'pause' : ''}`} onClick={togglePomodoro}>
                            {isRunning ? <Pause size={28} /> : <Play size={28} />}
                        </button>
                        <button
                            className="timer-btn skip"
                            onClick={isBreak ? skipToWork : skipToBreak}
                            title={isBreak ? 'Skip to Work' : 'Skip to Break'}
                        >
                            {isBreak ? <Target size={20} /> : <Coffee size={20} />}
                        </button>
                    </div>
                </div>
                <div className="pomodoro-progress">
                    <div
                        className="progress-fill"
                        style={{
                            width: `${isBreak
                                ? ((pomodoroSessions % 4 === 0 ? LONG_BREAK_TIME : BREAK_TIME) - pomodoroTime) / (pomodoroSessions % 4 === 0 ? LONG_BREAK_TIME : BREAK_TIME) * 100
                                : (WORK_TIME - pomodoroTime) / WORK_TIME * 100}%`
                        }}
                    />
                </div>
            </div>

            {/* Tabs */}
            <div className="prod-tabs">
                <button
                    className={`prod-tab ${activeTab === 'goals' ? 'active' : ''}`}
                    onClick={() => setActiveTab('goals')}
                >
                    <Target size={18} /> Goals
                </button>
                <button
                    className={`prod-tab ${activeTab === 'notes' ? 'active' : ''}`}
                    onClick={() => setActiveTab('notes')}
                >
                    <StickyNote size={18} /> Notes
                </button>
                <button
                    className={`prod-tab ${activeTab === 'deadlines' ? 'active' : ''}`}
                    onClick={() => setActiveTab('deadlines')}
                >
                    <Clock size={18} /> Deadlines
                </button>
                <button className="add-btn" onClick={() => setShowAddModal(true)}>
                    <Plus size={18} /> Add
                </button>
            </div>

            {/* Content */}
            <div className="prod-content">
                {activeTab === 'goals' && (
                    <div className="goals-section">
                        {data.goals.length === 0 ? (
                            <div className="empty-section">
                                <div className="empty-icon"><Target size={48} /></div>
                                <h3>No goals yet</h3>
                                <p>Set your first goal to start tracking progress</p>
                                <button className="add-first-btn" onClick={() => setShowAddModal(true)}>
                                    <Plus size={18} /> Add Goal
                                </button>
                            </div>
                        ) : (
                            <div className="goals-list">
                                {data.goals.map(goal => (
                                    <div key={goal.id} className={`goal-card ${goal.completed ? 'completed' : ''}`}>
                                        <button
                                            className="goal-checkbox"
                                            onClick={() => toggleGoal(goal.id)}
                                        >
                                            {goal.completed ? <Check size={20} /> : <div className="checkbox-empty" />}
                                        </button>
                                        <div className="goal-content">
                                            <h4>{goal.title}</h4>
                                            {goal.description && <p>{goal.description}</p>}
                                        </div>
                                        {goal.completed && <span className="completed-badge">Done</span>}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'notes' && (
                    <div className="notes-section">
                        {data.notes.length === 0 ? (
                            <div className="empty-section">
                                <div className="empty-icon"><StickyNote size={48} /></div>
                                <h3>No notes yet</h3>
                                <p>Capture your thoughts and ideas</p>
                                <button className="add-first-btn" onClick={() => setShowAddModal(true)}>
                                    <Plus size={18} /> Add Note
                                </button>
                            </div>
                        ) : (
                            <div className="notes-grid">
                                {data.notes.map(note => (
                                    <div key={note.id} className="note-card">
                                        <div className="note-header">
                                            <h4>{note.title}</h4>
                                            <div className="note-actions">
                                                <button onClick={() => handleEditNote(note)}><Edit2 size={16} /></button>
                                                <button onClick={() => deleteNote(note.id)}><Trash2 size={16} /></button>
                                            </div>
                                        </div>
                                        <p>{note.content}</p>
                                        <span className="note-date">
                                            {new Date(note.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'deadlines' && (
                    <div className="deadlines-section">
                        {data.deadlines.length === 0 ? (
                            <div className="empty-section">
                                <div className="empty-icon"><Clock size={48} /></div>
                                <h3>No deadlines yet</h3>
                                <p>Add deadlines to stay on track</p>
                                <button className="add-first-btn" onClick={() => setShowAddModal(true)}>
                                    <Plus size={18} /> Add Deadline
                                </button>
                            </div>
                        ) : (
                            <div className="deadlines-list">
                                {data.deadlines.sort((a, b) => new Date(a.date) - new Date(b.date)).map(deadline => (
                                    <div key={deadline.id} className={`deadline-card ${getDaysUntil(deadline.date) === 'Overdue' ? 'overdue' : ''}`}>
                                        <div className="deadline-date">
                                            <Calendar size={18} />
                                            <span>{new Date(deadline.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                        </div>
                                        <div className="deadline-content">
                                            <h4>{deadline.title}</h4>
                                            {deadline.description && <p>{deadline.description}</p>}
                                        </div>
                                        <span className={`deadline-countdown ${getDaysUntil(deadline.date) === 'Today' ? 'urgent' : ''}`}>
                                            {getDaysUntil(deadline.date)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Add Modal */}
            {showAddModal && (
                <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Add {activeTab === 'goals' ? 'Goal' : activeTab === 'notes' ? 'Note' : 'Deadline'}</h3>
                            <button className="modal-close" onClick={() => setShowAddModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="input-group">
                                <label>Title</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={newItem.title}
                                    onChange={(e) => setNewItem(prev => ({ ...prev, title: e.target.value }))}
                                    placeholder={`Enter ${activeTab.slice(0, -1)} title...`}
                                />
                            </div>
                            <div className="input-group">
                                <label>{activeTab === 'notes' ? 'Content' : 'Description'}</label>
                                <textarea
                                    className="input"
                                    value={newItem.description}
                                    onChange={(e) => setNewItem(prev => ({ ...prev, description: e.target.value }))}
                                    placeholder="Add details..."
                                />
                            </div>
                            {activeTab === 'deadlines' && (
                                <div className="input-group">
                                    <label>Due Date</label>
                                    <input
                                        type="date"
                                        className="input"
                                        value={newItem.date}
                                        onChange={(e) => setNewItem(prev => ({ ...prev, date: e.target.value }))}
                                    />
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Cancel</button>
                            <button
                                className="btn btn-primary"
                                onClick={activeTab === 'goals' ? handleAddGoal : activeTab === 'notes' ? handleAddNote : handleAddDeadline}
                            >
                                Add {activeTab === 'goals' ? 'Goal' : activeTab === 'notes' ? 'Note' : 'Deadline'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ProductivityPage
