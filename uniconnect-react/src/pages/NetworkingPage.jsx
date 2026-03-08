import { useState, useMemo } from 'react'
import { Users, Coffee, MessageCircle, UserPlus, Clock, Send, X, Check, Sparkles, Search, Star } from 'lucide-react'
import { useApp } from '../context/AppContext'
import './NetworkingPage.css'

function NetworkingPage() {
    const { data, requestMentorship, joinGroup, scheduleChat } = useApp()
    const [activeTab, setActiveTab] = useState('mentors')
    const [coffeeRequest, setCoffeeRequest] = useState({ topic: '', message: '' })
    const [toast, setToast] = useState(null)
    const [showMentorModal, setShowMentorModal] = useState(false)
    const [selectedMentor, setSelectedMentor] = useState(null)
    const [mentorMessage, setMentorMessage] = useState('')

    // Local tracking for immediate UI feedback (could also rely on data refresh)
    const [requestedMentors, setRequestedMentors] = useState([])
    const [joinedGroups, setJoinedGroups] = useState([])
    const [joinedChats, setJoinedChats] = useState([])

    const mentors = data.mentors || []
    const studyGroups = data.groups || []
    const coffeeChats = data.coffeeChats || []

    // Skills for matching
    const allSkills = ['JavaScript', 'React', 'Python', 'Machine Learning', 'Data Science', 'Node.js', 'TypeScript', 'AWS', 'Docker', 'UI/UX', 'Product Management', 'Java', 'C++', 'Mobile Dev', 'System Design']
    const [selectedSkills, setSelectedSkills] = useState(['React', 'JavaScript'])
    const [skillSearchQuery, setSkillSearchQuery] = useState('')

    // Demo users for skill matching
    const skillUsers = [
        { id: 1, name: 'Alex Chen', initials: 'AC', skills: ['React', 'JavaScript', 'TypeScript', 'Node.js'], role: 'Frontend Developer', year: 'Senior', compatibility: 0 },
        { id: 2, name: 'Sarah Kim', initials: 'SK', skills: ['Python', 'Machine Learning', 'Data Science', 'AWS'], role: 'ML Engineer', year: 'Junior', compatibility: 0 },
        { id: 3, name: 'Mike Johnson', initials: 'MJ', skills: ['React', 'Node.js', 'Docker', 'AWS'], role: 'Full Stack Dev', year: 'Senior', compatibility: 0 },
        { id: 4, name: 'Emily Davis', initials: 'ED', skills: ['JavaScript', 'React', 'UI/UX', 'Product Management'], role: 'Product Designer', year: 'Senior', compatibility: 0 },
        { id: 5, name: 'James Wilson', initials: 'JW', skills: ['Java', 'C++', 'System Design', 'AWS'], role: 'Backend Engineer', year: 'Junior', compatibility: 0 },
        { id: 6, name: 'Lisa Park', initials: 'LP', skills: ['Python', 'Data Science', 'Machine Learning', 'TypeScript'], role: 'Data Scientist', year: 'Senior', compatibility: 0 }
    ]

    // Calculate compatibility and sort matches
    const skillMatches = useMemo(() => {
        return skillUsers.map(user => {
            const sharedSkills = user.skills.filter(s => selectedSkills.includes(s))
            const compatibility = Math.round((sharedSkills.length / Math.max(selectedSkills.length, 1)) * 100)
            return { ...user, sharedSkills, compatibility }
        }).filter(u => u.compatibility > 0).sort((a, b) => b.compatibility - a.compatibility)
    }, [selectedSkills])

    const [connectedUsers, setConnectedUsers] = useState([])

    const handleConnect = (userId) => {
        setConnectedUsers([...connectedUsers, userId])
        showToast('Connection request sent!', 'success')
    }

    const toggleSkill = (skill) => {
        if (selectedSkills.includes(skill)) {
            setSelectedSkills(selectedSkills.filter(s => s !== skill))
        } else {
            setSelectedSkills([...selectedSkills, skill])
        }
    }

    const showToast = (message, type = 'info') => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3000)
    }

    const handleRequestMentorship = (mentor) => {
        setSelectedMentor(mentor)
        setMentorMessage(`Hi ${mentor.name.split(' ')[0]}, I'm interested in learning from your experience in ${mentor.expertise[0]}. Would you be open to a mentorship conversation?`)
        setShowMentorModal(true)
    }

    const submitMentorRequest = async () => {
        if (!mentorMessage.trim()) return
        await requestMentorship(selectedMentor.id, mentorMessage)
        setRequestedMentors([...requestedMentors, selectedMentor.id])
        setShowMentorModal(false)
        setMentorMessage('')
        showToast(`Mentorship request sent to ${selectedMentor.name}! 🎉`, 'success')
    }

    const handleJoinGroup = async (group) => {
        if (group.active) {
            showToast(`Joining ${group.name} session...`, 'success')
        } else {
            await joinGroup(group.id)
            setJoinedGroups([...joinedGroups, group.id])
            showToast(`Successfully joined ${group.name}!`, 'success')
        }
    }

    const handleJoinCoffeeChat = (chat) => {
        setJoinedChats([...joinedChats, chat.id])
        showToast(`You're registered for "${chat.topic}" with ${chat.host}!`, 'success')
    }

    const handleScheduleCoffeeChat = async () => {
        if (!coffeeRequest.topic || !coffeeRequest.message) {
            showToast('Please fill in all fields', 'error')
            return
        }
        await scheduleChat(coffeeRequest.topic, coffeeRequest.message)
        showToast('Coffee chat scheduled! Others can now join.', 'success')
        setCoffeeRequest({ topic: '', message: '' })
    }

    const handleCreateGroup = () => {
        showToast('Study group creation coming soon!', 'info')
    }

    return (
        <div className="networking-page">
            {/* Toast */}
            {toast && (
                <div className={`toast ${toast.type}`}>
                    {toast.message}
                </div>
            )}

            <div className="page-header">
                <h1>Networking Hub</h1>
                <p>Connect with mentors, join study groups, and schedule coffee chats</p>
            </div>

            {/* Tabs */}
            <div className="network-tabs">
                <button
                    className={`network-tab ${activeTab === 'mentors' ? 'active' : ''}`}
                    onClick={() => setActiveTab('mentors')}
                >
                    <UserPlus size={18} /> Find Mentors
                </button>
                <button
                    className={`network-tab ${activeTab === 'skills' ? 'active' : ''}`}
                    onClick={() => setActiveTab('skills')}
                >
                    <Sparkles size={18} /> Skill Match
                </button>
                <button
                    className={`network-tab ${activeTab === 'groups' ? 'active' : ''}`}
                    onClick={() => setActiveTab('groups')}
                >
                    <Users size={18} /> Study Groups
                </button>
                <button
                    className={`network-tab ${activeTab === 'coffee' ? 'active' : ''}`}
                    onClick={() => setActiveTab('coffee')}
                >
                    <Coffee size={18} /> Coffee Chats
                </button>
            </div>

            <div className="network-content">
                {/* Mentors */}
                {activeTab === 'mentors' && (
                    <div className="mentors-section">
                        <div className="mentors-grid">
                            {mentors.map(mentor => (
                                <div key={mentor.id} className="mentor-card">
                                    <div className="mentor-header">
                                        <img src={mentor.avatar} alt={mentor.name} className="mentor-avatar" />
                                        <span className={`availability-badge ${mentor.availability.toLowerCase()}`}>
                                            {mentor.availability}
                                        </span>
                                    </div>
                                    <div className="mentor-info">
                                        <h3>{mentor.name}</h3>
                                        <p className="mentor-role">{mentor.role} at {mentor.company}</p>
                                        <div className="mentor-rating">
                                            <span className="stars">⭐ {mentor.rating}</span>
                                        </div>
                                        <div className="expertise-tags">
                                            {mentor.expertise.map((exp, i) => (
                                                <span key={i} className="expertise-tag">{exp}</span>
                                            ))}
                                        </div>
                                    </div>
                                    <button
                                        className={`request-mentor-btn ${requestedMentors.includes(mentor.id) ? 'requested' : ''}`}
                                        onClick={() => handleRequestMentorship(mentor)}
                                        disabled={requestedMentors.includes(mentor.id)}
                                    >
                                        {requestedMentors.includes(mentor.id) ? (
                                            <><Check size={18} /> Request Sent</>
                                        ) : (
                                            <><MessageCircle size={18} /> Request Mentorship</>
                                        )}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Skill Matching */}
                {activeTab === 'skills' && (
                    <div className="skills-section">
                        <div className="skills-header">
                            <h3><Sparkles size={20} /> Find People With Similar Skills</h3>
                            <p>Select your skills to find compatible connections</p>
                        </div>

                        <div className="skills-selector">
                            <div className="skill-search">
                                <Search size={16} />
                                <input
                                    type="text"
                                    placeholder="Search skills..."
                                    value={skillSearchQuery}
                                    onChange={(e) => setSkillSearchQuery(e.target.value)}
                                />
                            </div>
                            <div className="skill-chips">
                                {allSkills
                                    .filter(s => s.toLowerCase().includes(skillSearchQuery.toLowerCase()))
                                    .map(skill => (
                                        <button
                                            key={skill}
                                            className={`skill-chip ${selectedSkills.includes(skill) ? 'selected' : ''}`}
                                            onClick={() => toggleSkill(skill)}
                                        >
                                            {skill}
                                            {selectedSkills.includes(skill) && <Check size={14} />}
                                        </button>
                                    ))}
                            </div>
                        </div>

                        <div className="matches-section">
                            <h4><Star size={18} /> Your Matches ({skillMatches.length})</h4>
                            {skillMatches.length === 0 ? (
                                <div className="no-matches">
                                    <p>Select skills above to find compatible connections</p>
                                </div>
                            ) : (
                                <div className="matches-grid">
                                    {skillMatches.map(user => (
                                        <div key={user.id} className="match-card">
                                            <div className="match-header">
                                                <span className="match-avatar">{user.initials}</span>
                                                <div className="compatibility-badge">
                                                    {user.compatibility}% match
                                                </div>
                                            </div>
                                            <div className="match-info">
                                                <h4>{user.name}</h4>
                                                <p className="match-role">{user.role} • {user.year}</p>
                                                <div className="shared-skills">
                                                    {user.sharedSkills.map((skill, i) => (
                                                        <span key={i} className="shared-skill">{skill}</span>
                                                    ))}
                                                </div>
                                            </div>
                                            <button
                                                className={`connect-btn ${connectedUsers.includes(user.id) ? 'connected' : ''}`}
                                                onClick={() => handleConnect(user.id)}
                                                disabled={connectedUsers.includes(user.id)}
                                            >
                                                {connectedUsers.includes(user.id) ? (
                                                    <><Check size={16} /> Connected</>
                                                ) : (
                                                    <><UserPlus size={16} /> Connect</>
                                                )}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Study Groups */}
                {activeTab === 'groups' && (
                    <div className="groups-section">
                        <div className="groups-list">
                            {studyGroups.map(group => (
                                <div key={group.id} className="group-card">
                                    <div className="group-info">
                                        <div className="group-header">
                                            <h3>{group.name}</h3>
                                            {group.active && <span className="live-badge">Live Now</span>}
                                        </div>
                                        <p className="group-topic">{group.topic}</p>
                                        <div className="group-meta">
                                            <span className="members">
                                                <Users size={16} /> {group.members} members
                                            </span>
                                            <span className="next-session">
                                                <Clock size={16} /> {group.nextSession}
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        className={`join-group-btn ${group.active ? 'join-now' : ''} ${joinedGroups.includes(group.id) ? 'joined' : ''}`}
                                        onClick={() => handleJoinGroup(group)}
                                        disabled={joinedGroups.includes(group.id) && !group.active}
                                    >
                                        {joinedGroups.includes(group.id) && !group.active
                                            ? 'Joined'
                                            : group.active ? 'Join Session' : 'Join Group'}
                                    </button>
                                </div>
                            ))}
                        </div>

                        <div className="create-group">
                            <h4>Can't find the right group?</h4>
                            <button className="create-group-btn" onClick={handleCreateGroup}>
                                <Users size={18} /> Create Study Group
                            </button>
                        </div>
                    </div>
                )}

                {/* Coffee Chats */}
                {activeTab === 'coffee' && (
                    <div className="coffee-section">
                        <div className="coffee-grid">
                            <div className="upcoming-chats">
                                <h3><Coffee size={18} /> Upcoming Coffee Chats</h3>
                                <div className="chats-list">
                                    {coffeeChats.map(chat => (
                                        <div key={chat.id} className="chat-card">
                                            <div className="chat-info">
                                                <h4>{chat.topic}</h4>
                                                <p>Hosted by {chat.host}</p>
                                                <div className="chat-meta">
                                                    <span><Clock size={14} /> {chat.time}</span>
                                                    <span><Users size={14} /> {chat.spots} spots left</span>
                                                </div>
                                            </div>
                                            <button
                                                className={`join-chat-btn ${joinedChats.includes(chat.id) ? 'joined' : ''}`}
                                                onClick={() => handleJoinCoffeeChat(chat)}
                                                disabled={joinedChats.includes(chat.id)}
                                            >
                                                {joinedChats.includes(chat.id) ? 'Registered' : 'Join'}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="host-chat">
                                <h3><Mic size={18} /> Host Your Own</h3>
                                <div className="host-form">
                                    <div className="input-group">
                                        <label>Topic</label>
                                        <input
                                            type="text"
                                            className="input"
                                            placeholder="What do you want to discuss?"
                                            value={coffeeRequest.topic}
                                            onChange={(e) => setCoffeeRequest(prev => ({ ...prev, topic: e.target.value }))}
                                        />
                                    </div>
                                    <div className="input-group">
                                        <label>Description</label>
                                        <textarea
                                            className="input"
                                            placeholder="Tell people what they'll learn..."
                                            value={coffeeRequest.message}
                                            onChange={(e) => setCoffeeRequest(prev => ({ ...prev, message: e.target.value }))}
                                        />
                                    </div>
                                    <button className="host-chat-btn" onClick={handleScheduleCoffeeChat}>
                                        <Coffee size={18} />
                                        Schedule Coffee Chat
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Mentorship Request Modal */}
            {showMentorModal && selectedMentor && (
                <div className="modal-overlay" onClick={() => setShowMentorModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Request Mentorship</h3>
                            <button className="close-modal" onClick={() => setShowMentorModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="mentor-preview">
                                <img src={selectedMentor.avatar} alt={selectedMentor.name} />
                                <div>
                                    <h4>{selectedMentor.name}</h4>
                                    <p>{selectedMentor.role} at {selectedMentor.company}</p>
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Your Message</label>
                                <textarea
                                    value={mentorMessage}
                                    onChange={(e) => setMentorMessage(e.target.value)}
                                    placeholder="Introduce yourself and explain why you'd like mentorship..."
                                    rows={4}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="cancel-btn" onClick={() => setShowMentorModal(false)}>Cancel</button>
                            <button className="save-btn" onClick={submitMentorRequest}>
                                <Send size={16} /> Send Request
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default NetworkingPage
