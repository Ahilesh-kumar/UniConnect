import { useState, useEffect } from 'react'
import { MessageSquare, Plus, ThumbsUp, MessageCircle, Search, Filter, Clock, User, Bookmark, BookmarkCheck, Bold, Italic, Code, Reply, ChevronDown, ChevronRight, X, Image, Link, Eye } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { forumsAPI } from '../services/api'
import './ForumsPage.css'

function ForumsPage() {
    const { user } = useAuth()
    const [topics, setTopics] = useState([])
    const [selectedTopic, setSelectedTopic] = useState(null)
    const [showNewTopic, setShowNewTopic] = useState(false)
    const [newTopic, setNewTopic] = useState({ title: '', category: 'general', content: '' })
    const [replyContent, setReplyContent] = useState('')
    const [searchQuery, setSearchQuery] = useState('')
    const [activeCategory, setActiveCategory] = useState('all')
    const [bookmarkedTopics, setBookmarkedTopics] = useState([])
    const [replyingTo, setReplyingTo] = useState(null)
    const [expandedReplies, setExpandedReplies] = useState({})
    const [sortBy, setSortBy] = useState('newest')
    const [toast, setToast] = useState(null)
    const [likedItems, setLikedItems] = useState({ topics: [], replies: [] })
    const [isLoading, setIsLoading] = useState(false)

    const categories = [
        { id: 'all', label: 'All Topics', icon: '📚' },
        { id: 'general', label: 'General', icon: '💬' },
        { id: 'academics', label: 'Academics', icon: '📖' },
        { id: 'career', label: 'Career', icon: '💼' },
        { id: 'events', label: 'Events', icon: '🎉' },
        { id: 'tech', label: 'Tech Help', icon: '💻' },
        { id: 'bookmarked', label: 'Bookmarked', icon: '⭐' }
    ]

    // Show toast notification
    const showToast = (message, type = 'info') => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3000)
    }

    const fetchTopics = async () => {
        setIsLoading(true)
        try {
            const data = await forumsAPI.getTopics(
                activeCategory !== 'all' && activeCategory !== 'bookmarked' ? activeCategory : null,
                searchQuery
            )
            setTopics(data.topics)
        } catch (error) {
            console.error('Failed to fetch topics:', error)
            showToast('Failed to load topics', 'error')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        const storedBookmarks = localStorage.getItem('forumBookmarks')
        if (storedBookmarks) {
            setBookmarkedTopics(JSON.parse(storedBookmarks))
        }
        fetchTopics()
    }, [activeCategory, searchQuery])

    // Save bookmarks to localStorage
    useEffect(() => {
        localStorage.setItem('forumBookmarks', JSON.stringify(bookmarkedTopics))
    }, [bookmarkedTopics])

    const filteredTopics = topics.filter(topic => {
        if (activeCategory === 'bookmarked') {
            return bookmarkedTopics.includes(topic.id)
        }
        return true
    }).sort((a, b) => {
        if (sortBy === 'newest') return new Date(b.created_at) - new Date(a.created_at)
        if (sortBy === 'popular') return b.likes_count - a.likes_count
        if (sortBy === 'mostReplies') return b.replies_count - a.replies_count
        return 0
    })

    // Format content with markdown-like syntax
    const formatContent = (content) => {
        if (!content) return ''

        let formatted = content
            // Bold: **text**
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            // Italic: *text*
            .replace(/\*([^*]+)\*/g, '<em>$1</em>')
            // Code: `text`
            .replace(/`([^`]+)`/g, '<code>$1</code>')
            // Links: [text](url)
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
            // Line breaks
            .replace(/\n/g, '<br />')

        return formatted
    }

    // Insert formatting into textarea
    const insertFormatting = (format) => {
        const textarea = document.querySelector('.rich-textarea')
        if (!textarea) return

        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const selectedText = replyContent.substring(start, end)

        let newText = ''
        switch (format) {
            case 'bold':
                newText = `**${selectedText || 'bold text'}**`
                break
            case 'italic':
                newText = `*${selectedText || 'italic text'}*`
                break
            case 'code':
                newText = `\`${selectedText || 'code'}\``
                break
            case 'link':
                newText = `[${selectedText || 'link text'}](url)`
                break
            default:
                break
        }

        const before = replyContent.substring(0, start)
        const after = replyContent.substring(end)
        setReplyContent(before + newText + after)
    }

    const handleCreateTopic = async () => {
        if (!newTopic.title || !newTopic.content) return

        try {
            const res = await forumsAPI.createTopic(newTopic)
            setTopics([res.topic, ...topics])
            setNewTopic({ title: '', category: 'general', content: '' })
            setShowNewTopic(false)
            showToast('Topic created successfully!', 'success')
        } catch (error) {
            showToast('Failed to create topic', 'error')
        }
    }

    const handleReply = async (parentReplyId = null) => {
        if (!replyContent || !selectedTopic) return

        try {
            // NOTE: Backend doesn't support nested replies yet, so we just add a flat reply
            // Ideally we should update backend model to support parent_id
            const res = await forumsAPI.addReply(selectedTopic.id, replyContent)

            // Optimistic update for UI
            const newReply = res.reply

            // Update topics list
            setTopics(topics.map(t =>
                t.id === selectedTopic.id
                    ? { ...t, replies_count: (t.replies_count || 0) + 1, replies: [...(t.replies || []), newReply] }
                    : t
            ))

            // Update selected topic
            setSelectedTopic(prev => ({
                ...prev,
                replies_count: (prev.replies_count || 0) + 1,
                replies: [...(prev.replies || []), newReply]
            }))

            setReplyContent('')
            setReplyingTo(null)
            showToast('Reply posted!', 'success')
        } catch (error) {
            showToast('Failed to post reply', 'error')
        }
    }

    const handleLikeTopic = async (topicId) => {
        try {
            const res = await forumsAPI.toggleLike(topicId)

            // Update local state based on response
            const updatedTopic = (t) => t.id === topicId ? { ...t, likes_count: res.likes_count } : t

            setTopics(topics.map(updatedTopic))
            if (selectedTopic?.id === topicId) {
                setSelectedTopic(prev => ({ ...prev, likes_count: res.likes_count }))
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleLikeReply = (topicId, replyId) => {
        const likeKey = `${topicId}-${replyId}`
        const alreadyLiked = likedItems.replies.includes(likeKey)

        const updateReplyLikes = (replies, increment) => {
            return replies.map(r => {
                if (r.id === replyId) {
                    return { ...r, likes: r.likes + increment }
                }
                if (r.replies && r.replies.length > 0) {
                    return { ...r, replies: updateReplyLikes(r.replies, increment) }
                }
                return r
            })
        }

        if (alreadyLiked) {
            setLikedItems(prev => ({
                ...prev,
                replies: prev.replies.filter(key => key !== likeKey)
            }))
            const updatedTopics = topics.map(t =>
                t.id === topicId ? { ...t, replies: updateReplyLikes(t.replies, -1) } : t
            )
            setTopics(updatedTopics)
            if (selectedTopic?.id === topicId) {
                setSelectedTopic(prev => ({ ...prev, replies: updateReplyLikes(prev.replies, -1) }))
            }
        } else {
            setLikedItems(prev => ({
                ...prev,
                replies: [...prev.replies, likeKey]
            }))
            const updatedTopics = topics.map(t =>
                t.id === topicId ? { ...t, replies: updateReplyLikes(t.replies, 1) } : t
            )
            setTopics(updatedTopics)
            if (selectedTopic?.id === topicId) {
                setSelectedTopic(prev => ({ ...prev, replies: updateReplyLikes(prev.replies, 1) }))
            }
        }
    }

    const handleBookmark = (topicId, e) => {
        if (e) e.stopPropagation()

        if (bookmarkedTopics.includes(topicId)) {
            setBookmarkedTopics(prev => prev.filter(id => id !== topicId))
            showToast('Removed from bookmarks', 'info')
        } else {
            setBookmarkedTopics(prev => [...prev, topicId])
            showToast('Added to bookmarks!', 'success')
        }
    }

    const toggleReplyExpand = (replyId) => {
        setExpandedReplies(prev => ({
            ...prev,
            [replyId]: !prev[replyId]
        }))
    }

    const formatDate = (dateStr) => {
        const date = new Date(dateStr)
        const now = new Date()
        const diff = now - date
        const hours = Math.floor(diff / 3600000)
        const minutes = Math.floor(diff / 60000)
        if (minutes < 60) return `${minutes}m ago`
        if (hours < 24) return `${hours}h ago`
        return date.toLocaleDateString()
    }

    const countTotalReplies = (replies) => {
        let count = replies.length
        replies.forEach(r => {
            if (r.replies && r.replies.length > 0) {
                count += countTotalReplies(r.replies)
            }
        })
        return count
    }

    // Render nested replies recursively
    const renderReplies = (replies, depth = 0) => {
        if (!replies) return null
        return replies.map(reply => (
            <div key={reply.id} className={`reply ${depth > 0 ? 'nested-reply' : ''}`} style={{ marginLeft: depth > 0 ? `${Math.min(depth * 24, 72)}px` : 0 }}>
                <div className="reply-header">
                    <strong>{reply.author_name}</strong>
                    <span className="reply-time">{formatDate(reply.created_at)}</span>
                </div>
                <div
                    className="reply-content"
                    dangerouslySetInnerHTML={{ __html: formatContent(reply.content) }}
                />
                <div className="reply-actions">
                    <button
                        className={`reply-action-btn ${likedItems.replies.includes(`${selectedTopic?.id}-${reply.id}`) ? 'liked' : ''}`}
                        onClick={() => handleLikeReply(selectedTopic.id, reply.id)}
                    >
                        <ThumbsUp size={14} />
                        {reply.likes || 0}
                    </button>
                    <button
                        className="reply-action-btn"
                        onClick={() => setReplyingTo(reply.id)}
                    >
                        <Reply size={14} />
                        Reply
                    </button>
                    {reply.replies && reply.replies.length > 0 && (
                        <button
                            className="reply-action-btn expand-btn"
                            onClick={() => toggleReplyExpand(reply.id)}
                        >
                            {expandedReplies[reply.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            {reply.replies.length} {reply.replies.length === 1 ? 'reply' : 'replies'}
                        </button>
                    )}
                </div>

                {replyingTo === reply.id && (
                    <div className="nested-reply-form">
                        <div className="formatting-toolbar">
                            <button type="button" onClick={() => insertFormatting('bold')} title="Bold">
                                <Bold size={14} />
                            </button>
                            <button type="button" onClick={() => insertFormatting('italic')} title="Italic">
                                <Italic size={14} />
                            </button>
                            <button type="button" onClick={() => insertFormatting('code')} title="Code">
                                <Code size={14} />
                            </button>
                        </div>
                        <textarea
                            className="rich-textarea"
                            placeholder={`Reply to ${reply.author}...`}
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                        />
                        <div className="nested-reply-actions">
                            <button className="btn btn-secondary btn-sm" onClick={() => { setReplyingTo(null); setReplyContent('') }}>
                                Cancel
                            </button>
                            <button className="btn btn-primary btn-sm" onClick={() => handleReply(reply.id)}>
                                Reply
                            </button>
                        </div>
                    </div>
                )}

                {reply.replies && reply.replies.length > 0 && expandedReplies[reply.id] && (
                    <div className="nested-replies">
                        {renderReplies(reply.replies, depth + 1)}
                    </div>
                )}
            </div>
        ))
    }

    return (
        <div className="forums-page">
            {/* Toast Notification */}
            {toast && (
                <div className={`toast ${toast.type}`}>
                    {toast.message}
                </div>
            )}

            <div className="forums-header">
                <div className="header-content">
                    <MessageSquare size={28} className="header-icon" />
                    <div>
                        <h1>Discussion Forums</h1>
                        <p>Connect, share, and learn from your community</p>
                    </div>
                </div>
                <div className="header-actions">
                    <div className="sort-select">
                        <Filter size={16} />
                        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                            <option value="newest">Newest</option>
                            <option value="popular">Most Popular</option>
                            <option value="mostReplies">Most Replies</option>
                        </select>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowNewTopic(true)}>
                        <Plus size={18} />
                        New Topic
                    </button>
                </div>
            </div>

            <div className="forums-content">
                <aside className="forums-sidebar">
                    <div className="search-box">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search topics..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="category-list">
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                className={`category-btn ${activeCategory === cat.id ? 'active' : ''}`}
                                onClick={() => setActiveCategory(cat.id)}
                            >
                                <span>{cat.icon}</span>
                                {cat.label}
                                {cat.id === 'bookmarked' && bookmarkedTopics.length > 0 && (
                                    <span className="badge">{bookmarkedTopics.length}</span>
                                )}
                            </button>
                        ))}
                    </div>
                </aside>

                <main className="topics-list">
                    {filteredTopics.length === 0 ? (
                        <div className="empty-state">
                            <MessageSquare size={48} />
                            <h3>No topics found</h3>
                            <p>Be the first to start a conversation!</p>
                        </div>
                    ) : (
                        filteredTopics.map(topic => (
                            <div
                                key={topic.id}
                                className={`topic-card ${selectedTopic?.id === topic.id ? 'selected' : ''}`}
                                onClick={() => setSelectedTopic(topic)}
                            >
                                <div className="topic-avatar">{topic.author_avatar || '👤'}</div>
                                <div className="topic-content">
                                    <div className="topic-meta">
                                        <span className="topic-category">{topic.category}</span>
                                        <span className="topic-time">
                                            <Clock size={14} />
                                            {formatDate(topic.created_at)}
                                        </span>
                                    </div>
                                    <h3>{topic.title}</h3>
                                    <p>{topic.content.replace(/\*\*/g, '').replace(/\*/g, '').replace(/`/g, '').substring(0, 100)}...</p>
                                    <div className="topic-stats">
                                        <span><User size={14} /> {topic.author_name}</span>
                                        <span><ThumbsUp size={14} /> {topic.likes_count}</span>
                                        <span><MessageCircle size={14} /> {topic.replies_count || 0}</span>
                                    </div>
                                </div>
                                <button
                                    className={`bookmark-btn ${bookmarkedTopics.includes(topic.id) ? 'bookmarked' : ''}`}
                                    onClick={(e) => handleBookmark(topic.id, e)}
                                >
                                    {bookmarkedTopics.includes(topic.id) ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                                </button>
                            </div>
                        ))
                    )}
                </main>

                {selectedTopic && (
                    <aside className="topic-detail">
                        <div className="detail-header">
                            <h2>{selectedTopic.title}</h2>
                            <div className="detail-header-actions">
                                <button
                                    className={`bookmark-btn ${bookmarkedTopics.includes(selectedTopic.id) ? 'bookmarked' : ''}`}
                                    onClick={(e) => handleBookmark(selectedTopic.id, e)}
                                >
                                    {bookmarkedTopics.includes(selectedTopic.id) ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                                </button>
                                <button className="close-btn" onClick={() => setSelectedTopic(null)}><X size={20} /></button>
                            </div>
                        </div>

                        <div className="detail-content">
                            <div className="original-post">
                                <div className="post-author">
                                    <span className="avatar">{selectedTopic.author_avatar || '👤'}</span>
                                    <div>
                                        <strong>{selectedTopic.author_name}</strong>
                                        <span>{formatDate(selectedTopic.created_at)}</span>
                                    </div>
                                </div>
                                <div
                                    className="post-body"
                                    dangerouslySetInnerHTML={{ __html: formatContent(selectedTopic.content) }}
                                />
                                <div className="post-actions">
                                    <button
                                        className={`like-btn ${likedItems.topics.includes(selectedTopic.id) ? 'liked' : ''}`}
                                        onClick={() => handleLikeTopic(selectedTopic.id)}
                                    >
                                        <ThumbsUp size={16} />
                                        {selectedTopic.likes_count}
                                    </button>
                                    <span className="view-count">
                                        👁 {selectedTopic.views || 0} views
                                    </span>
                                </div>
                            </div>

                            <div className="replies-section">
                                <h4>{countTotalReplies(selectedTopic.replies)} Replies</h4>
                                {renderReplies(selectedTopic.replies)}
                            </div>

                            <div className="reply-form">
                                <div className="formatting-toolbar">
                                    <button type="button" onClick={() => insertFormatting('bold')} title="Bold">
                                        <Bold size={16} />
                                    </button>
                                    <button type="button" onClick={() => insertFormatting('italic')} title="Italic">
                                        <Italic size={16} />
                                    </button>
                                    <button type="button" onClick={() => insertFormatting('code')} title="Code">
                                        <Code size={16} />
                                    </button>
                                    <button type="button" onClick={() => insertFormatting('link')} title="Link">
                                        <Link size={16} />
                                    </button>
                                </div>
                                <textarea
                                    className="rich-textarea"
                                    placeholder="Write a reply... Use **bold**, *italic*, or `code` formatting"
                                    value={replyContent}
                                    onChange={(e) => setReplyContent(e.target.value)}
                                />
                                <div className="reply-form-footer">
                                    <span className="format-hint">
                                        **bold** *italic* `code` [link](url)
                                    </span>
                                    <button className="btn btn-primary" onClick={() => handleReply()}>
                                        Post Reply
                                    </button>
                                </div>
                            </div>
                        </div>
                    </aside>
                )}
            </div>

            {/* New Topic Modal */}
            {showNewTopic && (
                <div className="modal-overlay" onClick={() => setShowNewTopic(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Create New Topic</h3>
                            <button onClick={() => setShowNewTopic(false)}><X size={20} /></button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    type="text"
                                    value={newTopic.title}
                                    onChange={(e) => setNewTopic({ ...newTopic, title: e.target.value })}
                                    placeholder="What's your topic about?"
                                />
                            </div>
                            <div className="form-group">
                                <label>Category</label>
                                <select
                                    value={newTopic.category}
                                    onChange={(e) => setNewTopic({ ...newTopic, category: e.target.value })}
                                >
                                    {categories.filter(c => c.id !== 'all' && c.id !== 'bookmarked').map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.label}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Content</label>
                                <div className="formatting-toolbar">
                                    <button type="button" onClick={() => {
                                        const ta = document.querySelector('.modal textarea')
                                        if (ta) {
                                            const start = ta.selectionStart
                                            const end = ta.selectionEnd
                                            const text = newTopic.content
                                            const selected = text.substring(start, end)
                                            setNewTopic({
                                                ...newTopic,
                                                content: text.substring(0, start) + `**${selected || 'bold'}**` + text.substring(end)
                                            })
                                        }
                                    }} title="Bold">
                                        <Bold size={16} />
                                    </button>
                                    <button type="button" onClick={() => {
                                        const ta = document.querySelector('.modal textarea')
                                        if (ta) {
                                            const start = ta.selectionStart
                                            const end = ta.selectionEnd
                                            const text = newTopic.content
                                            const selected = text.substring(start, end)
                                            setNewTopic({
                                                ...newTopic,
                                                content: text.substring(0, start) + `*${selected || 'italic'}*` + text.substring(end)
                                            })
                                        }
                                    }} title="Italic">
                                        <Italic size={16} />
                                    </button>
                                    <button type="button" onClick={() => {
                                        const ta = document.querySelector('.modal textarea')
                                        if (ta) {
                                            const start = ta.selectionStart
                                            const end = ta.selectionEnd
                                            const text = newTopic.content
                                            const selected = text.substring(start, end)
                                            setNewTopic({
                                                ...newTopic,
                                                content: text.substring(0, start) + `\`${selected || 'code'}\`` + text.substring(end)
                                            })
                                        }
                                    }} title="Code">
                                        <Code size={16} />
                                    </button>
                                </div>
                                <textarea
                                    value={newTopic.content}
                                    onChange={(e) => setNewTopic({ ...newTopic, content: e.target.value })}
                                    placeholder="Share your thoughts... Use **bold**, *italic*, or `code` formatting"
                                    rows={6}
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setShowNewTopic(false)}>
                                Cancel
                            </button>
                            <button className="btn btn-primary" onClick={handleCreateTopic}>
                                Create Topic
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ForumsPage

