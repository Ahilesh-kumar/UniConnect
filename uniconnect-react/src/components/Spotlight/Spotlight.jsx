import { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    Search, X, Home, MessageSquare, Calendar, Briefcase, Users,
    Compass, Bot, Zap, Network, User, Settings, LogOut, Moon, Sun
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import './Spotlight.css'

const staticCommands = [
    { id: 'dashboard', name: 'Go to Dashboard', icon: Home, path: '/dashboard', category: 'Navigation' },
    { id: 'messages', name: 'Messages', icon: MessageSquare, path: '/messages', category: 'Navigation' },
    { id: 'events', name: 'Events', icon: Calendar, path: '/events', category: 'Navigation' },
    { id: 'jobs', name: 'Job Board', icon: Briefcase, path: '/jobs', category: 'Navigation' },
    { id: 'directory', name: 'Alumni Directory', icon: Users, path: '/directory', category: 'Navigation' },
    { id: 'career', name: 'Career Path', icon: Compass, path: '/career-path', category: 'Navigation' },
    { id: 'ai', name: 'AI Tools', icon: Bot, path: '/ai-tools', category: 'Navigation' },
    { id: 'productivity', name: 'Productivity', icon: Zap, path: '/productivity', category: 'Navigation' },
    { id: 'networking', name: 'Networking', icon: Network, path: '/networking', category: 'Navigation' },
    { id: 'profile', name: 'My Profile', icon: User, path: '/profile', category: 'Navigation' },
    { id: 'settings', name: 'Settings', icon: Settings, action: 'settings', category: 'Actions' },
    { id: 'theme', name: 'Toggle Theme', icon: Moon, action: 'theme', category: 'Actions' },
    { id: 'logout', name: 'Log Out', icon: LogOut, action: 'logout', category: 'Actions' },
]

function Spotlight({ isOpen, onClose }) {
    const { data } = useApp()
    const [query, setQuery] = useState('')
    const [selectedIndex, setSelectedIndex] = useState(0)
    const inputRef = useRef(null)
    const navigate = useNavigate()

    const commands = useMemo(() => {
        const dynamic = []
        if (data?.jobs) {
            dynamic.push(...data.jobs.map(j => ({
                id: `job-${j.id}`, name: `Job: ${j.title} at ${j.company}`,
                icon: Briefcase, path: '/jobs', category: 'Jobs'
            })))
        }
        if (data?.events) {
            dynamic.push(...data.events.map(e => ({
                id: `evt-${e.id}`, name: `Event: ${e.title}`,
                icon: Calendar, path: '/events', category: 'Events'
            })))
        }
        if (data?.mentors) {
            dynamic.push(...data.mentors.map(m => ({
                id: `mentor-${m.id}`, name: `Mentor: ${m.name}`,
                icon: User, path: '/networking', category: 'Networking'
            })))
        }
        return [...staticCommands, ...dynamic]
    }, [data])

    const filteredCommands = commands.filter(cmd =>
        cmd.name.toLowerCase().includes(query.toLowerCase()) ||
        cmd.category.toLowerCase().includes(query.toLowerCase())
    )

    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus()
        }
    }, [isOpen])

    useEffect(() => {
        setSelectedIndex(0)
    }, [query])

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isOpen) return

            if (e.key === 'ArrowDown') {
                e.preventDefault()
                setSelectedIndex(i => Math.min(i + 1, filteredCommands.length - 1))
            } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setSelectedIndex(i => Math.max(i - 1, 0))
            } else if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
                executeCommand(filteredCommands[selectedIndex])
            } else if (e.key === 'Escape') {
                onClose()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isOpen, selectedIndex, filteredCommands, onClose])

    const executeCommand = (cmd) => {
        if (cmd.path) {
            navigate(cmd.path)
        } else if (cmd.action === 'theme') {
            document.body.dataset.theme = document.body.dataset.theme === 'light' ? 'dark' : 'light'
        } else if (cmd.action === 'logout') {
            // Handle logout
        }
        setQuery('')
        onClose()
    }

    if (!isOpen) return null

    const groupedCommands = filteredCommands.reduce((acc, cmd) => {
        if (!acc[cmd.category]) acc[cmd.category] = []
        acc[cmd.category].push(cmd)
        return acc
    }, {})

    let flatIndex = -1

    return (
        <div className="spotlight-overlay" onClick={onClose}>
            <div className="spotlight-container" onClick={e => e.stopPropagation()}>
                <div className="spotlight-header">
                    <Search size={20} className="spotlight-search-icon" />
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Search commands, pages, actions..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="spotlight-input"
                    />
                    <kbd className="spotlight-shortcut">ESC</kbd>
                </div>

                <div className="spotlight-content">
                    {Object.entries(groupedCommands).map(([category, cmds]) => (
                        <div key={category} className="spotlight-group">
                            <div className="spotlight-group-title">{category}</div>
                            {cmds.map((cmd) => {
                                flatIndex++
                                const isSelected = flatIndex === selectedIndex
                                const Icon = cmd.icon
                                return (
                                    <button
                                        key={cmd.id}
                                        className={`spotlight-item ${isSelected ? 'selected' : ''}`}
                                        onClick={() => executeCommand(cmd)}
                                        onMouseEnter={() => setSelectedIndex(flatIndex)}
                                    >
                                        <div className="spotlight-item-icon">
                                            <Icon size={18} />
                                        </div>
                                        <span className="spotlight-item-name">{cmd.name}</span>
                                        {isSelected && (
                                            <span className="spotlight-item-hint">
                                                Press <kbd>↵</kbd> to open
                                            </span>
                                        )}
                                    </button>
                                )
                            })}
                        </div>
                    ))}

                    {filteredCommands.length === 0 && (
                        <div className="spotlight-empty">
                            <p>No results found for "{query}"</p>
                        </div>
                    )}
                </div>

                <div className="spotlight-footer">
                    <div className="spotlight-tip">
                        <kbd>↑</kbd><kbd>↓</kbd> Navigate
                        <kbd>↵</kbd> Select
                        <kbd>ESC</kbd> Close
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Spotlight
