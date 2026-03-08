import { useState, useRef, useEffect } from 'react'
import { Mic, MicOff, User, Key } from 'lucide-react'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../config/firebase'
import './VoiceListener.css'

const VoiceListener = ({ onLoginSuccess, onClose }) => {
    const [isListening, setIsListening] = useState(true)
    const [status, setStatus] = useState('listening')
    const [message, setMessage] = useState('Say "Hey UniConnect" to login')
    const [transcript, setTranscript] = useState('')
    const [audioLevel, setAudioLevel] = useState(0)
    const [matchedUser, setMatchedUser] = useState(null)
    const [showPasswordForm, setShowPasswordForm] = useState(false)
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [showSuccess, setShowSuccess] = useState(false)

    const recognitionRef = useRef(null)
    const audioContextRef = useRef(null)
    const analyserRef = useRef(null)
    const animationRef = useRef(null)

    // Demo users for voice matching (stored locally)
    const getDemoUsers = () => {
        const stored = localStorage.getItem('voiceEnrolledUsers')
        if (stored) return JSON.parse(stored)
        return [
            { id: 1, name: 'Demo Student', email: 'student@test.com', role: 'student' },
            { id: 2, name: 'Demo Teacher', email: 'teacher@test.com', role: 'teacher' },
            { id: 3, name: 'Demo Alumni', email: 'alumni@test.com', role: 'alumni' }
        ]
    }

    // Initialize speech recognition
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition

        if (!SpeechRecognition) {
            setMessage('Speech recognition not supported')
            setStatus('error')
            return
        }

        const recognition = new SpeechRecognition()
        recognition.continuous = true
        recognition.interimResults = true
        recognition.lang = 'en-US'

        recognition.onresult = (event) => {
            const last = event.results.length - 1
            const text = event.results[last][0].transcript.toLowerCase()
            setTranscript(text)

            // Check for wake word
            if (text.includes('hey uniconnect') ||
                text.includes('hello uniconnect') ||
                text.includes('hi uniconnect') ||
                text.includes('hey you need connect') ||
                text.includes('hello you need connect')) {
                handleWakeWord(text)
            }
        }

        recognition.onerror = (event) => {
            // Ignore common non-critical errors
            if (event.error === 'no-speech' || event.error === 'aborted') {
                return
            }
            console.error('Speech error:', event.error)
        }

        recognition.onend = () => {
            // Only restart if still in listening mode
            if (isListening && status === 'listening') {
                setTimeout(() => {
                    try {
                        recognition.start()
                    } catch { /* ignore */ }
                }, 500) // Delay restart to avoid rapid restarts
            }
        }

        recognitionRef.current = recognition

        // Delay initial start to avoid conflicts
        const startTimer = setTimeout(() => {
            try {
                recognition.start()
            } catch { /* ignore */ }
        }, 300)

        // Setup audio analyzer for waveform
        setupAudioAnalyzer()

        return () => {
            clearTimeout(startTimer)
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop()
                } catch { /* ignore */ }
            }
            if (audioContextRef.current) {
                audioContextRef.current.close()
            }
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current)
            }
        }
    }, [])

    const setupAudioAnalyzer = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            const audioContext = new (window.AudioContext || window.webkitAudioContext)()
            const analyser = audioContext.createAnalyser()
            const source = audioContext.createMediaStreamSource(stream)

            analyser.fftSize = 256
            source.connect(analyser)

            audioContextRef.current = audioContext
            analyserRef.current = analyser

            // Start animation loop
            const updateLevel = () => {
                if (analyserRef.current) {
                    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
                    analyserRef.current.getByteFrequencyData(dataArray)
                    const avg = dataArray.reduce((a, b) => a + b) / dataArray.length
                    setAudioLevel(avg / 255)
                }
                animationRef.current = requestAnimationFrame(updateLevel)
            }
            updateLevel()
        } catch (err) {
            console.error('Audio analyzer error:', err)
        }
    }

    const handleWakeWord = async (_text) => {
        setStatus('verifying')
        setMessage('Voice detected! Verifying...')

        if (recognitionRef.current) {
            recognitionRef.current.stop()
        }
        setIsListening(false)

        // Local voice verification using demo users
        const demoUsers = getDemoUsers()

        // Simulate matching - in a real app, this would compare voice patterns
        // For demo, we match the first available user
        setTimeout(() => {
            if (demoUsers.length > 0) {
                const matchedDemoUser = demoUsers[0]
                setMatchedUser(matchedDemoUser)
                setStatus('matched')
                setMessage(`Welcome back, ${matchedDemoUser.name}!`)
                setShowPasswordForm(true)
            } else {
                setStatus('not_found')
                setMessage('No voice profiles found. Please enroll your voice first.')
            }
        }, 1500)
    }

    const handlePasswordSubmit = async (e) => {
        e.preventDefault()
        if (!matchedUser || !password) return

        setLoading(true)
        setError('')

        try {
            // Use Firebase Auth to verify credentials
            const userCredential = await signInWithEmailAndPassword(auth, matchedUser.email, password)
            const firebaseUser = userCredential.user

            setShowSuccess(true)
            setStatus('success')
            setMessage('Login successful!')

            // Save user info
            const userData = {
                id: firebaseUser.uid,
                email: firebaseUser.email,
                name: matchedUser.name,
                role: matchedUser.role
            }
            localStorage.setItem('user', JSON.stringify(userData))

            setTimeout(() => {
                onLoginSuccess?.(userData)
            }, 1500)
        } catch (err) {
            if (err.code === 'auth/wrong-password') {
                setError('Incorrect password')
            } else if (err.code === 'auth/user-not-found') {
                setError('User not found')
            } else {
                setError('Login failed. Please try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    const retryListening = () => {
        setStatus('listening')
        setMessage('Say "Hey UniConnect" to login')
        setTranscript('')
        setMatchedUser(null)
        setShowPasswordForm(false)
        setIsListening(true)

        if (recognitionRef.current) {
            try {
                recognitionRef.current.start()
            } catch { /* ignore */ }
        }
    }

    // Generate waveform bars
    const waveformBars = Array.from({ length: 20 }, (_, i) => {
        const baseHeight = 10 + Math.sin(Date.now() / 200 + i * 0.5) * 5
        const dynamicHeight = baseHeight + audioLevel * 40
        return dynamicHeight
    })

    return (
        <div className={`voice-listener-overlay ${showSuccess ? 'success' : ''}`}>
            <div className="voice-listener-modal">
                {onClose && (
                    <button className="voice-close-btn" onClick={onClose}>×</button>
                )}

                <div className="voice-icon-container">
                    {status === 'listening' && (
                        <div className={`mic-icon pulsing ${audioLevel > 0.1 ? 'active' : ''}`}>
                            <Mic size={48} />
                        </div>
                    )}
                    {status === 'verifying' && (
                        <div className="mic-icon verifying">
                            <div className="spinner"></div>
                        </div>
                    )}
                    {status === 'matched' && !showSuccess && (
                        <div className="user-avatar">
                            {matchedUser?.avatar ? (
                                <img src={matchedUser.avatar} alt="" />
                            ) : (
                                <User size={48} />
                            )}
                        </div>
                    )}
                    {status === 'success' && (
                        <div className="success-icon">
                            <svg viewBox="0 0 52 52">
                                <circle cx="26" cy="26" r="25" />
                                <path d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                            </svg>
                        </div>
                    )}
                    {status === 'not_found' && (
                        <div className="mic-icon error">
                            <MicOff size={48} />
                        </div>
                    )}
                </div>

                {/* Waveform visualizer */}
                {(status === 'listening' || status === 'verifying') && (
                    <div className="waveform-container">
                        {waveformBars.map((height, i) => (
                            <div key={i} className="waveform-bar" style={{ height: `${height}px`, animationDelay: `${i * 0.05}s` }} />
                        ))}
                    </div>
                )}

                <h3 className="voice-title">{message}</h3>

                {/* Transcript display */}
                {transcript && status === 'listening' && (
                    <div className="transcript-display">
                        <span className="transcript-label">Heard:</span>
                        <span className="transcript-text">"{transcript}"</span>
                    </div>
                )}

                {/* Password form */}
                {showPasswordForm && !showSuccess && (
                    <form className="password-form" onSubmit={handlePasswordSubmit}>
                        <div className="password-input-wrapper">
                            <Key size={20} />
                            <input
                                type="password"
                                placeholder="Enter password to confirm"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoFocus
                            />
                        </div>
                        {error && <div className="password-error">{error}</div>}
                        <button type="submit" disabled={loading || !password}>
                            {loading ? 'Verifying...' : 'Confirm Login'}
                        </button>
                    </form>
                )}

                {/* Retry button */}
                {(status === 'not_found' || status === 'error') && (
                    <button className="retry-btn" onClick={retryListening}>
                        <Mic size={18} />
                        Try Again
                    </button>
                )}

                {/* Success ripple */}
                {showSuccess && (
                    <div className="success-ripple">
                        <div className="ripple-ring"></div>
                        <div className="ripple-ring"></div>
                        <div className="ripple-ring"></div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default VoiceListener
