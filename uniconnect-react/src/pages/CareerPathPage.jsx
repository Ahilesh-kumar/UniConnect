import { useState } from 'react'
import { CheckCircle, Circle, ChevronRight, BookOpen, ExternalLink, Plus, X, Calendar } from 'lucide-react'
import { useApp } from '../context/AppContext'
import './CareerPathPage.css'

function CareerPathPage() {
    const { data, updateMilestone } = useApp()
    const [selectedPath, setSelectedPath] = useState(data.careerPaths[0])
    const [toast, setToast] = useState({ show: false, message: '' })

    const showToast = (message) => {
        setToast({ show: true, message })
        setTimeout(() => setToast({ show: false, message: '' }), 3000)
    }

    // Custom milestone modal state
    const [showAddMilestone, setShowAddMilestone] = useState(false)
    const [customMilestone, setCustomMilestone] = useState({
        title: '',
        description: '',
        dueDate: '',
        resources: ''
    })
    const [customMilestones, setCustomMilestones] = useState(() => {
        const saved = localStorage.getItem('customMilestones')
        return saved ? JSON.parse(saved) : {}
    })

    const addCustomMilestone = () => {
        if (!customMilestone.title.trim() || !selectedPath) return

        const pathId = selectedPath.id
        const newMilestone = {
            id: `custom-${Date.now()}`,
            title: customMilestone.title,
            description: customMilestone.description,
            dueDate: customMilestone.dueDate,
            resources: customMilestone.resources.split(',').map(r => r.trim()).filter(Boolean),
            completed: false,
            isCustom: true
        }

        const updated = {
            ...customMilestones,
            [pathId]: [...(customMilestones[pathId] || []), newMilestone]
        }
        setCustomMilestones(updated)
        localStorage.setItem('customMilestones', JSON.stringify(updated))

        setCustomMilestone({ title: '', description: '', dueDate: '', resources: '' })
        setShowAddMilestone(false)
        showToast('Custom milestone added!')
    }

    const toggleCustomMilestone = (milestoneId) => {
        if (!selectedPath) return
        const pathId = selectedPath.id
        const updated = {
            ...customMilestones,
            [pathId]: (customMilestones[pathId] || []).map(m =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
            )
        }
        setCustomMilestones(updated)
        localStorage.setItem('customMilestones', JSON.stringify(updated))
    }

    const deleteCustomMilestone = (milestoneId) => {
        if (!selectedPath) return
        const pathId = selectedPath.id
        const updated = {
            ...customMilestones,
            [pathId]: (customMilestones[pathId] || []).filter(m => m.id !== milestoneId)
        }
        setCustomMilestones(updated)
        localStorage.setItem('customMilestones', JSON.stringify(updated))
        showToast('Milestone removed')
    }

    const getAllMilestones = () => {
        if (!selectedPath) return []
        const pathMilestones = selectedPath.milestones || []
        const customPathMilestones = customMilestones[selectedPath.id] || []
        return [...pathMilestones, ...customPathMilestones]
    }

    // Real resource URLs
    const resourceUrls = {
        'React Complete Guide': 'https://react.dev/learn',
        'TypeScript Basics': 'https://www.typescriptlang.org/docs/handbook/intro.html',
        'Node.js Masterclass': 'https://nodejs.org/en/docs/',
        'System Design Primer': 'https://github.com/donnemartin/system-design-primer',
        'Cloud Certifications': 'https://aws.amazon.com/certification/',
        'DevOps Handbook': 'https://www.oreilly.com/library/view/the-devops-handbook/9781457191381/',
        'Coursera ML Course': 'https://www.coursera.org/learn/machine-learning',
        'Kaggle Competitions': 'https://www.kaggle.com/competitions',
        'Deep Learning Specialization': 'https://www.coursera.org/specializations/deep-learning',
        'Product School': 'https://www.productschool.com/',
        'Agile Fundamentals': 'https://www.scrum.org/resources/what-is-scrum',
        'UX Design Course': 'https://www.nngroup.com/courses/'
    }

    const handleContinue = () => {
        if (!selectedPath) return
        const nextMilestone = selectedPath.milestones.find(m => !m.completed)
        if (nextMilestone) {
            showToast(`Focus on: ${nextMilestone.title}`)
        } else {
            showToast('🎉 Congratulations! You completed this career path!')
        }
    }

    return (
        <div className="career-page">
            <div className="page-header">
                <h1>Career Path Visualizer</h1>
                <p>Track your progress and discover the steps to reach your career goals</p>
            </div>

            {/* Path Selection */}
            <div className="path-selection">
                {data.careerPaths.map(path => (
                    <button
                        key={path.id}
                        className={`path-card ${selectedPath?.id === path.id ? 'active' : ''}`}
                        onClick={() => setSelectedPath(path)}
                    >
                        <span className="path-icon">{path.icon}</span>
                        <div className="path-info">
                            <h3>{path.title}</h3>
                            <p>{path.description}</p>
                        </div>
                        <div className="path-progress-mini">
                            <div className="progress-ring">
                                <svg viewBox="0 0 36 36">
                                    <path
                                        className="ring-bg"
                                        d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                                    />
                                    <path
                                        className="ring-fill"
                                        strokeDasharray={`${path.progress}, 100`}
                                        d="M18 2.0845
                      a 15.9155 15.9155 0 0 1 0 31.831
                      a 15.9155 15.9155 0 0 1 0 -31.831"
                                    />
                                </svg>
                                <span className="ring-text">{path.progress}%</span>
                            </div>
                        </div>
                    </button>
                ))}
            </div>

            {selectedPath && (
                <div className="path-details">
                    {/* Progress Overview */}
                    <div className="progress-overview">
                        <div className="overview-header">
                            <div className="overview-title">
                                <span className="big-icon">{selectedPath.icon}</span>
                                <div>
                                    <h2>{selectedPath.title}</h2>
                                    <p>{selectedPath.description}</p>
                                </div>
                            </div>
                            <div className="progress-stats">
                                <div className="progress-circle">
                                    <svg viewBox="0 0 100 100">
                                        <circle className="circle-bg" cx="50" cy="50" r="45" />
                                        <circle
                                            className="circle-fill"
                                            cx="50"
                                            cy="50"
                                            r="45"
                                            strokeDasharray={`${selectedPath.progress * 2.83} 283`}
                                        />
                                    </svg>
                                    <div className="progress-text">
                                        <span className="progress-value">{selectedPath.progress}%</span>
                                        <span className="progress-label">Complete</span>
                                    </div>
                                </div>
                                <div className="milestone-count">
                                    <span className="count">{selectedPath.milestones.filter(m => m.completed).length}/{selectedPath.milestones.length}</span>
                                    <span className="label">Milestones</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Milestones Timeline */}
                    <div className="milestones-section">
                        <div className="milestones-header">
                            <h3>Your Journey</h3>
                            <button className="add-milestone-btn" onClick={() => setShowAddMilestone(true)}>
                                <Plus size={16} /> Add Milestone
                            </button>
                        </div>
                        <div className="milestones-timeline">
                            {getAllMilestones().map((milestone, index) => (
                                <div
                                    key={milestone.id}
                                    className={`milestone ${milestone.completed ? 'completed' : ''} ${index === selectedPath.milestones.findIndex(m => !m.completed) ? 'current' : ''
                                        }`}
                                >
                                    <div className="milestone-connector">
                                        <div className="connector-line"></div>
                                        <button
                                            className="milestone-checkbox"
                                            onClick={() => milestone.isCustom
                                                ? toggleCustomMilestone(milestone.id)
                                                : updateMilestone(selectedPath.id, milestone.id, !milestone.completed)
                                            }
                                        >
                                            {milestone.completed ? (
                                                <CheckCircle size={28} />
                                            ) : (
                                                <Circle size={28} />
                                            )}
                                        </button>
                                    </div>

                                    <div className="milestone-content">
                                        <div className="milestone-header">
                                            <h4>{milestone.title}</h4>
                                            <div className="milestone-badges">
                                                {milestone.isCustom && <span className="custom-badge">Custom</span>}
                                                {milestone.dueDate && (
                                                    <span className="due-date">
                                                        <Calendar size={12} /> {new Date(milestone.dueDate).toLocaleDateString()}
                                                    </span>
                                                )}
                                                {milestone.completed && (
                                                    <span className="completed-badge">Completed</span>
                                                )}
                                            </div>
                                        </div>
                                        {milestone.description && (
                                            <p className="milestone-desc">{milestone.description}</p>
                                        )}

                                        {milestone.resources && milestone.resources.length > 0 && (
                                            <div className="milestone-resources">
                                                <h5><BookOpen size={14} /> Recommended Resources</h5>
                                                <div className="resource-tags">
                                                    {milestone.resources.map((resource, i) => (
                                                        <a
                                                            key={i}
                                                            href={resourceUrls[resource] || `https://www.google.com/search?q=${encodeURIComponent(resource)}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="resource-tag"
                                                        >
                                                            {resource}
                                                            <ExternalLink size={12} />
                                                        </a>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {milestone.isCustom && (
                                            <button
                                                className="delete-milestone-btn"
                                                onClick={(e) => { e.stopPropagation(); deleteCustomMilestone(milestone.id); }}
                                            >
                                                <X size={14} /> Remove
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Action Button */}
                    <div className="path-actions">
                        <button className="continue-btn" onClick={handleContinue}>
                            Continue Your Journey
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            )}

            {/* Toast */}
            {toast.show && (
                <div className="career-toast">
                    {toast.message}
                </div>
            )}

            {/* Add Milestone Modal */}
            {showAddMilestone && (
                <div className="modal-overlay" onClick={() => setShowAddMilestone(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Add Custom Milestone</h3>
                            <button className="close-btn" onClick={() => setShowAddMilestone(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="input-group">
                                <label>Title *</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="e.g., Complete React Tutorial"
                                    value={customMilestone.title}
                                    onChange={(e) => setCustomMilestone(prev => ({ ...prev, title: e.target.value }))}
                                />
                            </div>
                            <div className="input-group">
                                <label>Description</label>
                                <textarea
                                    className="input"
                                    placeholder="Brief description of this milestone..."
                                    value={customMilestone.description}
                                    onChange={(e) => setCustomMilestone(prev => ({ ...prev, description: e.target.value }))}
                                />
                            </div>
                            <div className="input-group">
                                <label>Due Date</label>
                                <input
                                    type="date"
                                    className="input"
                                    value={customMilestone.dueDate}
                                    onChange={(e) => setCustomMilestone(prev => ({ ...prev, dueDate: e.target.value }))}
                                />
                            </div>
                            <div className="input-group">
                                <label>Resources (comma-separated)</label>
                                <input
                                    type="text"
                                    className="input"
                                    placeholder="e.g., React Docs, YouTube Tutorial"
                                    value={customMilestone.resources}
                                    onChange={(e) => setCustomMilestone(prev => ({ ...prev, resources: e.target.value }))}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowAddMilestone(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={addCustomMilestone}>Add Milestone</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default CareerPathPage
