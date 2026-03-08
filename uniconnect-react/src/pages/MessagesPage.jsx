import { useState, useEffect, useRef } from 'react'
import { Send, Search, Phone, Video, MoreVertical, Smile, Paperclip, X, Users, Check, CheckCheck, Circle, Image, File, Mic, Archive, Pin, Trash2, Bell, BellOff } from 'lucide-react'
import './MessagesPage.css'

const API_URL = 'http://localhost:5000/api'

function MessagesPage() {
    const [conversations, setConversations] = useState([])
    const [chatHistory, setChatHistory] = useState([])
    const [activeConversation, setActiveConversation] = useState(null)
    const [message, setMessage] = useState('')
    const [searchQuery, setSearchQuery] = useState('')
    const [chatSearchQuery, setChatSearchQuery] = useState('')
    const [showChatSearch, setShowChatSearch] = useState(false)
    const [showNewChat, setShowNewChat] = useState(false)
    const [toast, setToast] = useState(null)
    const [isTyping, setIsTyping] = useState(false)
    const [otherTyping, setOtherTyping] = useState(false)
    const [showEmojiPicker, setShowEmojiPicker] = useState(false)
    const [showMoreMenu, setShowMoreMenu] = useState(false)
    const [pinnedChats, setPinnedChats] = useState(() => JSON.parse(localStorage.getItem('pinnedChats') || '[]'))
    const [mutedChats, setMutedChats] = useState(() => JSON.parse(localStorage.getItem('mutedChats') || '[]'))
    const messagesEndRef = useRef(null)
    const typingTimeoutRef = useRef(null)

    // Common emojis for quick picker
    const quickEmojis = ['😊', '👍', '❤️', '😂', '🎉', '🙌', '🔥', '✨', '💯', '🤔', '😎', '👏']

    // Fetch conversations on mount
    useEffect(() => {
        fetchConversations()
    }, [])

    // Fetch messages when conversation changes
    useEffect(() => {
        if (activeConversation) {
            fetchMessages(activeConversation.participantId || activeConversation.id)
            // Mark as read
            setConversations(prev => prev.map(c =>
                c.id === activeConversation.id ? { ...c, unread: 0 } : c
            ))
        }
    }, [activeConversation])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [chatHistory])

    // Load demo conversations with online status
    const fetchConversations = async () => {
        const demoConversations = [
            { id: 'conv1', participantId: 'user1', participant: { name: 'Dr. Sarah Mitchell', avatar: 'https://ui-avatars.com/api/?name=Sarah+Mitchell&background=6366f1&color=fff', role: 'VP of Engineering at Google', isOnline: true, lastSeen: null }, lastMessage: 'Would love to connect about the opportunity!', timestamp: new Date().toISOString(), unread: 0 },
            { id: 'conv2', participantId: 'user2', participant: { name: 'James Park', avatar: 'https://ui-avatars.com/api/?name=James+Park&background=ec4899&color=fff', role: 'Senior PM at Meta', isOnline: true, lastSeen: null }, lastMessage: 'The interview went well!', timestamp: new Date().toISOString(), unread: 2 },
            { id: 'conv3', participantId: 'user3', participant: { name: 'Lisa Chen', avatar: 'https://ui-avatars.com/api/?name=Lisa+Chen&background=10b981&color=fff', role: 'Data Science Lead at Netflix', isOnline: false, lastSeen: new Date(Date.now() - 3600000).toISOString() }, lastMessage: 'Thanks for the resume review tips!', timestamp: new Date().toISOString(), unread: 0 },
            { id: 'conv4', participantId: 'user4', participant: { name: 'Alex Rivera', avatar: 'https://ui-avatars.com/api/?name=Alex+Rivera&background=f59e0b&color=fff', role: 'Software Engineer at Apple', isOnline: true, lastSeen: null }, lastMessage: 'See you at the hackathon! 🚀', timestamp: new Date().toISOString(), unread: 1 },
            { id: 'conv5', participantId: 'user5', participant: { name: 'Dr. Michael Brown', avatar: 'https://ui-avatars.com/api/?name=Michael+Brown&background=8b5cf6&color=fff', role: 'Professor of Computer Science', isOnline: false, lastSeen: new Date(Date.now() - 86400000).toISOString() }, lastMessage: 'Office hours tomorrow at 3pm', timestamp: new Date().toISOString(), unread: 0 }
        ]
        setConversations(demoConversations)
    }

    // Load messages with read status
    const fetchMessages = (conversationId) => {
        const storedMessages = JSON.parse(localStorage.getItem(`messages_${conversationId}`) || '[]')

        if (storedMessages.length === 0) {
            const demoMessages = {
                'conv1': [
                    { id: 1, content: 'Hi! I saw your profile and would love to discuss career opportunities.', sender: 'other', timestamp: '2024-01-15T10:00:00Z', status: 'read' },
                    { id: 2, content: 'That sounds great! I\'m very interested in learning more.', sender: 'me', timestamp: '2024-01-15T10:30:00Z', status: 'read' },
                    { id: 3, content: 'Would love to connect about the opportunity!', sender: 'other', timestamp: '2024-01-15T11:00:00Z', status: 'read' }
                ],
                'conv2': [
                    { id: 1, content: 'How did your interview go?', sender: 'other', timestamp: '2024-01-14T14:00:00Z', status: 'read' },
                    { id: 2, content: 'It went really well! Thanks for the prep tips.', sender: 'me', timestamp: '2024-01-14T15:00:00Z', status: 'read' },
                    { id: 3, content: 'The interview went well!', sender: 'other', timestamp: '2024-01-14T16:00:00Z', status: 'delivered' }
                ],
                'conv3': [
                    { id: 1, content: 'Your resume looks great! Just a few suggestions...', sender: 'other', timestamp: '2024-01-13T09:00:00Z', status: 'read' },
                    { id: 2, content: 'Thanks for the resume review tips!', sender: 'me', timestamp: '2024-01-13T10:00:00Z', status: 'read' }
                ]
            }
            setChatHistory(demoMessages[conversationId] || [])
        } else {
            setChatHistory(storedMessages)
        }
    }

    const showToast = (message, type = 'info') => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3000)
    }

    // Handle typing indicator
    const handleTyping = (e) => {
        setMessage(e.target.value)
        setIsTyping(true)

        // Clear previous timeout
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)

        // Set new timeout to stop typing indicator
        typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 1000)
    }

    const handleSend = async () => {
        if (!message.trim() || !activeConversation) return

        const newMessage = {
            id: Date.now(),
            content: message,
            sender: 'me',
            timestamp: new Date().toISOString(),
            status: 'sent'
        }

        const updatedHistory = [...chatHistory, newMessage]
        setChatHistory(updatedHistory)
        setMessage('')
        setIsTyping(false)

        localStorage.setItem(`messages_${activeConversation.id}`, JSON.stringify(updatedHistory))

        // Update to delivered after 500ms
        setTimeout(() => {
            setChatHistory(prev => prev.map(msg =>
                msg.id === newMessage.id ? { ...msg, status: 'delivered' } : msg
            ))
        }, 500)

        // Show typing indicator, then reply
        setTimeout(() => setOtherTyping(true), 1000)

        setTimeout(() => {
            setOtherTyping(false)
            const replies = [
                "That sounds great! Let's discuss more about this.",
                "Thanks for sharing! I'll get back to you soon.",
                "Interesting perspective. What do you think about...",
                "I appreciate you reaching out! 🙌",
                "Let me check on that and get back to you."
            ]
            const randomReply = replies[Math.floor(Math.random() * replies.length)]
            const replyMsg = {
                id: Date.now() + 1,
                content: randomReply,
                sender: 'other',
                timestamp: new Date().toISOString(),
                status: 'read'
            }
            setChatHistory(prev => {
                // Mark previous messages as read
                const updated = prev.map(msg =>
                    msg.sender === 'me' ? { ...msg, status: 'read' } : msg
                )
                const newHistory = [...updated, replyMsg]
                localStorage.setItem(`messages_${activeConversation.id}`, JSON.stringify(newHistory))
                return newHistory
            })
        }, 3000)
    }

    const handleNewChat = (contact) => {
        const existingConv = conversations.find(c => c.participant.name === contact.name)
        if (existingConv) {
            setActiveConversation(existingConv)
        } else {
            const newConv = {
                id: `conv_${Math.random().toString(36).substr(2, 9)}`,
                participant: { ...contact, isOnline: Math.random() > 0.5, lastSeen: new Date().toISOString() },
                lastMessage: 'Start a conversation...',
                timestamp: new Date().toISOString(),
                unread: 0
            }
            setConversations(prev => [newConv, ...prev])
            setActiveConversation(newConv)
        }
        setShowNewChat(false)
        showToast(`Chat started with ${contact.name}`, 'success')
    }

    const handleEmojiSelect = (emoji) => {
        setMessage(prev => prev + emoji)
        setShowEmojiPicker(false)
    }

    const togglePinChat = (convId) => {
        const newPinned = pinnedChats.includes(convId)
            ? pinnedChats.filter(id => id !== convId)
            : [...pinnedChats, convId]
        setPinnedChats(newPinned)
        localStorage.setItem('pinnedChats', JSON.stringify(newPinned))
        showToast(pinnedChats.includes(convId) ? 'Chat unpinned' : 'Chat pinned', 'success')
    }

    const toggleMuteChat = (convId) => {
        const newMuted = mutedChats.includes(convId)
            ? mutedChats.filter(id => id !== convId)
            : [...mutedChats, convId]
        setMutedChats(newMuted)
        localStorage.setItem('mutedChats', JSON.stringify(newMuted))
        showToast(mutedChats.includes(convId) ? 'Notifications enabled' : 'Chat muted', 'success')
    }

    const getTimeAgo = (date) => {
        const seconds = Math.floor((new Date() - new Date(date)) / 1000)
        if (seconds < 60) return 'Just now'
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`
        return `${Math.floor(seconds / 86400)}d`
    }

    const getLastSeen = (participant) => {
        if (participant.isOnline) return 'Online'
        if (participant.lastSeen) {
            const timeAgo = getTimeAgo(participant.lastSeen)
            return `Last seen ${timeAgo} ago`
        }
        return 'Offline'
    }

    const getMessageStatus = (status) => {
        switch (status) {
            case 'sent': return <Check size={14} className="msg-status sent" />
            case 'delivered': return <CheckCheck size={14} className="msg-status delivered" />
            case 'read': return <CheckCheck size={14} className="msg-status read" />
            default: return null
        }
    }

    // Filter messages by search
    const filteredMessages = chatSearchQuery
        ? chatHistory.filter(msg => msg.content.toLowerCase().includes(chatSearchQuery.toLowerCase()))
        : chatHistory

    // Sort conversations: pinned first, then by timestamp
    const sortedConversations = [...conversations]
        .filter(conv => conv.participant.name.toLowerCase().includes(searchQuery.toLowerCase()))
        .sort((a, b) => {
            const aPinned = pinnedChats.includes(a.id)
            const bPinned = pinnedChats.includes(b.id)
            if (aPinned && !bPinned) return -1
            if (!aPinned && bPinned) return 1
            return new Date(b.timestamp) - new Date(a.timestamp)
        })

    const availableContacts = [
        { name: 'Dr. Sarah Mitchell', avatar: 'https://ui-avatars.com/api/?name=Sarah+Mitchell&background=6366f1&color=fff', role: 'VP of Engineering at Google' },
        { name: 'James Park', avatar: 'https://ui-avatars.com/api/?name=James+Park&background=ec4899&color=fff', role: 'Senior PM at Meta' },
        { name: 'Lisa Chen', avatar: 'https://ui-avatars.com/api/?name=Lisa+Chen&background=10b981&color=fff', role: 'Data Science Lead at Netflix' },
        { name: 'Alex Rivera', avatar: 'https://ui-avatars.com/api/?name=Alex+Rivera&background=f59e0b&color=fff', role: 'Software Engineer at Apple' },
        { name: 'Emma Watson', avatar: 'https://ui-avatars.com/api/?name=Emma+Watson&background=ef4444&color=fff', role: 'Frontend Lead at Stripe' },
        { name: 'David Kim', avatar: 'https://ui-avatars.com/api/?name=David+Kim&background=14b8a6&color=fff', role: 'ML Engineer at OpenAI' }
    ]

    return (
        <div className="messages-page">
            {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}

            {/* Conversations List */}
            <div className="conversations-panel">
                <div className="panel-header">
                    <h2>Messages</h2>
                    <button className="new-chat-btn" onClick={() => setShowNewChat(true)}>+</button>
                </div>

                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search conversations..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="conversations-list">
                    {sortedConversations.map(conv => (
                        <div
                            key={conv.id}
                            className={`conversation-item ${activeConversation?.id === conv.id ? 'active' : ''} ${pinnedChats.includes(conv.id) ? 'pinned' : ''}`}
                            onClick={() => setActiveConversation(conv)}
                        >
                            <div className="conv-avatar-wrapper">
                                <img src={conv.participant.avatar} alt={conv.participant.name} className="conv-avatar" />
                                <span className={`online-indicator ${conv.participant.isOnline ? 'online' : 'offline'}`}></span>
                            </div>
                            <div className="conv-content">
                                <div className="conv-header">
                                    <span className="conv-name">
                                        {pinnedChats.includes(conv.id) && <Pin size={12} className="pin-icon" />}
                                        {conv.participant.name}
                                        {mutedChats.includes(conv.id) && <BellOff size={12} className="mute-icon" />}
                                    </span>
                                    <span className="conv-time">{getTimeAgo(conv.timestamp)}</span>
                                </div>
                                <p className="conv-preview">{conv.lastMessage}</p>
                            </div>
                            {conv.unread > 0 && <span className="unread-badge">{conv.unread}</span>}
                        </div>
                    ))}
                </div>
            </div>

            {/* Chat Window */}
            <div className="chat-panel">
                {activeConversation ? (
                    <>
                        <div className="chat-header">
                            <div className="chat-user-info">
                                <img src={activeConversation.participant.avatar} alt="" className="chat-avatar" />
                                <div className="chat-user-details">
                                    <h3>{activeConversation.participant.name}</h3>
                                    <span className={`user-status ${activeConversation.participant.isOnline ? 'online' : ''}`}>
                                        <span className={`status-dot ${activeConversation.participant.isOnline ? 'online' : ''}`}></span>
                                        {otherTyping ? 'typing...' : getLastSeen(activeConversation.participant)}
                                    </span>
                                </div>
                            </div>
                            <div className="chat-actions">
                                <button className="chat-action-btn" onClick={() => setShowChatSearch(!showChatSearch)} title="Search in chat">
                                    <Search size={20} />
                                </button>
                                <button className="chat-action-btn" onClick={() => showToast('📞 Voice calls coming soon!', 'info')} title="Voice Call">
                                    <Phone size={20} />
                                </button>
                                <button className="chat-action-btn" onClick={() => showToast('📹 Video calls coming soon!', 'info')} title="Video Call">
                                    <Video size={20} />
                                </button>
                                <div className="more-menu-wrapper">
                                    <button className="chat-action-btn" onClick={() => setShowMoreMenu(!showMoreMenu)} title="More Options">
                                        <MoreVertical size={20} />
                                    </button>
                                    {showMoreMenu && (
                                        <div className="more-menu">
                                            <button onClick={() => { togglePinChat(activeConversation.id); setShowMoreMenu(false) }}>
                                                <Pin size={16} /> {pinnedChats.includes(activeConversation.id) ? 'Unpin' : 'Pin'} chat
                                            </button>
                                            <button onClick={() => { toggleMuteChat(activeConversation.id); setShowMoreMenu(false) }}>
                                                {mutedChats.includes(activeConversation.id) ? <Bell size={16} /> : <BellOff size={16} />}
                                                {mutedChats.includes(activeConversation.id) ? 'Unmute' : 'Mute'} notifications
                                            </button>
                                            <button onClick={() => { showToast('Archive coming soon!', 'info'); setShowMoreMenu(false) }}>
                                                <Archive size={16} /> Archive chat
                                            </button>
                                            <button className="danger" onClick={() => { showToast('Delete coming soon!', 'info'); setShowMoreMenu(false) }}>
                                                <Trash2 size={16} /> Delete chat
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {showChatSearch && (
                            <div className="chat-search-bar">
                                <Search size={16} />
                                <input
                                    type="text"
                                    placeholder="Search in conversation..."
                                    value={chatSearchQuery}
                                    onChange={(e) => setChatSearchQuery(e.target.value)}
                                    autoFocus
                                />
                                <button onClick={() => { setShowChatSearch(false); setChatSearchQuery('') }}>
                                    <X size={16} />
                                </button>
                            </div>
                        )}

                        <div className="chat-messages">
                            {filteredMessages.length === 0 ? (
                                <div className="chat-empty">
                                    <img src={activeConversation.participant.avatar} alt="" className="empty-avatar" />
                                    <h4>Start chatting with {activeConversation.participant.name}</h4>
                                    <p>{activeConversation.participant.role}</p>
                                </div>
                            ) : (
                                <>
                                    {filteredMessages.map((msg, index) => (
                                        <div
                                            key={msg.id || index}
                                            className={`message ${msg.sender === 'me' ? 'sent' : 'received'} ${chatSearchQuery && msg.content.toLowerCase().includes(chatSearchQuery.toLowerCase()) ? 'highlighted' : ''}`}
                                        >
                                            {msg.sender !== 'me' && (
                                                <img src={activeConversation.participant.avatar} alt="" className="msg-avatar" />
                                            )}
                                            <div className="message-bubble">
                                                <p>{msg.content}</p>
                                                <div className="msg-meta">
                                                    <span className="msg-time">{getTimeAgo(msg.timestamp)}</span>
                                                    {msg.sender === 'me' && getMessageStatus(msg.status)}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {otherTyping && (
                                        <div className="message received typing-indicator">
                                            <img src={activeConversation.participant.avatar} alt="" className="msg-avatar" />
                                            <div className="message-bubble typing">
                                                <span className="dot"></span>
                                                <span className="dot"></span>
                                                <span className="dot"></span>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="chat-input-area">
                            <button className="input-action-btn" onClick={() => showToast('📎 File sharing coming soon!', 'info')} title="Attach file">
                                <Paperclip size={20} />
                            </button>
                            <button className="input-action-btn" onClick={() => showToast('🖼️ Image sharing coming soon!', 'info')} title="Send image">
                                <Image size={20} />
                            </button>
                            <div className="emoji-wrapper">
                                <button className="input-action-btn" onClick={() => setShowEmojiPicker(!showEmojiPicker)} title="Add emoji">
                                    <Smile size={20} />
                                </button>
                                {showEmojiPicker && (
                                    <div className="emoji-picker">
                                        {quickEmojis.map(emoji => (
                                            <button key={emoji} onClick={() => handleEmojiSelect(emoji)}>{emoji}</button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <input
                                type="text"
                                placeholder="Type a message..."
                                value={message}
                                onChange={handleTyping}
                                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            />
                            <button className="input-action-btn" onClick={() => showToast('🎤 Voice messages coming soon!', 'info')} title="Voice message">
                                <Mic size={20} />
                            </button>
                            <button className="send-btn" onClick={handleSend} disabled={!message.trim()}>
                                <Send size={20} />
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="no-chat-selected">
                        <div className="no-chat-content">
                            <div className="no-chat-icon">💬</div>
                            <h3>Select a conversation</h3>
                            <p>Choose a conversation from the left to start chatting</p>
                        </div>
                    </div>
                )}
            </div>

            {/* New Chat Modal */}
            {showNewChat && (
                <div className="modal-overlay" onClick={() => setShowNewChat(false)}>
                    <div className="modal new-chat-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>New Conversation</h3>
                            <button className="close-modal" onClick={() => setShowNewChat(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="search-box" style={{ marginBottom: '1rem' }}>
                                <Search size={18} />
                                <input type="text" placeholder="Search people..." />
                            </div>
                            <div className="contact-list">
                                {availableContacts.map((contact, index) => (
                                    <div key={index} className="contact-item" onClick={() => handleNewChat(contact)}>
                                        <img src={contact.avatar} alt={contact.name} className="contact-avatar" />
                                        <div className="contact-info">
                                            <span className="contact-name">{contact.name}</span>
                                            <span className="contact-role">{contact.role}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Click outside handler for menus */}
            {(showMoreMenu || showEmojiPicker) && (
                <div className="backdrop" onClick={() => { setShowMoreMenu(false); setShowEmojiPicker(false) }} />
            )}
        </div>
    )
}

export default MessagesPage
