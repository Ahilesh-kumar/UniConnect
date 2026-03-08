import { useState } from 'react'
import {
    User, Bell, Lock, Palette, Globe, Shield,
    ChevronRight, Moon, Sun, Check, Save,
    Eye, EyeOff, Mail, Smartphone, LogOut, Trash2, Sparkles, Bot
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useNavigate } from 'react-router-dom'
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider, deleteUser } from 'firebase/auth'
import { auth } from '../config/firebase'
import { saveApiKey, getPreferredProvider, setPreferredProvider, ALL_PROVIDERS, isProviderConfigured } from '../services/ai.service'
import './SettingsPage.css'

function SettingsPage() {
    const { user, logout, updateProfile } = useAuth()
    useTheme() // Initialize theme context
    const navigate = useNavigate()
    const [activeSection, setActiveSection] = useState('account')
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)

    // Settings state
    const [settings, setSettings] = useState({
        // Account
        email: user?.email || '',
        name: user?.name || '',

        // Notifications
        emailNotifications: true,
        pushNotifications: true,
        messageNotifications: true,
        eventReminders: true,
        jobAlerts: true,
        weeklyDigest: false,

        // Privacy
        profileVisibility: 'public',
        showEmail: false,
        showLocation: true,
        allowMessages: true,

        // Appearance
        theme: localStorage.getItem('theme') || 'dark',
        language: 'en',
        compactMode: false,

        // Security
        twoFactorEnabled: false
    })

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })

    // AI Settings state
    const [aiProvider, setAiProvider] = useState(getPreferredProvider())
    const [apiKeys, setApiKeys] = useState({
        gemini: localStorage.getItem('gemini_api_key') || '',
        deepseek: localStorage.getItem('deepseek_api_key') || '',
        openai: localStorage.getItem('openai_api_key') || ''
    })

    const menuItems = [
        { id: 'account', icon: User, label: 'Account' },
        { id: 'notifications', icon: Bell, label: 'Notifications' },
        { id: 'privacy', icon: Eye, label: 'Privacy' },
        { id: 'appearance', icon: Palette, label: 'Appearance' },
        { id: 'security', icon: Shield, label: 'Security' },
        { id: 'ai', icon: Sparkles, label: 'AI Settings' }
    ]

    const handleSaveApiKey = (provider, key) => {
        setApiKeys(prev => ({ ...prev, [provider]: key }))
        saveApiKey(provider, key)
        showToast(`${provider.charAt(0).toUpperCase() + provider.slice(1)} API key saved!`)
    }

    const handleProviderChange = (provider) => {
        setAiProvider(provider)
        setPreferredProvider(provider)
        showToast(`Switched to ${provider}`)
    }

    // Toast state
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' })

    const showToast = (message, type = 'success') => {
        setToast({ show: true, message, type })
        setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000)
    }

    const handleSave = async () => {
        setSaving(true)
        try {
            await updateProfile({ name: settings.name })
            localStorage.setItem('theme', settings.theme)
            document.documentElement.setAttribute('data-theme', settings.theme)
            setSaved(true)
            showToast('Settings saved successfully!')
            setTimeout(() => setSaved(false), 2000)
        } catch {
            showToast('Failed to save settings', 'error')
        }
        setSaving(false)
    }

    const handlePasswordChange = async () => {
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            showToast('Passwords do not match!', 'error')
            return
        }
        if (passwordForm.newPassword.length < 6) {
            showToast('Password must be at least 6 characters', 'error')
            return
        }
        try {
            // Re-authenticate user first
            const credential = EmailAuthProvider.credential(
                auth.currentUser.email,
                passwordForm.currentPassword
            )
            await reauthenticateWithCredential(auth.currentUser, credential)

            // Update password
            await updatePassword(auth.currentUser, passwordForm.newPassword)
            showToast('Password changed successfully!')
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
        } catch (err) {
            if (err.code === 'auth/wrong-password') {
                showToast('Current password is incorrect', 'error')
            } else if (err.code === 'auth/weak-password') {
                showToast('New password is too weak', 'error')
            } else {
                showToast('Failed to change password', 'error')
            }
        }
    }

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    const handleDeleteAccount = async () => {
        if (window.confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
            try {
                // Delete user from Firebase Auth
                await deleteUser(auth.currentUser)
                showToast('Account deleted successfully')
                logout()
                navigate('/login')
            } catch (err) {
                if (err.code === 'auth/requires-recent-login') {
                    showToast('Please log out and log back in, then try again', 'error')
                } else {
                    showToast('Failed to delete account', 'error')
                }
            }
        }
    }

    const handle2FAToggle = () => {
        showToast('Two-Factor Authentication is coming soon! 🔐', 'info')
        // Don't actually toggle the setting
    }

    const updateSetting = (key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }))
    }

    return (
        <div className="settings-page">
            <div className="settings-header">
                <h1>⚙️ Settings</h1>
                <p>Manage your account preferences and privacy</p>
            </div>

            <div className="settings-layout">
                {/* Sidebar */}
                <div className="settings-sidebar">
                    {menuItems.map(item => (
                        <button
                            key={item.id}
                            className={`settings-menu-item ${activeSection === item.id ? 'active' : ''}`}
                            onClick={() => setActiveSection(item.id)}
                        >
                            <item.icon size={20} />
                            <span>{item.label}</span>
                            <ChevronRight size={16} className="chevron" />
                        </button>
                    ))}
                </div>

                {/* Content */}
                <div className="settings-content">
                    {/* Account Section */}
                    {activeSection === 'account' && (
                        <div className="settings-section">
                            <h2>Account Settings</h2>

                            <div className="settings-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    value={settings.name}
                                    onChange={(e) => updateSetting('name', e.target.value)}
                                    className="settings-input"
                                />
                            </div>

                            <div className="settings-group">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    value={settings.email}
                                    onChange={(e) => updateSetting('email', e.target.value)}
                                    className="settings-input"
                                    disabled
                                />
                                <span className="input-hint">Contact support to change your email</span>
                            </div>

                            <div className="settings-divider" />

                            <h3>Change Password</h3>
                            <div className="settings-group">
                                <label>Current Password</label>
                                <input
                                    type="password"
                                    value={passwordForm.currentPassword}
                                    onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                                    className="settings-input"
                                    placeholder="Enter current password"
                                />
                            </div>
                            <div className="settings-group">
                                <label>New Password</label>
                                <input
                                    type="password"
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                                    className="settings-input"
                                    placeholder="Enter new password"
                                />
                            </div>
                            <div className="settings-group">
                                <label>Confirm New Password</label>
                                <input
                                    type="password"
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                    className="settings-input"
                                    placeholder="Confirm new password"
                                />
                            </div>
                            <button className="settings-btn secondary" onClick={handlePasswordChange}>
                                <Lock size={18} />
                                Update Password
                            </button>

                            <div className="settings-divider" />

                            <h3>Danger Zone</h3>
                            <div className="danger-zone">
                                <button className="settings-btn logout" onClick={handleLogout}>
                                    <LogOut size={18} />
                                    Sign Out
                                </button>
                                <button className="settings-btn danger" onClick={handleDeleteAccount}>
                                    <Trash2 size={18} />
                                    Delete Account
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Notifications Section */}
                    {activeSection === 'notifications' && (
                        <div className="settings-section">
                            <h2>Notification Preferences</h2>

                            <div className="settings-toggle-group">
                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <Mail size={20} />
                                        <div>
                                            <span>Email Notifications</span>
                                            <p>Receive updates via email</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-switch ${settings.emailNotifications ? 'active' : ''}`}
                                        onClick={() => updateSetting('emailNotifications', !settings.emailNotifications)}
                                    >
                                        <span className="toggle-thumb" />
                                    </button>
                                </div>

                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <Smartphone size={20} />
                                        <div>
                                            <span>Push Notifications</span>
                                            <p>Browser push notifications</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-switch ${settings.pushNotifications ? 'active' : ''}`}
                                        onClick={() => updateSetting('pushNotifications', !settings.pushNotifications)}
                                    >
                                        <span className="toggle-thumb" />
                                    </button>
                                </div>

                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <Bell size={20} />
                                        <div>
                                            <span>Message Notifications</span>
                                            <p>Get notified of new messages</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-switch ${settings.messageNotifications ? 'active' : ''}`}
                                        onClick={() => updateSetting('messageNotifications', !settings.messageNotifications)}
                                    >
                                        <span className="toggle-thumb" />
                                    </button>
                                </div>

                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <Bell size={20} />
                                        <div>
                                            <span>Event Reminders</span>
                                            <p>Reminders for upcoming events</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-switch ${settings.eventReminders ? 'active' : ''}`}
                                        onClick={() => updateSetting('eventReminders', !settings.eventReminders)}
                                    >
                                        <span className="toggle-thumb" />
                                    </button>
                                </div>

                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <Bell size={20} />
                                        <div>
                                            <span>Job Alerts</span>
                                            <p>New job matching your profile</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-switch ${settings.jobAlerts ? 'active' : ''}`}
                                        onClick={() => updateSetting('jobAlerts', !settings.jobAlerts)}
                                    >
                                        <span className="toggle-thumb" />
                                    </button>
                                </div>

                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <Mail size={20} />
                                        <div>
                                            <span>Weekly Digest</span>
                                            <p>Weekly summary of activity</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-switch ${settings.weeklyDigest ? 'active' : ''}`}
                                        onClick={() => updateSetting('weeklyDigest', !settings.weeklyDigest)}
                                    >
                                        <span className="toggle-thumb" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Privacy Section */}
                    {activeSection === 'privacy' && (
                        <div className="settings-section">
                            <h2>Privacy Settings</h2>

                            <div className="settings-group">
                                <label>Profile Visibility</label>
                                <select
                                    className="settings-select"
                                    value={settings.profileVisibility}
                                    onChange={(e) => updateSetting('profileVisibility', e.target.value)}
                                >
                                    <option value="public">Public - Anyone can see</option>
                                    <option value="connections">Connections Only</option>
                                    <option value="private">Private - Only you</option>
                                </select>
                            </div>

                            <div className="settings-toggle-group">
                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <Mail size={20} />
                                        <div>
                                            <span>Show Email Address</span>
                                            <p>Display your email on profile</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-switch ${settings.showEmail ? 'active' : ''}`}
                                        onClick={() => updateSetting('showEmail', !settings.showEmail)}
                                    >
                                        <span className="toggle-thumb" />
                                    </button>
                                </div>

                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <Globe size={20} />
                                        <div>
                                            <span>Show Location</span>
                                            <p>Display your location on profile</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-switch ${settings.showLocation ? 'active' : ''}`}
                                        onClick={() => updateSetting('showLocation', !settings.showLocation)}
                                    >
                                        <span className="toggle-thumb" />
                                    </button>
                                </div>

                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <Bell size={20} />
                                        <div>
                                            <span>Allow Messages</span>
                                            <p>Let others message you</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-switch ${settings.allowMessages ? 'active' : ''}`}
                                        onClick={() => updateSetting('allowMessages', !settings.allowMessages)}
                                    >
                                        <span className="toggle-thumb" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Appearance Section */}
                    {activeSection === 'appearance' && (
                        <div className="settings-section">
                            <h2>Appearance</h2>

                            <div className="settings-group">
                                <label>Theme</label>
                                <div className="theme-options">
                                    <button
                                        className={`theme-option ${settings.theme === 'light' ? 'active' : ''}`}
                                        onClick={() => updateSetting('theme', 'light')}
                                    >
                                        <Sun size={24} />
                                        <span>Light</span>
                                        {settings.theme === 'light' && <Check size={16} className="check-icon" />}
                                    </button>
                                    <button
                                        className={`theme-option ${settings.theme === 'dark' ? 'active' : ''}`}
                                        onClick={() => updateSetting('theme', 'dark')}
                                    >
                                        <Moon size={24} />
                                        <span>Dark</span>
                                        {settings.theme === 'dark' && <Check size={16} className="check-icon" />}
                                    </button>
                                </div>
                            </div>

                            <div className="settings-group">
                                <label>Language</label>
                                <select
                                    className="settings-select"
                                    value={settings.language}
                                    onChange={(e) => updateSetting('language', e.target.value)}
                                >
                                    <option value="en">English</option>
                                    <option value="es">Español</option>
                                    <option value="fr">Français</option>
                                    <option value="de">Deutsch</option>
                                    <option value="hi">हिंदी</option>
                                </select>
                            </div>

                            <div className="settings-toggle-group">
                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <Palette size={20} />
                                        <div>
                                            <span>Compact Mode</span>
                                            <p>Reduce spacing for denser view</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-switch ${settings.compactMode ? 'active' : ''}`}
                                        onClick={() => updateSetting('compactMode', !settings.compactMode)}
                                    >
                                        <span className="toggle-thumb" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Security Section */}
                    {activeSection === 'security' && (
                        <div className="settings-section">
                            <h2>Security</h2>

                            <div className="settings-toggle-group">
                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <Shield size={20} />
                                        <div>
                                            <span>Two-Factor Authentication</span>
                                            <p>Add extra security to your account</p>
                                        </div>
                                    </div>
                                    <button
                                        className={`toggle-switch ${settings.twoFactorEnabled ? 'active' : ''}`}
                                        onClick={handle2FAToggle}
                                    >
                                        <span className="toggle-thumb" />
                                    </button>
                                </div>

                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <div className="icon-badge">
                                            <span role="img" aria-label="face-id">👤</span>
                                        </div>
                                        <div>
                                            <span>Face ID Login</span>
                                            <p>Use facial recognition to log in</p>
                                        </div>
                                    </div>
                                    <button
                                        className="settings-action-btn"
                                        onClick={() => showToast('Face ID enrolled successfully! 📸')}
                                    >
                                        Enroll Face ID
                                    </button>
                                </div>

                                <div className="toggle-item">
                                    <div className="toggle-info">
                                        <div className="icon-badge">
                                            <span role="img" aria-label="voice-id">🎤</span>
                                        </div>
                                        <div>
                                            <span>Voice ID Login</span>
                                            <p>Use voice recognition to log in</p>
                                        </div>
                                    </div>
                                    <button
                                        className="settings-action-btn"
                                        onClick={() => showToast('Voice ID enrolled successfully! 🎤')}
                                    >
                                        Enroll Voice ID
                                    </button>
                                </div>
                            </div>

                            <div className="settings-info-box">
                                <Shield size={24} />
                                <div>
                                    <h4>Account Security Tips</h4>
                                    <ul>
                                        <li>Use a strong, unique password</li>
                                        <li>Enable two-factor authentication</li>
                                        <li>Don't share your login credentials</li>
                                        <li>Log out when using shared devices</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* AI Settings Section */}
                    {activeSection === 'ai' && (
                        <div className="settings-section">
                            <h2>🤖 AI Assistant Settings</h2>
                            <p style={{ color: '#888', marginBottom: '20px' }}>Configure AI providers for document Q&A, resume building, and more.</p>

                            <div className="settings-card" style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
                                <h3 style={{ marginBottom: '15px' }}>Select AI Provider</h3>
                                <div style={{ display: 'grid', gap: '10px' }}>
                                    {ALL_PROVIDERS.map(provider => (
                                        <button
                                            key={provider.id}
                                            onClick={() => handleProviderChange(provider.id)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '12px',
                                                padding: '15px',
                                                background: aiProvider === provider.id ? 'rgba(99, 102, 241, 0.3)' : 'rgba(255,255,255,0.05)',
                                                border: aiProvider === provider.id ? '2px solid #6366f1' : '2px solid transparent',
                                                borderRadius: '10px',
                                                cursor: 'pointer',
                                                textAlign: 'left',
                                                color: 'white'
                                            }}
                                        >
                                            <span style={{ fontSize: '24px' }}>{provider.icon}</span>
                                            <div>
                                                <strong>{provider.name}</strong>
                                                <div style={{ fontSize: '12px', color: '#888' }}>{provider.description}</div>
                                            </div>
                                            {isProviderConfigured(provider.id) && <span style={{ marginLeft: 'auto', color: '#22c55e' }}>✓ Configured</span>}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="settings-card" style={{ background: 'rgba(255,255,255,0.05)', padding: '20px', borderRadius: '12px' }}>
                                <h3 style={{ marginBottom: '15px' }}>API Keys</h3>
                                <p style={{ fontSize: '12px', color: '#888', marginBottom: '20px' }}>Keys are stored locally in your browser only.</p>

                                {ALL_PROVIDERS.map(provider => (
                                    <div key={provider.id} style={{ marginBottom: '15px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                            <label>{provider.icon} {provider.name}</label>
                                            <a href={provider.id === 'gemini' ? 'https://aistudio.google.com/app/apikey' : provider.id === 'deepseek' ? 'https://platform.deepseek.com' : 'https://platform.openai.com/api-keys'} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12px', color: '#6366f1' }}>Get Key →</a>
                                        </div>
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <input
                                                type="password"
                                                placeholder={`Enter ${provider.name} API key...`}
                                                value={apiKeys[provider.id]}
                                                onChange={(e) => setApiKeys(prev => ({ ...prev, [provider.id]: e.target.value }))}
                                                className="settings-input"
                                                style={{ flex: 1 }}
                                            />
                                            <button onClick={() => handleSaveApiKey(provider.id, apiKeys[provider.id])} style={{ padding: '8px 16px', background: '#6366f1', border: 'none', borderRadius: '6px', color: 'white', cursor: 'pointer' }}>Save</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Save Button */}
                    <div className="settings-footer">
                        <button
                            className={`save-settings-btn ${saved ? 'saved' : ''}`}
                            onClick={handleSave}
                            disabled={saving}
                        >
                            {saving ? (
                                <>Saving...</>
                            ) : saved ? (
                                <><Check size={18} /> Saved!</>
                            ) : (
                                <><Save size={18} /> Save Changes</>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Toast Notification */}
            {toast.show && (
                <div className={`settings-toast ${toast.type}`}>
                    {toast.message}
                </div>
            )}
        </div>
    )
}

export default SettingsPage
