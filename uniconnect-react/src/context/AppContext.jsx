import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { useToast } from '../components/Toast/Toast'
import { sendFirebaseMessage } from '../services/firebase.service'

const AppContext = createContext(null)

const API_BASE = 'http://localhost:5000/api'

const initialData = {
    events: [],
    jobs: [],
    directory: [],
    careerPaths: [],
    goals: [],
    notes: [],
    deadlines: [],
    mentors: [],
    groups: [],
    coffeeChats: []
}

export function AppProvider({ children }) {
    const { user, token } = useAuth()
    const { success, error: showError } = useToast()
    const [data, setData] = useState(initialData)
    const [loading, setLoading] = useState(false)

    // Helper for authorized fetch
    const authFetch = useCallback(async (endpoint, options = {}) => {
        if (!token) return null
        const headers = {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            ...options.headers
        }
        const response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers })

        if (response.status === 429) {
            showError('Too many requests. Please slow down.')
            throw new Error('Rate limit exceeded')
        }

        if (!response.ok) throw new Error(`API Error: ${response.statusText}`)
        return response.json()
    }, [token, showError])

    // Load all data
    const refreshData = useCallback(async () => {
        if (!user || !token) return
        setLoading(true)
        try {
            const [
                eventsRes, jobsRes, directoryRes, careerRes,
                prodGoalsRes, prodNotesRes, prodDeadlinesRes,
                netMentorsRes, netGroupsRes, netChatsRes
            ] = await Promise.allSettled([
                authFetch('/events'),
                authFetch('/jobs'),
                authFetch('/directory'),
                authFetch('/career/paths'),
                authFetch('/productivity/goals'),
                authFetch('/productivity/notes'),
                authFetch('/productivity/deadlines'),
                authFetch('/networking/mentors'),
                authFetch('/networking/groups'),
                authFetch('/networking/coffee-chats')
            ])

            setData(prev => ({
                ...prev,
                events: eventsRes.status === 'fulfilled' ? eventsRes.value.events : [],
                jobs: jobsRes.status === 'fulfilled' ? jobsRes.value.jobs : [],
                directory: directoryRes.status === 'fulfilled' ? directoryRes.value.directory : [],
                careerPaths: careerRes.status === 'fulfilled' ? careerRes.value.paths : [],
                goals: prodGoalsRes.status === 'fulfilled' ? prodGoalsRes.value.goals : [],
                notes: prodNotesRes.status === 'fulfilled' ? prodNotesRes.value.notes : [],
                deadlines: prodDeadlinesRes.status === 'fulfilled' ? prodDeadlinesRes.value.deadlines : [],
                mentors: netMentorsRes.status === 'fulfilled' ? netMentorsRes.value.mentors : [],
                groups: netGroupsRes.status === 'fulfilled' ? netGroupsRes.value.groups : [],
                coffeeChats: netChatsRes.status === 'fulfilled' ? netChatsRes.value.chats : []
            }))
        } catch (error) {
            console.error('Failed to load app data:', error)
        }
        setLoading(false)
    }, [user, token, authFetch])

    useEffect(() => {
        refreshData()
    }, [refreshData])

    // --- Actions ---

    // Productivity: Goals
    const addGoal = useCallback(async (goal) => {
        try {
            const res = await authFetch('/productivity/goals', {
                method: 'POST',
                body: JSON.stringify(goal)
            })
            setData(prev => ({ ...prev, goals: [...prev.goals, res.goal] }))
            success('Goal added successfully! 🎯')
            return true
        } catch (e) {
            console.error(e)
            showError('Failed to add goal')
            return false
        }
    }, [authFetch, success, showError])

    const toggleGoal = useCallback(async (goalId) => {
        try {
            await authFetch(`/productivity/goals/${goalId}/toggle`, { method: 'PUT' })
            setData(prev => ({
                ...prev,
                goals: prev.goals.map(g => g.id === goalId ? { ...g, completed: !g.completed } : g)
            }))
        } catch (e) { console.error(e) }
    }, [authFetch])

    // Productivity: Notes
    const addNote = useCallback(async (note) => {
        try {
            const res = await authFetch('/productivity/notes', {
                method: 'POST',
                body: JSON.stringify(note)
            })
            setData(prev => ({ ...prev, notes: [...prev.notes, res.note] }))
        } catch (e) { console.error(e) }
    }, [authFetch])

    const updateNote = useCallback(async (noteId, content) => {
        try {
            const res = await authFetch(`/productivity/notes/${noteId}`, {
                method: 'PUT',
                body: JSON.stringify(content)
            })
            setData(prev => ({
                ...prev,
                notes: prev.notes.map(n => n.id === noteId ? res.note : n)
            }))
        } catch (e) { console.error(e) }
    }, [authFetch])



    // Messaging (Real-time via Firebase)
    const sendMessage = useCallback(async (conversationId, content) => {
        if (!user?.id) return false
        try {
            const result = await sendFirebaseMessage(conversationId, user.id, content)
            if (result.success) {
                return true
            } else {
                showError('Failed to send message')
                return false
            }
        } catch (e) {
            console.error(e)
            return false
        }
    }, [user, showError])

    const deleteNote = useCallback(async (noteId) => {
        try {
            await authFetch(`/productivity/notes/${noteId}`, { method: 'DELETE' })
            setData(prev => ({ ...prev, notes: prev.notes.filter(n => n.id !== noteId) }))
        } catch (e) { console.error(e) }
    }, [authFetch])

    // Productivity: Deadlines
    const addDeadline = useCallback(async (deadline) => {
        try {
            const res = await authFetch('/productivity/deadlines', {
                method: 'POST',
                body: JSON.stringify(deadline)
            })
            setData(prev => ({ ...prev, deadlines: [...prev.deadlines, res.deadline] }))
        } catch (e) { console.error(e) }
    }, [authFetch])

    // Networking
    const requestMentorship = useCallback(async (mentorId, message) => {
        try {
            await authFetch('/networking/mentors/request', {
                method: 'POST',
                body: JSON.stringify({ mentorId, message })
            })
        } catch (e) { console.error(e) }
    }, [authFetch])

    const joinGroup = useCallback(async (groupId) => {
        try {
            await authFetch('/networking/groups/join', {
                method: 'POST',
                body: JSON.stringify({ groupId })
            })
        } catch (e) { console.error(e) }
    }, [authFetch])

    const joinChat = useCallback(async (_chatId) => {
        // Logic for joining chat
    }, [])

    const scheduleChat = useCallback(async (topic, description) => {
        try {
            const res = await authFetch('/networking/coffee-chats/schedule', {
                method: 'POST',
                body: JSON.stringify({ topic, description })
            })
            setData(prev => ({ ...prev, coffeeChats: [...prev.coffeeChats, res.chat] }))
        } catch (e) { console.error(e) }
    }, [authFetch])

    // Directory
    const toggleConnection = useCallback(async (userId) => {
        try {
            await authFetch(`/directory/connect/${userId}`, { method: 'POST' })
            setData(prev => ({
                ...prev,
                directory: prev.directory.map(u => u.id === userId ? { ...u, isConnected: true } : u)
            }))
        } catch (e) { console.error(e) }
    }, [authFetch])

    // Career
    const updateMilestone = useCallback(async (pathId, milestoneId, completed) => {
        try {
            await authFetch(`/career/paths/${pathId}/milestone/${milestoneId}`, {
                method: 'PUT',
                body: JSON.stringify({ completed })
            })
            setData(prev => ({
                ...prev,
                careerPaths: prev.careerPaths.map(path => {
                    if (path.id !== pathId) return path
                    const milestones = path.milestones.map(m => m.id === milestoneId ? { ...m, completed } : m)
                    return { ...path, milestones }
                })
            }))
        } catch (e) { console.error(e) }
    }, [authFetch])

    // Jobs
    const toggleSaveJob = useCallback(async (jobId) => {
        // Implement API call
        setData(prev => ({
            ...prev,
            jobs: prev.jobs.map(j => j.id === jobId ? { ...j, saved: !j.saved } : j)
        }))
    }, [])

    const applyToJob = useCallback(async (jobId) => {
        // Implement API call
        setData(prev => ({
            ...prev,
            jobs: prev.jobs.map(j => j.id === jobId ? { ...j, applied: true } : j)
        }))
    }, [])

    // Events
    const toggleRsvp = useCallback(async (eventId) => {
        // Implement API call
        setData(prev => ({
            ...prev,
            events: prev.events.map(e => e.id === eventId ? { ...e, rsvped: !e.rsvped } : e)
        }))
    }, [])

    const value = {
        data,
        loading,
        refreshData,
        // Messaging
        sendMessage,
        // Productivity
        addGoal, toggleGoal, addNote, updateNote, deleteNote, addDeadline,
        // Networking
        requestMentorship, joinGroup, joinChat, scheduleChat,
        // Directory
        toggleConnection,
        // Career
        updateMilestone,
        // Jobs
        toggleSaveJob, applyToJob,
        // Events
        toggleRsvp
    }

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}

export function useApp() {
    const context = useContext(AppContext)
    if (!context) {
        throw new Error('useApp must be used within an AppProvider')
    }
    return context
}
