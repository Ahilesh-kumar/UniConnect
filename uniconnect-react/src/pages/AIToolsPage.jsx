import { useState, useEffect } from 'react'
import { Bot, FileText, Mic, Brain, Sparkles, Send, RefreshCw, Download, CheckCircle, History, Trash2, Clock, ChevronDown, ChevronUp, BookOpen } from 'lucide-react'
import './AIToolsPage.css'

function AIToolsPage() {
    const [activeTab, setActiveTab] = useState('resume')
    const [resumeText, setResumeText] = useState('')
    const [analysisResult, setAnalysisResult] = useState(null)
    const [isAnalyzing, setIsAnalyzing] = useState(false)
    const [interviewType, setInterviewType] = useState('behavioral')
    const [currentQuestion, setCurrentQuestion] = useState(null)
    const [userAnswer, setUserAnswer] = useState('')
    const [feedback, setFeedback] = useState(null)

    // Chat history state
    const [chatHistory, setChatHistory] = useState([])
    const [showHistory, setShowHistory] = useState(false)
    const [expandedHistoryItem, setExpandedHistoryItem] = useState(null)

    // Load history from localStorage
    useEffect(() => {
        const savedHistory = localStorage.getItem('aiInterviewHistory')
        if (savedHistory) {
            setChatHistory(JSON.parse(savedHistory))
        }
    }, [])

    // Save history to localStorage
    useEffect(() => {
        if (chatHistory.length > 0) {
            localStorage.setItem('aiInterviewHistory', JSON.stringify(chatHistory))
        }
    }, [chatHistory])

    // Add to history after feedback
    const addToHistory = (question, answer, feedbackData, type) => {
        const historyItem = {
            id: Date.now(),
            question,
            answer,
            feedback: feedbackData,
            type,
            timestamp: new Date().toISOString()
        }
        setChatHistory(prev => [historyItem, ...prev].slice(0, 50)) // Keep last 50
    }

    const clearHistory = () => {
        setChatHistory([])
        localStorage.removeItem('aiInterviewHistory')
    }

    const formatHistoryDate = (dateStr) => {
        const date = new Date(dateStr)
        const now = new Date()
        const diff = now - date
        const hours = Math.floor(diff / 3600000)
        const days = Math.floor(diff / 86400000)
        if (hours < 1) return 'Just now'
        if (hours < 24) return `${hours}h ago`
        if (days < 7) return `${days}d ago`
        return date.toLocaleDateString()
    }

    const interviewQuestions = {
        behavioral: [
            "Tell me about a time you had to work with a difficult team member.",
            "Describe a situation where you had to meet a tight deadline.",
            "Give an example of a goal you set and how you achieved it.",
            "Tell me about a time you failed and what you learned from it."
        ],
        technical: [
            "Explain the difference between REST and GraphQL.",
            "What is the time complexity of binary search?",
            "How would you design a URL shortening service?",
            "Explain the concept of database indexing."
        ],
        hr: [
            "Why do you want to work at our company?",
            "Where do you see yourself in 5 years?",
            "What are your greatest strengths and weaknesses?",
            "Why should we hire you?"
        ]
    }

    const [isListening, setIsListening] = useState(false)

    // Voice Recognition Logic
    const startListening = () => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
            const recognition = new SpeechRecognition()
            recognition.continuous = false
            recognition.interimResults = false
            recognition.lang = 'en-US'

            recognition.onstart = () => setIsListening(true)
            recognition.onend = () => setIsListening(false)
            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript
                setUserAnswer(prev => prev + (prev ? ' ' : '') + transcript)
            }
            recognition.start()
        } else {
            alert('Speech recognition not supported in this browser.')
        }
    }

    const analyzeResume = async () => {
        if (!resumeText.trim()) return
        setIsAnalyzing(true)

        // Local Analysis Logic (Enhancement)
        setTimeout(() => {
            const keywords = ['React', 'JavaScript', 'Python', 'Node.js', 'Teamwork', 'Leadership', 'SQL', 'Agile', 'Communication', 'Problem Solving']
            const foundKeywords = keywords.filter(k => resumeText.toLowerCase().includes(k.toLowerCase()))
            const score = Math.min(100, 50 + (foundKeywords.length * 5) + (resumeText.length > 500 ? 20 : 0))

            const strengths = []
            if (foundKeywords.length > 3) strengths.push('Good technical vocabulary')
            if (resumeText.length > 1000) strengths.push('Detailed experience description')
            if (resumeText.toLowerCase().includes('led') || resumeText.toLowerCase().includes('managed')) strengths.push('Leadership experience detected')

            const improvements = []
            if (foundKeywords.length < 5) improvements.push('Add more industry keywords (e.g., React, SQL)')
            if (!resumeText.toLowerCase().includes('metric') && !resumeText.match(/\d+%/)) improvements.push('Include quantifiable metrics (e.g., "Improved efficiency by 20%")')

            setAnalysisResult({
                score: Math.round(score),
                strengths: strengths.length ? strengths : ['Clear formatting'],
                improvements: improvements.length ? improvements : ['Add more technical skills'],
                keywords: foundKeywords,
                atsScore: Math.round(score * 0.9)
            })
            setIsAnalyzing(false)
        }, 1500)
    }

    const startInterview = () => {
        const questions = interviewQuestions[interviewType]
        const randomQ = questions[Math.floor(Math.random() * questions.length)]
        setCurrentQuestion(randomQ)
        setUserAnswer('')
        setFeedback(null)
    }

    const submitAnswer = async () => {
        if (!userAnswer.trim()) return
        setIsAnalyzing(true)

        // Mock Feedback Logic
        setTimeout(() => {
            const lengthScore = Math.min(30, userAnswer.length / 10)
            const keywordScore = ['experience', 'situation', 'task', 'action', 'result', 'learned'].filter(k => userAnswer.toLowerCase().includes(k)).length * 10
            const finalScore = Math.min(100, 40 + lengthScore + keywordScore)

            const feedbackData = {
                score: Math.round(finalScore),
                strengths: ['Good articulation', 'Relevant terminology'],
                tips: ['Try using the STAR method (Situation, Task, Action, Result)', 'Be more specific about your role']
            }

            setFeedback(feedbackData)
            if (currentQuestion) {
                addToHistory(currentQuestion, userAnswer, feedbackData, interviewType)
            }
            setIsAnalyzing(false)
        }, 1500)
    }

    return (
        <div className="ai-tools-page">
            <div className="page-header">
                <h1><Bot size={28} /> AI Tools</h1>
                <p>Supercharge your career preparation with AI-powered tools</p>
            </div>

            {/* Tool Tabs */}
            <div className="tool-tabs">
                <button
                    className={`tool-tab ${activeTab === 'resume' ? 'active' : ''}`}
                    onClick={() => setActiveTab('resume')}
                >
                    <FileText size={20} />
                    Resume Analyzer
                </button>
                <button
                    className={`tool-tab ${activeTab === 'interview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('interview')}
                >
                    <Mic size={20} />
                    Interview Prep
                </button>
                <button
                    className={`tool-tab ${activeTab === 'history' ? 'active' : ''}`}
                    onClick={() => setActiveTab('history')}
                >
                    <History size={20} />
                    History
                    {chatHistory.length > 0 && <span className="history-count">{chatHistory.length}</span>}
                </button>
                <button
                    className={`tool-tab ${activeTab === 'skills' ? 'active' : ''}`}
                    onClick={() => setActiveTab('skills')}
                >
                    <Brain size={20} />
                    Skill Gap Analysis
                </button>
            </div>

            <div className="tool-content">
                {/* Resume Analyzer */}
                {activeTab === 'resume' && (
                    <div className="resume-analyzer">
                        <div className="analyzer-input">
                            <div className="input-header">
                                <h3><FileText size={20} /> Paste Your Resume</h3>
                                <span className="ai-badge"><Sparkles size={14} /> AI-Powered</span>
                            </div>
                            <textarea
                                value={resumeText}
                                onChange={(e) => setResumeText(e.target.value)}
                                placeholder="Paste your resume content here..."
                                className="resume-textarea"
                            />
                            <button
                                className="analyze-btn"
                                onClick={analyzeResume}
                                disabled={isAnalyzing || !resumeText.trim()}
                            >
                                {isAnalyzing ? (
                                    <>
                                        <RefreshCw size={18} className="spin" />
                                        Analyzing...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles size={18} />
                                        Analyze Resume
                                    </>
                                )}
                            </button>
                        </div>

                        {analysisResult && (
                            <div className="analysis-results">
                                <div className="score-card">
                                    <div className="score-circle">
                                        <svg viewBox="0 0 100 100">
                                            <circle className="score-bg" cx="50" cy="50" r="45" />
                                            <circle
                                                className="score-fill"
                                                cx="50" cy="50" r="45"
                                                strokeDasharray={`${analysisResult.score * 2.83} 283`}
                                            />
                                        </svg>
                                        <div className="score-text">
                                            <span className="score-value">{analysisResult.score}</span>
                                            <span className="score-label">Score</span>
                                        </div>
                                    </div>
                                    <div className="ats-score">
                                        <span className="ats-value">{analysisResult.atsScore}%</span>
                                        <span className="ats-label">ATS Compatible</span>
                                    </div>
                                </div>

                                <div className="feedback-sections">
                                    <div className="feedback-card strengths">
                                        <h4><CheckCircle size={18} /> Strengths</h4>
                                        <ul>
                                            {analysisResult.strengths.map((s, i) => (
                                                <li key={i}>{s}</li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="feedback-card improvements">
                                        <h4><Sparkles size={18} /> Improvements</h4>
                                        <ul>
                                            {analysisResult.improvements.map((s, i) => (
                                                <li key={i}>{s}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                <div className="keywords-section">
                                    <h4>Detected Keywords</h4>
                                    <div className="keyword-tags">
                                        {analysisResult.keywords.map((k, i) => (
                                            <span key={i} className="keyword-tag">{k}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Interview Prep */}
                {activeTab === 'interview' && (
                    <div className="interview-prep">
                        <div className="interview-types">
                            {['behavioral', 'technical', 'hr'].map(type => (
                                <button
                                    key={type}
                                    className={`type-btn ${interviewType === type ? 'active' : ''}`}
                                    onClick={() => { setInterviewType(type); setCurrentQuestion(null); setFeedback(null); }}
                                >
                                    {type.charAt(0).toUpperCase() + type.slice(1)}
                                </button>
                            ))}
                        </div>

                        {!currentQuestion ? (
                            <div className="start-section">
                                <div className="start-icon"><Sparkles size={48} /></div>
                                <h3>Ready for Practice?</h3>
                                <p>Get a random {interviewType} question and practice your answer</p>
                                <button className="start-btn" onClick={startInterview}>
                                    Start Practice
                                </button>
                            </div>
                        ) : (
                            <div className="question-section">
                                <div className="question-card">
                                    <span className="question-label">Question</span>
                                    <h3>{currentQuestion}</h3>
                                </div>

                                <div className="answer-section">
                                    <textarea
                                        value={userAnswer}
                                        onChange={(e) => setUserAnswer(e.target.value)}
                                        placeholder="Type your answer here or click the mic to speak..."
                                        className="answer-textarea"
                                    />
                                    <button
                                        className={`mic-btn ${isListening ? 'listening' : ''}`}
                                        onClick={startListening}
                                        title="Speak answer"
                                        style={{ position: 'absolute', right: '1rem', top: '1rem', background: 'transparent', border: 'none', color: isListening ? '#ef4444' : '#94a3b8', cursor: 'pointer' }}
                                    >
                                        <Mic size={20} className={isListening ? 'pulse' : ''} />
                                    </button>
                                    <div className="answer-actions">
                                        <button className="new-question-btn" onClick={startInterview}>
                                            <RefreshCw size={18} />
                                            New Question
                                        </button>
                                        <button
                                            className="submit-btn"
                                            onClick={submitAnswer}
                                            disabled={!userAnswer.trim()}
                                        >
                                            <Send size={18} />
                                            Get Feedback
                                        </button>
                                    </div>
                                </div>

                                {feedback && (
                                    <div className="feedback-result">
                                        <div className="feedback-score">
                                            <span className="fb-value">{feedback.score}</span>
                                            <span className="fb-label">Score</span>
                                        </div>
                                        <div className="feedback-details">
                                            <div className="fb-section">
                                                <h5><CheckCircle size={14} /> What you did well</h5>
                                                <ul>
                                                    {feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}
                                                </ul>
                                            </div>
                                            <div className="fb-section">
                                                <h5><Sparkles size={14} /> Tips to improve</h5>
                                                <ul>
                                                    {feedback.tips.map((t, i) => <li key={i}>{t}</li>)}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Chat History */}
                {activeTab === 'history' && (
                    <div className="history-section">
                        <div className="history-header">
                            <h3><History size={20} /> Interview Practice History</h3>
                            {chatHistory.length > 0 && (
                                <button className="clear-history-btn" onClick={clearHistory}>
                                    <Trash2 size={16} /> Clear All
                                </button>
                            )}
                        </div>

                        {chatHistory.length === 0 ? (
                            <div className="empty-history">
                                <Clock size={48} />
                                <h4>No practice history yet</h4>
                                <p>Start an interview practice session to see your history here</p>
                                <button className="start-practice-btn" onClick={() => setActiveTab('interview')}>
                                    <Mic size={18} /> Start Practice
                                </button>
                            </div>
                        ) : (
                            <div className="history-list">
                                {chatHistory.map(item => (
                                    <div key={item.id} className="history-item">
                                        <div
                                            className="history-item-header"
                                            onClick={() => setExpandedHistoryItem(expandedHistoryItem === item.id ? null : item.id)}
                                        >
                                            <div className="history-item-info">
                                                <span className={`type-badge ${item.type}`}>{item.type}</span>
                                                <span className="history-score">Score: {item.feedback.score}</span>
                                                <span className="history-time"><Clock size={14} /> {formatHistoryDate(item.timestamp)}</span>
                                            </div>
                                            <div className="history-expand">
                                                {expandedHistoryItem === item.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                                            </div>
                                        </div>
                                        <p className="history-question">{item.question}</p>

                                        {expandedHistoryItem === item.id && (
                                            <div className="history-details">
                                                <div className="history-answer">
                                                    <h5>Your Answer:</h5>
                                                    <p>{item.answer}</p>
                                                </div>
                                                <div className="history-feedback">
                                                    <div className="fb-column">
                                                        <h5><CheckCircle size={14} /> Strengths</h5>
                                                        <ul>
                                                            {item.feedback.strengths.map((s, i) => <li key={i}>{s}</li>)}
                                                        </ul>
                                                    </div>
                                                    <div className="fb-column">
                                                        <h5><Sparkles size={14} /> Tips</h5>
                                                        <ul>
                                                            {item.feedback.tips.map((t, i) => <li key={i}>{t}</li>)}
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Skill Gap Analysis */}
                {activeTab === 'skills' && (
                    <div className="skill-analysis">
                        <div className="target-role">
                            <h3>Target Role: Software Engineer</h3>
                            <p>Based on your profile and industry trends</p>
                        </div>

                        <div className="skills-comparison">
                            <div className="skill-row">
                                <span className="skill-name">JavaScript</span>
                                <div className="skill-bar">
                                    <div className="current-level" style={{ width: '85%' }}></div>
                                    <div className="required-marker" style={{ left: '80%' }}></div>
                                </div>
                                <span className="skill-status met">Met</span>
                            </div>
                            <div className="skill-row">
                                <span className="skill-name">React</span>
                                <div className="skill-bar">
                                    <div className="current-level" style={{ width: '70%' }}></div>
                                    <div className="required-marker" style={{ left: '75%' }}></div>
                                </div>
                                <span className="skill-status gap">+5%</span>
                            </div>
                            <div className="skill-row">
                                <span className="skill-name">System Design</span>
                                <div className="skill-bar">
                                    <div className="current-level" style={{ width: '40%' }}></div>
                                    <div className="required-marker" style={{ left: '70%' }}></div>
                                </div>
                                <span className="skill-status gap">+30%</span>
                            </div>
                            <div className="skill-row">
                                <span className="skill-name">Data Structures</span>
                                <div className="skill-bar">
                                    <div className="current-level" style={{ width: '75%' }}></div>
                                    <div className="required-marker" style={{ left: '80%' }}></div>
                                </div>
                                <span className="skill-status gap">+5%</span>
                            </div>
                        </div>

                        <div className="recommendations">
                            <h4><BookOpen size={18} /> Recommended Learning</h4>
                            <div className="rec-cards">
                                <div className="rec-card">
                                    <span className="rec-icon"><Sparkles size={24} /></span>
                                    <h5>System Design Primer</h5>
                                    <p>Free GitHub resource</p>
                                </div>
                                <div className="rec-card">
                                    <span className="rec-icon"><Brain size={24} /></span>
                                    <h5>LeetCode Premium</h5>
                                    <p>Practice algorithms</p>
                                </div>
                                <div className="rec-card">
                                    <span className="rec-icon"><FileText size={24} /></span>
                                    <h5>React Documentation</h5>
                                    <p>Official docs</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default AIToolsPage
