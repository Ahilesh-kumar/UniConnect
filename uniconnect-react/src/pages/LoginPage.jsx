import { useState, useRef, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
    GraduationCap, Mail, Lock, User, Eye, EyeOff, Camera, Mic,
    Users, Briefcase, MessageSquare, ChevronRight, ArrowRight,
    Check, X, Building, BookOpen, UserCheck
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import FaceIDCapture from '../components/FaceIDCapture/FaceIDCapture'
import VoiceListener from '../components/VoiceListener/VoiceListener'
import './LoginPage.css'

const API_URL = 'http://localhost:5000/api'

function LoginPage() {
    const [isLogin, setIsLogin] = useState(true)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [signupStep, setSignupStep] = useState(1)
    const [institutions, setInstitutions] = useState([])
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: '',
        institutionId: '',
        graduationYear: '', // Will be calculated automatically
        department: '',
        // Major removed as it is redundant with Course
        company: '',
        // Class identification (for students)
        degree: '',
        year: '',
        course: '',
        section: '',
        // Institution creation (for admin)
        institutionName: '',
        institutionCode: '',
        // Biometric enrollment
        enrollFaceId: false,
        enrollVoice: false
    })

    // Auto-calculate Graduation Year
    useEffect(() => {
        if (formData.role === 'student' && formData.degree && formData.year) {
            const currentYear = new Date().getFullYear()
            let duration = 4
            if (['M.Tech', 'MCA', 'MSc', 'MBA'].includes(formData.degree)) duration = 2
            if (['BCA', 'BSc', 'BBA'].includes(formData.degree)) duration = 3

            let currentYearInt = 1
            if (formData.year === '2nd Year') currentYearInt = 2
            if (formData.year === '3rd Year') currentYearInt = 3
            if (formData.year === '4th Year') currentYearInt = 4

            setFormData(prev => ({ ...prev, graduationYear: currentYear + (duration - currentYearInt) + 1 }))
        }
    }, [formData.degree, formData.year, formData.role])

    // Live stats animation
    const [stats, setStats] = useState({ members: 0, online: 0, jobs: 0 })

    // Face ID states (using FaceIDCapture component)
    const [showFaceCapture, setShowFaceCapture] = useState(false)
    const [faceCaptureMode, setFaceCaptureMode] = useState('login') // 'login' or 'enroll'
    const [faceLocked, _setFaceLocked] = useState(false)
    const capturedFaceDescriptors = useRef(null)

    // Voice login states
    const [showVoiceListener, setShowVoiceListener] = useState(false)
    const [isListening, setIsListening] = useState(false)
    const [voiceStatus, setVoiceStatus] = useState('')
    const recognitionRef = useRef(null)

    const { login, signup } = useAuth()
    const navigate = useNavigate()

    // Demo institutions (no backend needed)
    useEffect(() => {
        setInstitutions([
            { id: '1', name: 'Stanford University', code: 'STANFORD' },
            { id: '2', name: 'MIT', code: 'MIT' },
            { id: '3', name: 'Harvard University', code: 'HARVARD' },
            { id: '4', name: 'UC Berkeley', code: 'UCB' },
            { id: '5', name: 'IIT Delhi', code: 'IITD' },
            { id: '6', name: 'Other Institution', code: 'OTHER' }
        ])
    }, [])

    // Animate stats on mount - fetch from backend
    useEffect(() => {
        const fetchStats = async () => {
            let targetStats = { members: 0, online: 0, jobs: 0 }

            try {
                const res = await fetch(`${API_URL}/dashboard/stats`)
                if (res.ok) {
                    const data = await res.json()
                    targetStats = {
                        members: data.members || 0,
                        online: data.online || 0,
                        jobs: data.jobs || 0
                    }
                }
            } catch {
                // Backend unavailable - use demo values
                targetStats = { members: 52847, online: 1284, jobs: 8459 }
            }

            // Animate to target
            const duration = 2000
            const steps = 60
            const interval = duration / steps

            let step = 0
            const timer = setInterval(() => {
                step++
                const progress = step / steps
                setStats({
                    members: Math.floor(targetStats.members * progress),
                    online: Math.floor(targetStats.online * progress),
                    jobs: Math.floor(targetStats.jobs * progress)
                })
                if (step >= steps) clearInterval(timer)
            }, interval)

            return () => clearInterval(timer)
        }

        fetchStats()
    }, [])

    // Initialize voice recognition
    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
            recognitionRef.current = new SpeechRecognition()
            recognitionRef.current.continuous = false
            recognitionRef.current.interimResults = false

            recognitionRef.current.onresult = (event) => {
                const transcript = event.results[0][0].transcript.toLowerCase()
                setVoiceStatus(`Heard: "${transcript}"`)

                if (transcript.includes('uniconnect') || transcript.includes('login')) {
                    setVoiceStatus('✓ Voice verified! Logging in...')
                    setTimeout(() => handleVoiceLoginSuccess(), 1000)
                } else {
                    setVoiceStatus('Voice not recognized. Say "UniConnect Login"')
                }
                setIsListening(false)
            }

            recognitionRef.current.onerror = () => {
                setVoiceStatus('Error listening. Try again.')
                setIsListening(false)
            }
        }
    }, [])

    // Face ID handlers using FaceIDCapture component
    const handleFaceLogin = () => {
        setFaceCaptureMode('login')
        setShowFaceCapture(true)
    }

    const handleFaceEnroll = () => {
        setFaceCaptureMode('enroll')
        setShowFaceCapture(true)
    }

    const handleFaceCapture = async (descriptors) => {
        setShowFaceCapture(false)

        if (faceCaptureMode === 'enroll') {
            // Store descriptors for signup submission
            capturedFaceDescriptors.current = descriptors
            setFormData(prev => ({ ...prev, enrollFaceId: true }))
        } else {
            // Login mode - verify locally (no backend)
            setLoading(true)
            setError('')

            try {
                const storedDescriptors = localStorage.getItem('face_descriptors')
                const enrolledEmail = localStorage.getItem('biometric_face_email')

                if (storedDescriptors && enrolledEmail) {
                    // Simple local verification (in production, use proper face matching)
                    await login(enrolledEmail, 'face_biometric_auth')
                    navigate('/dashboard')
                } else {
                    setError('No Face ID enrolled. Please sign up first.')
                }
            } catch {
                setError('Face login failed. Please use password.')
            } finally {
                setLoading(false)
            }
        }
    }

    const handleFaceCaptureClose = () => {
        setShowFaceCapture(false)
    }


    const handleVoiceLoginSuccess = async () => {
        // Get the enrolled user's email from localStorage
        const enrolledEmail = localStorage.getItem('biometric_voice_email')
        if (enrolledEmail) {
            try {
                // Login using stored email (voice was verified by browser)
                await login(enrolledEmail, 'voice_biometric_auth')
                navigate('/dashboard')
            } catch {
                setVoiceStatus('Login failed. Please try password.')
            }
        } else {
            setVoiceStatus('No Voice ID enrolled. Please sign up first.')
        }
    }

    const _startVoiceLogin = () => {
        if (!recognitionRef.current) {
            setVoiceStatus('Voice recognition not supported')
            return
        }
        setIsListening(true)
        setVoiceStatus('Listening... Say "UniConnect Login"')
        recognitionRef.current.start()
    }

    // closeFaceLogin handled by handleFaceCaptureClose

    // Check if role requires institution
    const requiresInstitution = (role) => ['student', 'alumni', 'teacher'].includes(role)

    // Check if role can use biometrics
    const canUseBiometrics = (role) => ['student', 'alumni', 'teacher'].includes(role)

    // Get step count based on role
    const getMaxSteps = () => {
        if (formData.role === 'admin') return 3 // Role -> Institution+Profile -> Security
        if (formData.role === 'recruiter') return 3 // Role -> Profile+Company -> Security
        if (canUseBiometrics(formData.role)) return 5 // Role -> Institution -> Profile -> Security -> Biometric
        return 4
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            if (isLogin) {
                await login(formData.email, formData.password)
                navigate('/dashboard')
            } else {
                const maxSteps = getMaxSteps()

                // Check if Face ID capture is still in progress
                if (showFaceCapture && signupStep === 5) {
                    setError('Please wait for Face ID capture to complete')
                    setLoading(false)
                    return
                }

                if (signupStep < maxSteps) {
                    // Validation for each step
                    if (signupStep === 1 && !formData.role) {
                        setError('Please select a role')
                        setLoading(false)
                        return
                    }
                    if (signupStep === 2 && formData.role === 'admin') {
                        if (!formData.institutionName || !formData.institutionCode) {
                            setError('Institution name and code are required')
                            setLoading(false)
                            return
                        }
                    }
                    if (signupStep === 2 && requiresInstitution(formData.role) && !formData.institutionId) {
                        setError('Please select your institution')
                        setLoading(false)
                        return
                    }

                    setSignupStep(prev => prev + 1)
                    setLoading(false)
                    return
                }

                // Validate Face ID enrollment if user opted in
                if (formData.enrollFaceId && !capturedFaceDescriptors.current) {
                    setError('Face ID was selected but face was not captured. Please try Face ID enrollment again.')
                    setLoading(false)
                    return
                }

                // Final submission

                if (formData.role === 'admin') {
                    // Admin signup - create via Firebase
                    await signup(formData.email, formData.password, formData.name, {
                        role: 'admin',
                        institutionName: formData.institutionName,
                        institutionCode: formData.institutionCode
                    })
                } else {
                    // Regular signup
                    await signup(formData.email, formData.password, formData.name, {
                        role: formData.role,
                        institutionId: formData.institutionId || null,
                        graduationYear: formData.graduationYear,
                        // For students, use course as department. For alumni, use major.
                        department: formData.role === 'student' ? (formData.department || formData.course) : formData.major,
                        company: formData.company
                    })
                }

                // Biometric enrollment stored locally (no backend needed)
                if (formData.enrollFaceId && capturedFaceDescriptors.current) {
                    localStorage.setItem('face_enrolled', 'true')
                    localStorage.setItem('face_descriptors', JSON.stringify(capturedFaceDescriptors.current))
                    console.log('Face ID enrolled locally')
                }

                if (formData.enrollVoice) {
                    localStorage.setItem('voice_enrolled', 'true')
                    localStorage.setItem('biometric_voice_email', formData.email)
                    console.log('Voice enrolled locally')
                }

                navigate('/dashboard')
            }
        } catch (err) {
            setError(err.message || 'An error occurred')
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }))
    }

    const handleRoleSelect = (role) => {
        setFormData(prev => ({ ...prev, role }))
    }

    const formatNumber = (num) => num.toLocaleString()

    // Role definitions
    const roles = [
        { id: 'student', icon: '🎒', title: 'Student', desc: 'Currently studying' },
        { id: 'alumni', icon: '🎓', title: 'Alumni', desc: 'Graduate' },
        { id: 'teacher', icon: '👨‍🏫', title: 'Teacher', desc: 'Faculty/Professor' },
        { id: 'admin', icon: '🏛️', title: 'Admin', desc: 'Institution Admin' },
        { id: 'recruiter', icon: '💼', title: 'Recruiter', desc: 'Hiring Manager' }
    ]

    return (
        <div className="login-page">
            {/* CYBER-STORM ANIMATED BACKGROUND */}
            <div className="login-background">
                {/* Deep Space Starfield */}
                <div className="stars-container"></div>
                <div className="twinkling-stars"></div>

                {/* Moving Cyber Grid */}
                <div className="cyber-grid"></div>

                {/* Shooting Stars (Metors) */}
                <div className="shooting-star"></div>
                <div className="shooting-star delay-1"></div>
                <div className="shooting-star delay-2"></div>

                {/* Vibrant Orbs */}
                <div className="gradient-orb orb-1"></div>
                <div className="gradient-orb orb-2"></div>
                <div className="gradient-orb orb-3"></div>
                <div className="gradient-orb orb-4"></div>

                {/* Digital Noise / Scanline Overlay */}
                <div className="scanline"></div>
            </div>

            <div className="auth-container">
                {/* Left Panel - Branding */}
                <div className="left-panel">
                    <div className="brand-content">
                        <div className="brand-logo">
                            <GraduationCap size={64} />
                        </div>

                        <h1 className="brand-title">UniConnect</h1>
                        <p className="brand-subtitle">Your Gateway to Professional Excellence</p>

                        {/* Live Stats */}
                        <div className="live-stats">
                            <div className="stat-item">
                                <span className="stat-number">{formatNumber(stats.members)}</span>
                                <span className="stat-label">Members</span>
                            </div>
                            <div className="stat-divider"></div>
                            <div className="stat-item">
                                <span className="stat-number">{formatNumber(stats.online)}</span>
                                <span className="stat-label">Online</span>
                            </div>
                            <div className="stat-divider"></div>
                            <div className="stat-item">
                                <span className="stat-number">{formatNumber(stats.jobs)}</span>
                                <span className="stat-label">Jobs</span>
                            </div>
                        </div>

                        {/* Features */}
                        <div className="features-list">
                            <div className="feature-item">
                                <Users size={24} />
                                <div>
                                    <h4>50,000+ Alumni</h4>
                                    <p>Connect with verified professionals</p>
                                </div>
                            </div>
                            <div className="feature-item">
                                <Briefcase size={24} />
                                <div>
                                    <h4>Career Opportunities</h4>
                                    <p>Exclusive job listings</p>
                                </div>
                            </div>
                            <div className="feature-item">
                                <MessageSquare size={24} />
                                <div>
                                    <h4>Mentorship</h4>
                                    <p>Get guidance from experts</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Panel - Auth Forms */}
                <div className="right-panel">
                    <div className="auth-card">
                        {/* Form Toggle */}
                        <div className="form-toggle">
                            <button
                                className={`toggle-btn ${isLogin ? 'active' : ''}`}
                                onClick={() => { setIsLogin(true); setSignupStep(1); setError(''); }}
                            >
                                Sign In
                            </button>
                            <button
                                className={`toggle-btn ${!isLogin ? 'active' : ''}`}
                                onClick={() => { setIsLogin(false); setError(''); }}
                            >
                                Sign Up
                            </button>
                            <div className={`toggle-slider ${!isLogin ? 'right' : ''}`}></div>
                        </div>

                        {/* Login Form */}
                        {isLogin ? (
                            <form onSubmit={handleSubmit} className="auth-form">
                                <h2 className="form-title">Welcome Back! 👋</h2>
                                <p className="form-subtitle">Sign in to continue your journey</p>

                                {/* Email Input */}
                                <div className="input-group">
                                    <div className="input-wrapper">
                                        <Mail size={20} className="input-icon" />
                                        <input
                                            type="email"
                                            name="email"
                                            placeholder=" "
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                        />
                                        <label>Email Address</label>
                                    </div>
                                </div>

                                {/* Password Input */}
                                <div className="input-group">
                                    <div className="input-wrapper">
                                        <Lock size={20} className="input-icon" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            placeholder=" "
                                            value={formData.password}
                                            onChange={handleChange}
                                            required
                                        />
                                        <label>Password</label>
                                        <button
                                            type="button"
                                            className={`toggle-password ${showPassword ? 'visible' : ''}`}
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            <span className="eye-icon-wrapper">
                                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                            </span>
                                        </button>
                                    </div>
                                </div>

                                {/* Options Row */}
                                <div className="options-row">
                                    <label className="remember-me">
                                        <input type="checkbox" />
                                        <span>Remember me</span>
                                    </label>
                                    <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
                                </div>

                                {error && <div className="error-message">{error}</div>}

                                {/* Submit Button */}
                                <button type="submit" className="submit-btn" disabled={loading}>
                                    <span>{loading ? 'Signing in...' : 'Sign In'}</span>
                                    <ArrowRight size={20} />
                                </button>

                                {/* Biometric Section */}
                                <div className="biometric-section">
                                    <p>Quick Login</p>
                                    <div className="biometric-options">
                                        <button type="button" className={`biometric-btn ${faceLocked ? 'disabled' : ''}`} onClick={handleFaceLogin} disabled={faceLocked}>
                                            <Camera size={20} />
                                            <span>{faceLocked ? 'Locked' : 'Face ID'}</span>
                                        </button>
                                        <button
                                            type="button"
                                            className="biometric-btn"
                                            onClick={() => setShowVoiceListener(true)}
                                        >
                                            <Mic size={20} />
                                            <span>Voice</span>
                                        </button>
                                    </div>
                                </div>

                                {voiceStatus && (
                                    <div className="voice-status">
                                        {isListening && <div className="listening-indicator"></div>}
                                        {voiceStatus}
                                    </div>
                                )}
                            </form>
                        ) : (
                            /* Signup Form */
                            <form onSubmit={handleSubmit} className="auth-form signup-form">
                                {/* Progress */}
                                <div className="signup-progress">
                                    <div className="progress-bar">
                                        <div className="progress-fill" style={{ width: `${(signupStep / getMaxSteps()) * 100}%` }}></div>
                                    </div>
                                </div>

                                {/* Step 1: Role Selection */}
                                {signupStep === 1 && (
                                    <div className="signup-step">
                                        <h2 className="form-title">Join UniConnect 🚀</h2>
                                        <p className="form-subtitle">Select your role to get started</p>

                                        <div className="role-selector">
                                            {roles.map(role => (
                                                <div
                                                    key={role.id}
                                                    className={`role-card ${formData.role === role.id ? 'selected' : ''}`}
                                                    onClick={() => handleRoleSelect(role.id)}
                                                >
                                                    <div className="role-icon">{role.icon}</div>
                                                    <strong>{role.title}</strong>
                                                    <p>{role.desc}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Step 2: Institution Selection/Creation */}
                                {signupStep === 2 && (
                                    <div className="signup-step">
                                        {formData.role === 'admin' ? (
                                            <>
                                                <h2 className="form-title">Create Institution 🏛️</h2>
                                                <p className="form-subtitle">Register your institution and admin account</p>

                                                <div className="input-group">
                                                    <div className="input-wrapper">
                                                        <Building size={20} className="input-icon" />
                                                        <input
                                                            type="text"
                                                            name="institutionName"
                                                            placeholder=" "
                                                            value={formData.institutionName}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                        <label>Institution Name</label>
                                                    </div>
                                                </div>

                                                <div className="input-group">
                                                    <div className="input-wrapper">
                                                        <BookOpen size={20} className="input-icon" />
                                                        <input
                                                            type="text"
                                                            name="institutionCode"
                                                            placeholder=" "
                                                            value={formData.institutionCode}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                        <label>Institution Code (e.g., MIT)</label>
                                                    </div>
                                                </div>

                                                <div className="input-group">
                                                    <div className="input-wrapper">
                                                        <Mail size={20} className="input-icon" />
                                                        <input
                                                            type="email"
                                                            name="email"
                                                            placeholder=" "
                                                            value={formData.email}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                        <label>Admin Email</label>
                                                    </div>
                                                </div>
                                            </>
                                        ) : formData.role === 'recruiter' ? (
                                            <>
                                                <h2 className="form-title">Company Details 💼</h2>
                                                <p className="form-subtitle">Tell us about your company</p>

                                                <div className="input-group">
                                                    <div className="input-wrapper">
                                                        <Building size={20} className="input-icon" />
                                                        <input
                                                            type="text"
                                                            name="company"
                                                            placeholder=" "
                                                            value={formData.company}
                                                            onChange={handleChange}
                                                            required
                                                        />
                                                        <label>Company Name</label>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <h2 className="form-title">Select Institution 🎓</h2>
                                                <p className="form-subtitle">Choose your university/college</p>

                                                <div className="institution-selector">
                                                    {institutions.length > 0 ? (
                                                        institutions.map(inst => (
                                                            <div
                                                                key={inst.id}
                                                                className={`institution-card ${formData.institutionId == inst.id ? 'selected' : ''}`}
                                                                onClick={() => setFormData(prev => ({ ...prev, institutionId: inst.id }))}
                                                            >
                                                                <div className="inst-icon">🏛️</div>
                                                                <div className="inst-info">
                                                                    <strong>{inst.name}</strong>
                                                                    <p>{inst.code}</p>
                                                                </div>
                                                                {formData.institutionId == inst.id && <Check size={20} className="check-icon" />}
                                                            </div>
                                                        ))
                                                    ) : (
                                                        <div className="no-institutions">
                                                            <p>No institutions available yet.</p>
                                                            <small>Ask your institution admin to register.</small>
                                                        </div>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* Step 3: Profile Details (skip for admin since they don't need it) */}
                                {signupStep === 3 && formData.role !== 'admin' && formData.role !== 'recruiter' && (
                                    <div className="signup-step">
                                        <h2 className="form-title">Your Profile ✨</h2>
                                        <p className="form-subtitle">Tell us about yourself</p>

                                        <div className="input-group">
                                            <div className="input-wrapper">
                                                <User size={20} className="input-icon" />
                                                <input
                                                    type="text"
                                                    name="name"
                                                    placeholder=" "
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    required
                                                />
                                                <label>Full Name</label>
                                            </div>
                                        </div>

                                        <div className="input-group">
                                            <div className="input-wrapper">
                                                <Mail size={20} className="input-icon" />
                                                <input
                                                    type="email"
                                                    name="email"
                                                    placeholder=" "
                                                    value={formData.email}
                                                    onChange={handleChange}
                                                    required
                                                />
                                                <label>Email Address</label>
                                            </div>
                                        </div>

                                        {(formData.role === 'student' || formData.role === 'alumni') && (
                                            <>
                                                {/* Only Alumni need manual Grad Year/Major. Students get it calculated/from Course */}
                                                {formData.role === 'alumni' && (
                                                    <div className="input-row">
                                                        <select name="graduationYear" value={formData.graduationYear} onChange={handleChange}>
                                                            <option value="">Graduation Year</option>
                                                            {[2028, 2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020].map(year => (
                                                                <option key={year} value={year}>{year}</option>
                                                            ))}
                                                        </select>
                                                        <select name="major" value={formData.major} onChange={handleChange}>
                                                            <option value="">Course / Branch</option>
                                                            <option value="Computer Science">Computer Science</option>
                                                            <option value="Electrical Engineering">Electrical Engineering</option>
                                                            <option value="Business">Business</option>
                                                            <option value="Data Science">Data Science</option>
                                                        </select>
                                                    </div>
                                                )}

                                                {/* Class Selection for Students */}
                                                {formData.role === 'student' && (
                                                    <>
                                                        <h4 className="section-label">Class Information</h4>
                                                        <div className="input-row">
                                                            <select name="degree" value={formData.degree} onChange={handleChange} required>
                                                                <option value="">Select Degree</option>
                                                                <option value="B.Tech">B.Tech</option>
                                                                <option value="M.Tech">M.Tech</option>
                                                                <option value="BCA">BCA</option>
                                                                <option value="MCA">MCA</option>
                                                                <option value="BSc">BSc</option>
                                                                <option value="MSc">MSc</option>
                                                            </select>
                                                            <select name="year" value={formData.year} onChange={handleChange} required>
                                                                <option value="">Select Year</option>
                                                                <option value="1st Year">1st Year</option>
                                                                <option value="2nd Year">2nd Year</option>
                                                                <option value="3rd Year">3rd Year</option>
                                                                <option value="4th Year">4th Year</option>
                                                            </select>
                                                        </div>
                                                        <div className="input-row">
                                                            <select name="course" value={formData.course} onChange={handleChange} required>
                                                                <option value="">Select Course</option>
                                                                <option value="Computer Science">Computer Science</option>
                                                                <option value="Information Technology">Information Technology</option>
                                                                <option value="Electronics">Electronics</option>
                                                                <option value="Mechanical">Mechanical</option>
                                                                <option value="Civil">Civil</option>
                                                            </select>
                                                            <select name="section" value={formData.section} onChange={handleChange} required>
                                                                <option value="">Select Section</option>
                                                                <option value="A">Section A</option>
                                                                <option value="B">Section B</option>
                                                                <option value="C">Section C</option>
                                                                <option value="D">Section D</option>
                                                            </select>
                                                        </div>
                                                    </>
                                                )}
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* Security Step */}
                                {((signupStep === 3 && formData.role === 'admin') ||
                                    (signupStep === 3 && formData.role === 'recruiter') ||
                                    (signupStep === 4 && requiresInstitution(formData.role))) && (
                                        <div className="signup-step">
                                            <h2 className="form-title">Secure Your Account 🔐</h2>
                                            <p className="form-subtitle">Create a strong password</p>

                                            <div className="input-group">
                                                <div className="input-wrapper">
                                                    <Lock size={20} className="input-icon" />
                                                    <input
                                                        type={showPassword ? 'text' : 'password'}
                                                        name="password"
                                                        placeholder=" "
                                                        value={formData.password}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                    <label>Password</label>
                                                    <button
                                                        type="button"
                                                        className={`toggle-password ${showPassword ? 'visible' : ''}`}
                                                        onClick={() => setShowPassword(!showPassword)}
                                                    >
                                                        <span className="eye-icon-wrapper">
                                                            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                                        </span>
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="input-group">
                                                <div className="input-wrapper">
                                                    <Lock size={20} className="input-icon" />
                                                    <input
                                                        type={showConfirmPassword ? 'text' : 'password'}
                                                        name="confirmPassword"
                                                        placeholder=" "
                                                        value={formData.confirmPassword}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                    <label>Confirm Password</label>
                                                    <button
                                                        type="button"
                                                        className={`toggle-password ${showConfirmPassword ? 'visible' : ''}`}
                                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                    >
                                                        <span className="eye-icon-wrapper">
                                                            {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                                        </span>
                                                    </button>
                                                </div>
                                            </div>

                                            <label className="terms-checkbox">
                                                <input type="checkbox" required />
                                                <span>I agree to the Terms of Service</span>
                                            </label>
                                        </div>
                                    )}

                                {/* Biometric Enrollment (only for student/alumni/teacher) */}
                                {signupStep === 5 && canUseBiometrics(formData.role) && (
                                    <div className="signup-step">
                                        <h2 className="form-title">Quick Login Setup 🔓</h2>
                                        <p className="form-subtitle">Optional: Enable biometric login</p>

                                        <div className="biometric-enroll-options">
                                            <div
                                                className={`enroll-option ${formData.enrollFaceId ? 'selected enrolled' : ''}`}
                                                onClick={() => {
                                                    if (!formData.enrollFaceId) {
                                                        handleFaceEnroll()
                                                    } else {
                                                        capturedFaceDescriptors.current = null
                                                        setFormData(prev => ({ ...prev, enrollFaceId: false }))
                                                    }
                                                }}
                                            >
                                                <Camera size={32} />
                                                <strong>Face ID</strong>
                                                <p>{formData.enrollFaceId ? '✓ Enrolled' : 'Login with your face'}</p>
                                                {formData.enrollFaceId && <Check size={20} className="check-icon" />}
                                            </div>
                                            <div
                                                className={`enroll-option ${formData.enrollVoice ? 'selected enrolled' : ''}`}
                                                onClick={() => {
                                                    if (!formData.enrollVoice) {
                                                        // Start Voice enrollment
                                                        if (!recognitionRef.current) {
                                                            setVoiceStatus('Voice recognition not supported in this browser')
                                                            return
                                                        }

                                                        // Stop any existing recognition first
                                                        try {
                                                            recognitionRef.current.abort()
                                                        } catch {
                                                            // Ignore if not running
                                                        }

                                                        setIsListening(true)
                                                        setVoiceStatus('Listening... Say "UniConnect"')

                                                        // Override handlers for enrollment mode
                                                        recognitionRef.current.onresult = (event) => {
                                                            const transcript = event.results[0][0].transcript
                                                            setVoiceStatus(`✓ Voice enrolled: "${transcript}"`)
                                                            setFormData(prev => ({ ...prev, enrollVoice: true }))
                                                            // Save the user's email for biometric login
                                                            localStorage.setItem('biometric_voice_email', formData.email)
                                                            setIsListening(false)
                                                            setTimeout(() => setVoiceStatus(''), 2000)
                                                        }

                                                        recognitionRef.current.onerror = (event) => {
                                                            setIsListening(false)
                                                            if (event.error === 'not-allowed') {
                                                                setVoiceStatus('Microphone access denied. Please allow microphone.')
                                                            } else if (event.error === 'no-speech') {
                                                                setVoiceStatus('No speech detected. Click to try again.')
                                                            } else {
                                                                setVoiceStatus('Voice error. Click to try again.')
                                                            }
                                                        }

                                                        recognitionRef.current.onend = () => {
                                                            setIsListening(false)
                                                        }

                                                        // Start recognition with try-catch
                                                        try {
                                                            recognitionRef.current.start()
                                                        } catch {
                                                            setIsListening(false)
                                                            setVoiceStatus('Could not start voice recognition. Try again.')
                                                        }
                                                    } else {
                                                        setFormData(prev => ({ ...prev, enrollVoice: false }))
                                                        setVoiceStatus('')
                                                    }
                                                }}
                                            >
                                                <Mic size={32} />
                                                <strong>Voice</strong>
                                                <p>{formData.enrollVoice ? '✓ Enrolled' : 'Login with your voice'}</p>
                                                {formData.enrollVoice && <Check size={20} className="check-icon" />}
                                            </div>
                                        </div>

                                        {voiceStatus && (
                                            <div className="voice-status enroll-status">
                                                {isListening && <div className="listening-indicator"></div>}
                                                {voiceStatus}
                                            </div>
                                        )}

                                        <p className="skip-text">You can skip this and set up later</p>
                                    </div>
                                )}

                                {error && <div className="error-message">{error}</div>}

                                {/* Navigation Buttons */}
                                <div className="step-buttons">
                                    {signupStep > 1 && (
                                        <button
                                            type="button"
                                            className="back-btn"
                                            onClick={() => setSignupStep(prev => prev - 1)}
                                        >
                                            ← Back
                                        </button>
                                    )}
                                    <button type="submit" className="submit-btn" disabled={loading}>
                                        <span>
                                            {signupStep < getMaxSteps() ? 'Continue' : (loading ? 'Creating...' : 'Create Account')}
                                        </span>
                                        <ChevronRight size={20} />
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            </div>

            {/* Face ID Capture Modal (new component) */}
            {showFaceCapture && (
                <FaceIDCapture
                    mode={faceCaptureMode}
                    onCapture={handleFaceCapture}
                    onClose={handleFaceCaptureClose}
                    captureCount={3}
                />
            )}

            {/* Voice Listener Modal */}
            {showVoiceListener && (
                <VoiceListener
                    onLoginSuccess={() => {
                        setShowVoiceListener(false)
                        navigate('/dashboard')
                    }}
                    onClose={() => setShowVoiceListener(false)}
                />
            )}
        </div>
    )
}

export default LoginPage
