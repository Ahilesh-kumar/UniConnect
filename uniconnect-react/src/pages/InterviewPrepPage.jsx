import { useState, useRef, useEffect } from 'react'
import { Mic, MicOff, MessageSquare, Send, RefreshCw, Volume2, VolumeX, Sparkles, Target } from 'lucide-react'
import './InterviewPrepPage.css'

const API_URL = 'http://localhost:5000/api'

function InterviewPrepPage() {
    const [role, setRole] = useState('')
    const [company, setCompany] = useState('')
    const [difficulty, setDifficulty] = useState('medium')
    const [interviewType, setInterviewType] = useState('behavioral')
    const [isStarted, setIsStarted] = useState(false)
    const [messages, setMessages] = useState([])
    const [userInput, setUserInput] = useState('')
    const [loading, setLoading] = useState(false)
    // Speech recognition not yet implemented
    const [isSpeaking, setIsSpeaking] = useState(false)
    const chatRef = useRef(null)

    // Auto-scroll to bottom
    useEffect(() => {
        if (chatRef.current) {
            chatRef.current.scrollTop = chatRef.current.scrollHeight
        }
    }, [messages])

    const startInterview = async () => {
        if (!role) return

        setIsStarted(true)
        setLoading(true)
        setMessages([])

        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${API_URL}/ai/interview-question`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    role,
                    company,
                    difficulty,
                    type: interviewType,
                    action: 'start'
                })
            })
            const data = await res.json()

            setMessages([{
                role: 'interviewer',
                content: data.question || `Welcome! I'll be conducting your ${interviewType} interview for the ${role} position${company ? ' at ' + company : ''}. Let's begin.\n\n${data.question || 'Tell me about yourself and why you are interested in this role.'}`
            }])
        } catch {
            setMessages([{
                role: 'interviewer',
                content: `Welcome! I'll be your interviewer today for the ${role} position${company ? ' at ' + company : ''}. Let's start with a classic question: Tell me about yourself and why you're interested in this role.`
            }])
        } finally {
            setLoading(false)
        }
    }

    const sendMessage = async () => {
        if (!userInput.trim() || loading) return

        const userMessage = { role: 'user', content: userInput }
        setMessages(prev => [...prev, userMessage])
        setUserInput('')
        setLoading(true)

        try {
            const token = localStorage.getItem('token')
            const res = await fetch(`${API_URL}/ai/interview-question`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    role,
                    company,
                    difficulty,
                    type: interviewType,
                    action: 'respond',
                    previousAnswer: userInput,
                    questionCount: messages.filter(m => m.role === 'interviewer').length
                })
            })
            const data = await res.json()

            setMessages(prev => [...prev, {
                role: 'interviewer',
                content: data.feedback ?
                    `${data.feedback}\n\n${data.question || ''}` :
                    data.question || 'Great answer! Let me ask you another question...'
            }])
        } catch {
            // Fallback questions
            const fallbackQuestions = [
                "Describe a challenging project you worked on. What was your role and how did you handle obstacles?",
                "How do you prioritize tasks when you have multiple deadlines?",
                "Tell me about a time you had to learn something new quickly. How did you approach it?",
                "Where do you see yourself in 5 years?",
                "Do you have any questions for me about the role or company?"
            ]
            const randomQ = fallbackQuestions[Math.floor(Math.random() * fallbackQuestions.length)]

            setMessages(prev => [...prev, {
                role: 'interviewer',
                content: `Good answer. Here's my next question:\n\n${randomQ}`
            }])
        } finally {
            setLoading(false)
        }
    }

    const resetInterview = () => {
        setIsStarted(false)
        setMessages([])
        setUserInput('')
    }

    const toggleVoice = () => {
        if ('speechSynthesis' in window) {
            if (isSpeaking) {
                window.speechSynthesis.cancel()
                setIsSpeaking(false)
            } else {
                const lastMessage = messages.filter(m => m.role === 'interviewer').pop()
                if (lastMessage) {
                    const utterance = new SpeechSynthesisUtterance(lastMessage.content)
                    utterance.onend = () => setIsSpeaking(false)
                    window.speechSynthesis.speak(utterance)
                    setIsSpeaking(true)
                }
            }
        }
    }

    return (
        <div className="interview-page">
            {!isStarted ? (
                <div className="interview-setup">
                    <div className="setup-header">
                        <div className="setup-icon">
                            <Sparkles size={40} />
                        </div>
                        <h1>AI Interview Practice</h1>
                        <p>Practice with our AI interviewer powered by Gemini</p>
                    </div>

                    <div className="setup-form">
                        <div className="form-group">
                            <label>Target Role *</label>
                            <input
                                type="text"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                placeholder="e.g., Software Engineer, Product Manager"
                            />
                        </div>

                        <div className="form-group">
                            <label>Company (optional)</label>
                            <input
                                type="text"
                                value={company}
                                onChange={(e) => setCompany(e.target.value)}
                                placeholder="e.g., Google, Amazon"
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label>Interview Type</label>
                                <select value={interviewType} onChange={(e) => setInterviewType(e.target.value)}>
                                    <option value="behavioral">Behavioral</option>
                                    <option value="technical">Technical</option>
                                    <option value="case">Case Study</option>
                                    <option value="mixed">Mixed</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Difficulty</label>
                                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                                    <option value="easy">Easy (Entry Level)</option>
                                    <option value="medium">Medium (Mid Level)</option>
                                    <option value="hard">Hard (Senior Level)</option>
                                </select>
                            </div>
                        </div>

                        <button
                            className="start-btn"
                            onClick={startInterview}
                            disabled={!role}
                        >
                            <Target size={20} />
                            Start Interview
                        </button>
                    </div>

                    <div className="tips-section">
                        <h3>💡 Tips for Success</h3>
                        <ul>
                            <li>Use the STAR method for behavioral questions</li>
                            <li>Be specific with examples from your experience</li>
                            <li>Take your time to think before answering</li>
                            <li>Ask clarifying questions when needed</li>
                        </ul>
                    </div>
                </div>
            ) : (
                <div className="interview-session">
                    <div className="session-header">
                        <div className="session-info">
                            <h2>{role} Interview</h2>
                            <span className="badge">{company || 'Practice Session'}</span>
                            <span className="badge badge-outline">{interviewType}</span>
                        </div>
                        <div className="session-actions">
                            <button
                                className="action-btn"
                                onClick={toggleVoice}
                                title={isSpeaking ? 'Stop speaking' : 'Read aloud'}
                            >
                                {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
                            </button>
                            <button
                                className="action-btn danger"
                                onClick={resetInterview}
                                title="End interview"
                            >
                                <RefreshCw size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="chat-container" ref={chatRef}>
                        {messages.map((msg, index) => (
                            <div key={index} className={`message ${msg.role}`}>
                                <div className="message-avatar">
                                    {msg.role === 'interviewer' ? '🤖' : '👤'}
                                </div>
                                <div className="message-content">
                                    <div className="message-role">
                                        {msg.role === 'interviewer' ? 'Interviewer' : 'You'}
                                    </div>
                                    <p>{msg.content}</p>
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="message interviewer">
                                <div className="message-avatar">🤖</div>
                                <div className="message-content">
                                    <div className="typing-indicator">
                                        <span></span><span></span><span></span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="input-container">
                        <textarea
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            placeholder="Type your answer..."
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault()
                                    sendMessage()
                                }
                            }}
                            rows={3}
                        />
                        <button
                            className="send-btn"
                            onClick={sendMessage}
                            disabled={!userInput.trim() || loading}
                        >
                            <Send size={20} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default InterviewPrepPage
