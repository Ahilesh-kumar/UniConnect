import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { Lock, ArrowLeft, Check, AlertCircle, Eye, EyeOff } from 'lucide-react'
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth'
import { auth } from '../config/firebase'
import './ResetPasswordPage.css'

function ResetPasswordPage() {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    // Firebase uses 'oobCode' for password reset links
    const oobCode = searchParams.get('oobCode') || searchParams.get('token')

    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [validating, setValidating] = useState(true)
    const [tokenValid, setTokenValid] = useState(false)
    const [email, setEmail] = useState('')
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState('')

    // Validate token on mount using Firebase
    useEffect(() => {
        const validateToken = async () => {
            if (!oobCode) {
                setValidating(false)
                return
            }

            try {
                // Verify the password reset code and get the email
                const userEmail = await verifyPasswordResetCode(auth, oobCode)
                setTokenValid(true)
                setEmail(userEmail)
            } catch (err) {
                console.error('Token validation error:', err)
                setTokenValid(false)
            } finally {
                setValidating(false)
            }
        }

        validateToken()
    }, [oobCode])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (password !== confirmPassword) {
            setError('Passwords do not match')
            return
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters')
            return
        }

        setLoading(true)

        try {
            // Use Firebase to confirm password reset
            await confirmPasswordReset(auth, oobCode, password)
            setSuccess(true)
            setTimeout(() => navigate('/login'), 3000)
        } catch (err) {
            switch (err.code) {
                case 'auth/expired-action-code':
                    setError('Reset link has expired. Please request a new one.')
                    break
                case 'auth/invalid-action-code':
                    setError('Invalid reset link. Please request a new one.')
                    break
                case 'auth/weak-password':
                    setError('Password is too weak. Use at least 6 characters.')
                    break
                default:
                    setError('Failed to reset password. Please try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    if (validating) {
        return (
            <div className="reset-password-page">
                <div className="reset-password-container">
                    <div className="loading-state">
                        <div className="loader"></div>
                        <p>Validating reset link...</p>
                    </div>
                </div>
            </div>
        )
    }

    if (!oobCode || !tokenValid) {
        return (
            <div className="reset-password-page">
                <div className="reset-password-container">
                    <div className="invalid-token">
                        <AlertCircle size={48} className="error-icon" />
                        <h2>Invalid or Expired Link</h2>
                        <p>This password reset link is invalid or has expired.</p>
                        <Link to="/forgot-password" className="request-new-btn">
                            Request New Reset Link
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="reset-password-page">
            <div className="reset-password-container">
                <Link to="/login" className="back-link">
                    <ArrowLeft size={20} />
                    Back to Login
                </Link>

                {!success ? (
                    <>
                        <div className="reset-header">
                            <div className="reset-icon">
                                <Lock size={32} />
                            </div>
                            <h1>Reset Password</h1>
                            <p>Create a new password for <strong>{email}</strong></p>
                        </div>

                        <form onSubmit={handleSubmit} className="reset-form">
                            <div className="input-group">
                                <Lock className="input-icon" size={20} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="New Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>

                            <div className="input-group">
                                <Lock className="input-icon" size={20} />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Confirm New Password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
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
                                {loading ? 'Resetting...' : 'Reset Password'}
                            </button>
                        </form>
                    </>
                ) : (
                    <div className="success-state">
                        <div className="success-icon">
                            <Check size={32} />
                        </div>
                        <h2>Password Reset!</h2>
                        <p>Your password has been successfully reset.</p>
                        <p className="redirect-notice">Redirecting to login...</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ResetPasswordPage
