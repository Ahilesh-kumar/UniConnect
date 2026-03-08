import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft, Check, AlertCircle } from 'lucide-react'
import { sendPasswordResetEmail } from 'firebase/auth'
import { auth } from '../config/firebase'
import './ForgotPasswordPage.css'

function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            await sendPasswordResetEmail(auth, email)
            setSuccess(true)
        } catch (err) {
            // Handle Firebase errors
            switch (err.code) {
                case 'auth/user-not-found':
                    setError('No account found with this email')
                    break
                case 'auth/invalid-email':
                    setError('Invalid email address')
                    break
                case 'auth/too-many-requests':
                    setError('Too many attempts. Please try again later.')
                    break
                default:
                    setError('Failed to send reset email. Please try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="forgot-password-page">
            <div className="forgot-password-container">
                <Link to="/login" className="back-link">
                    <ArrowLeft size={20} />
                    Back to Login
                </Link>

                {!success ? (
                    <>
                        <div className="forgot-header">
                            <div className="forgot-icon">
                                <Mail size={32} />
                            </div>
                            <h1>Forgot Password?</h1>
                            <p>Enter your email and we'll send you a reset link</p>
                        </div>

                        <form onSubmit={handleSubmit} className="forgot-form">
                            <div className="input-group">
                                <Mail className="input-icon" size={20} />
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>

                            {error && (
                                <div className="error-message">
                                    <AlertCircle size={16} />
                                    {error}
                                </div>
                            )}

                            <button type="submit" className="submit-btn" disabled={loading}>
                                {loading ? 'Sending...' : 'Send Reset Link'}
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="success-state">
                        <div className="success-icon">
                            <Check size={32} />
                        </div>
                        <h2>Check Your Email</h2>
                        <p>We've sent a password reset link to <strong>{email}</strong></p>
                        <p className="email-note">Check your inbox and spam folder for the reset link from Firebase.</p>

                        <Link to="/login" className="back-to-login">
                            Back to Login
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ForgotPasswordPage
