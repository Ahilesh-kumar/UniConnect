import { useState, useRef, useEffect } from 'react'
import { Camera, MapPin, Briefcase, GraduationCap, Mail, Calendar, Edit2, Plus, X, Save, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { usersAPI } from '../services/api'
import { uploadProfileImage } from '../services/firebase.service'
import './ProfilePage.css'

function ProfilePage() {
    const { user, updateProfile } = useAuth()
    const [isEditing, setIsEditing] = useState(false)
    const [showExpModal, setShowExpModal] = useState(false)
    const [showEduModal, setShowEduModal] = useState(false)
    const [editingExp, setEditingExp] = useState(null)
    const [editingEdu, setEditingEdu] = useState(null)
    const [toast, setToast] = useState(null)

    const avatarInputRef = useRef(null)
    const coverInputRef = useRef(null)

    const showToast = (message, type = 'info') => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3000)
    }

    // Initial state
    const [profile, setProfile] = useState({
        name: '',
        title: '',
        location: '',
        bio: '',
        email: '',
        graduationYear: new Date().getFullYear(),
        avatar: null,
        coverImage: null,
        skills: [],
        experience: [],
        education: []
    })
    const [loading, setLoading] = useState(true)

    // Load profile from API
    useEffect(() => {
        const fetchProfile = async () => {
            if (!user?.id) return
            try {
                const res = await usersAPI.getUser(user.id)
                const u = res.user
                setProfile({
                    name: u.name || '',
                    title: u.jobTitle || u.role || '', // Map jobTitle/role to title
                    location: u.location || '',
                    bio: u.bio || '',
                    email: u.email || '',
                    graduationYear: u.graduationYear || new Date().getFullYear(),
                    avatar: u.avatar || null,
                    coverImage: null, // Backend doesn't store cover yet
                    skills: u.skills || [],
                    experience: u.experience || [],
                    education: u.education || []
                })
            } catch (error) {
                console.error("Failed to fetch profile", error)
                showToast("Failed to load profile", "error")
            } finally {
                setLoading(false)
            }
        }
        fetchProfile()
    }, [user])

    // Experience form state
    const [expForm, setExpForm] = useState({ title: '', company: '', startDate: '', endDate: '', current: false, description: '', location: '' })
    // Education form state
    const [eduForm, setEduForm] = useState({ degree: '', school: '', startDate: '', endDate: '', fieldOfStudy: '' })

    const handleSave = async () => {
        try {
            await usersAPI.updateProfile({
                name: profile.name,
                avatar: profile.avatar,
                bio: profile.bio,
                location: profile.location,
                jobTitle: profile.title,
                skills: profile.skills
            })
            showToast('Profile saved successfully! ✓', 'success')
            setIsEditing(false)
        } catch (error) {
            console.error("Save profile error", error)
            showToast("Failed to save profile", "error")
        }
    }

    // ... (Avatar/Cover handlers remain same) ...

    // Experience handlers
    const openExpModal = (exp = null) => {
        if (exp) {
            setEditingExp(exp)
            setExpForm({
                title: exp.title,
                company: exp.company,
                startDate: exp.startDate ? exp.startDate.split('T')[0] : '',
                endDate: exp.endDate ? exp.endDate.split('T')[0] : '',
                current: exp.isCurrent,
                description: exp.description || '',
                location: exp.location || ''
            })
        } else {
            setEditingExp(null)
            setExpForm({ title: '', company: '', startDate: '', endDate: '', current: false, description: '', location: '' })
        }
        setShowExpModal(true)
    }

    const saveExperience = async () => {
        if (!expForm.title || !expForm.company) return

        try {
            const payload = {
                title: expForm.title,
                company: expForm.company,
                location: expForm.location,
                startDate: expForm.startDate || null,
                endDate: expForm.endDate || null,
                isCurrent: expForm.current,
                description: expForm.description
            }

            if (editingExp) {
                // Use proper PUT endpoint
                const res = await usersAPI.updateExperience(editingExp.id, payload)
                setProfile(prev => ({
                    ...prev,
                    experience: prev.experience.map(e => e.id === editingExp.id ? res.experience : e)
                }))
            } else {
                const res = await usersAPI.addExperience(payload)
                setProfile(prev => ({
                    ...prev,
                    experience: [...prev.experience, res.experience]
                }))
            }
            setShowExpModal(false)
            showToast('Experience saved', 'success')
        } catch (error) {
            console.error("Save experience error", error)
            showToast("Failed to save experience", "error")
        }
    }

    const deleteExperience = async (id) => {
        try {
            await usersAPI.deleteExperience(id)
            setProfile(prev => ({
                ...prev,
                experience: prev.experience.filter(exp => exp.id !== id)
            }))
            showToast('Experience deleted', 'success')
        } catch (error) {
            console.error("Delete experience error", error)
            showToast("Failed to delete experience", "error")
        }
    }

    // Education handlers
    const openEduModal = (edu = null) => {
        if (edu) {
            setEditingEdu(edu)
            setEduForm({
                degree: edu.degree,
                school: edu.school,
                fieldOfStudy: edu.fieldOfStudy || '',
                startDate: edu.startDate ? edu.startDate.split('T')[0] : '',
                endDate: edu.endDate ? edu.endDate.split('T')[0] : '',
                grade: edu.grade || '',
                activities: edu.activities || '',
                description: edu.description || ''
            })
        } else {
            setEditingEdu(null)
            setEduForm({ degree: '', school: '', fieldOfStudy: '', startDate: '', endDate: '', grade: '', activities: '', description: '' })
        }
        setShowEduModal(true)
    }

    const saveEducation = async () => {
        if (!eduForm.degree || !eduForm.school) return

        try {
            const payload = {
                degree: eduForm.degree,
                school: eduForm.school,
                fieldOfStudy: eduForm.fieldOfStudy,
                startDate: eduForm.startDate || null,
                endDate: eduForm.endDate || null,
                grade: eduForm.grade,
                activities: eduForm.activities,
                description: eduForm.description
            }

            if (editingEdu) {
                // Use proper PUT endpoint
                const res = await usersAPI.updateEducation(editingEdu.id, payload)
                setProfile(prev => ({
                    ...prev,
                    education: prev.education.map(e => e.id === editingEdu.id ? res.education : e)
                }))
            } else {
                const res = await usersAPI.addEducation(payload)
                setProfile(prev => ({
                    ...prev,
                    education: [...prev.education, res.education]
                }))
            }
            setShowEduModal(false)
            showToast('Education saved', 'success')
        } catch (error) {
            console.error("Save education error", error)
            showToast("Failed to save education", "error")
        }
    }

    const deleteEducation = async (id) => {
        try {
            await usersAPI.deleteEducation(id)
            setProfile(prev => ({
                ...prev,
                education: prev.education.filter(edu => edu.id !== id)
            }))
            showToast('Education deleted', 'success')
        } catch (error) {
            console.error("Delete education error", error)
            showToast("Failed to delete education", "error")
        }
    }

    // Avatar and Cover image handlers
    const handleAvatarChange = async (e) => {
        const file = e.target.files?.[0]
        if (!file) return

        try {
            const url = await uploadProfileImage(file, user.id, 'avatar')
            setProfile(prev => ({ ...prev, avatar: url }))
            await usersAPI.updateProfile({ avatar: url })
            showToast('Avatar updated', 'success')
        } catch (error) {
            console.error('Avatar upload error:', error)
            showToast('Failed to upload avatar', 'error')
        }
    }

    const handleCoverChange = async (e) => {
        const file = e.target.files?.[0]
        if (!file) return

        try {
            const url = await uploadProfileImage(file, user.id, 'cover')
            setProfile(prev => ({ ...prev, coverImage: url }))
            showToast('Cover image updated', 'success')
        } catch (error) {
            console.error('Cover upload error:', error)
            showToast('Failed to upload cover image', 'error')
        }
    }

    // Click handlers to trigger file inputs
    const handleAvatarClick = () => avatarInputRef.current?.click()
    const handleCoverClick = () => coverInputRef.current?.click()

    return (
        <div className="profile-page">
            {/* Toast Notification */}
            {toast && (
                <div className={`toast ${toast.type}`}>
                    {toast.message}
                </div>
            )}
            {/* Hidden file inputs */}
            <input
                type="file"
                ref={avatarInputRef}
                onChange={handleAvatarChange}
                accept="image/*"
                style={{ display: 'none' }}
            />
            <input
                type="file"
                ref={coverInputRef}
                onChange={handleCoverChange}
                accept="image/*"
                style={{ display: 'none' }}
            />

            {/* Cover & Avatar */}
            <div className="profile-cover" style={profile.coverImage ? { backgroundImage: `url(${profile.coverImage})` } : {}}>
                <div className="cover-gradient"></div>
                <button className="edit-cover-btn" onClick={handleCoverClick}>
                    <Camera size={18} />
                </button>
            </div>

            <div className="profile-header">
                <div className="avatar-section">
                    <img src={profile.avatar || `https://ui-avatars.com/api/?name=${profile.name}&background=6366f1&color=fff&size=120`} alt={profile.name} className="profile-avatar" />
                    <button className="edit-avatar-btn" onClick={handleAvatarClick}>
                        <Camera size={16} />
                    </button>
                </div>

                <div className="header-content">
                    <div className="header-info">
                        {isEditing ? (
                            <input
                                type="text"
                                value={profile.name}
                                onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                                className="name-input"
                            />
                        ) : (
                            <h1>{profile.name}</h1>
                        )}
                        <p className="profile-title">{profile.title}</p>
                        <div className="profile-meta">
                            <span><MapPin size={16} /> {profile.location}</span>
                            <span><GraduationCap size={16} /> Class of {profile.graduationYear}</span>
                            <span><Mail size={16} /> {profile.email}</span>
                        </div>
                    </div>

                    <div className="header-actions">
                        {isEditing ? (
                            <>
                                <button className="cancel-btn" onClick={() => setIsEditing(false)}>
                                    <X size={18} />
                                    Cancel
                                </button>
                                <button className="save-btn" onClick={handleSave}>
                                    <Save size={18} />
                                    Save Changes
                                </button>
                            </>
                        ) : (
                            <button className="edit-btn" onClick={() => setIsEditing(true)}>
                                <Edit2 size={18} />
                                Edit Profile
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="profile-content">
                {/* About Section */}
                <section className="profile-section">
                    <h3>About</h3>
                    {isEditing ? (
                        <textarea
                            value={profile.bio}
                            onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                            className="bio-input"
                        />
                    ) : (
                        <p>{profile.bio}</p>
                    )}
                </section>

                {/* Skills Section */}
                <section className="profile-section">
                    <div className="section-header">
                        <h3>Skills</h3>
                        {isEditing && (
                            <button className="add-btn" onClick={addSkill}>
                                <Plus size={16} /> Add
                            </button>
                        )}
                    </div>
                    <div className="skills-grid">
                        {profile.skills.map((skill, index) => (
                            <span key={index} className="skill-tag">
                                {skill}
                                {isEditing && (
                                    <button className="remove-skill" onClick={() => removeSkill(skill)}>
                                        <X size={14} />
                                    </button>
                                )}
                            </span>
                        ))}
                    </div>
                </section>

                {/* Experience Section */}
                <section className="profile-section">
                    <div className="section-header">
                        <h3>Experience</h3>
                        {isEditing && (
                            <button className="add-btn" onClick={() => openExpModal()}>
                                <Plus size={16} /> Add
                            </button>
                        )}
                    </div>
                    <div className="experience-list">
                        {profile.experience.map(exp => (
                            <div key={exp.id} className="experience-item">
                                <div className="exp-icon">
                                    <Briefcase size={20} />
                                </div>
                                <div className="exp-content">
                                    <h4>{exp.title}</h4>
                                    <p className="exp-company">{exp.company}</p>
                                    <p className="exp-period">
                                        <Calendar size={14} />
                                        {exp.startDate ? new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''} -
                                        {exp.isCurrent ? 'Present' : exp.endDate ? new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''}
                                        {exp.location && <span> • {exp.location}</span>}
                                    </p>
                                    {exp.description && <p className="exp-description">{exp.description}</p>}
                                </div>
                                {isEditing && (
                                    <div className="item-actions">
                                        <button className="edit-item-btn" onClick={() => openExpModal(exp)}>
                                            <Edit2 size={14} />
                                        </button>
                                        <button className="delete-item-btn" onClick={() => deleteExperience(exp.id)}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                {/* Education Section */}
                <section className="profile-section">
                    <div className="section-header">
                        <h3>Education</h3>
                        {isEditing && (
                            <button className="add-btn" onClick={() => openEduModal()}>
                                <Plus size={16} /> Add
                            </button>
                        )}
                    </div>
                    <div className="education-list">
                        {profile.education.map(edu => (
                            <div key={edu.id} className="education-item">
                                <div className="edu-icon">
                                    <GraduationCap size={20} />
                                </div>
                                <div className="edu-content">
                                    <h4>{edu.school}</h4>
                                    <p className="edu-degree">{edu.degree} {edu.fieldOfStudy && `in ${edu.fieldOfStudy}`}</p>
                                    <p className="edu-year">
                                        {edu.startDate ? new Date(edu.startDate).getFullYear() : ''} - {edu.endDate ? new Date(edu.endDate).getFullYear() : ''}
                                    </p>
                                    {edu.grade && <p className="edu-grade">Grade: {edu.grade}</p>}
                                    {edu.activities && <p className="edu-activities">Activities: {edu.activities}</p>}
                                </div>
                                {isEditing && (
                                    <div className="item-actions">
                                        <button className="edit-item-btn" onClick={() => openEduModal(edu)}>
                                            <Edit2 size={14} />
                                        </button>
                                        <button className="delete-item-btn" onClick={() => deleteEducation(edu.id)}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            {/* Experience Modal */}
            {showExpModal && (
                <div className="modal-overlay" onClick={() => setShowExpModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{editingExp ? 'Edit Experience' : 'Add Experience'}</h3>
                            <button className="close-modal" onClick={() => setShowExpModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Job Title</label>
                                <input
                                    type="text"
                                    value={expForm.title}
                                    onChange={(e) => setExpForm(prev => ({ ...prev, title: e.target.value }))}
                                    placeholder="e.g. Software Engineer"
                                />
                            </div>
                            <div className="form-group">
                                <label>Company</label>
                                <input
                                    type="text"
                                    value={expForm.company}
                                    onChange={(e) => setExpForm(prev => ({ ...prev, company: e.target.value }))}
                                    placeholder="e.g. Google"
                                />
                            </div>
                            <div className="form-group">
                                <label>Location</label>
                                <input
                                    type="text"
                                    value={expForm.location}
                                    onChange={(e) => setExpForm(prev => ({ ...prev, location: e.target.value }))}
                                    placeholder="e.g. Mountain View, CA"
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Start Date</label>
                                    <input
                                        type="date"
                                        value={expForm.startDate}
                                        onChange={(e) => setExpForm(prev => ({ ...prev, startDate: e.target.value }))}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>End Date</label>
                                    <input
                                        type="date"
                                        value={expForm.endDate}
                                        onChange={(e) => setExpForm(prev => ({ ...prev, endDate: e.target.value }))}
                                        disabled={expForm.current}
                                    />
                                </div>
                            </div>
                            <div className="form-group checkbox-group">
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={expForm.current}
                                        onChange={(e) => setExpForm(prev => ({ ...prev, current: e.target.checked }))}
                                    />
                                    I currently work here
                                </label>
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    value={expForm.description}
                                    onChange={(e) => setExpForm(prev => ({ ...prev, description: e.target.value }))}
                                    placeholder="Describe your role..."
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="cancel-btn" onClick={() => setShowExpModal(false)}>Cancel</button>
                            <button className="save-btn" onClick={saveExperience}>Save</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Education Modal */}
            {showEduModal && (
                <div className="modal-overlay" onClick={() => setShowEduModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>{editingEdu ? 'Edit Education' : 'Add Education'}</h3>
                            <button className="close-modal" onClick={() => setShowEduModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>School</label>
                                <input
                                    type="text"
                                    value={eduForm.school}
                                    onChange={(e) => setEduForm(prev => ({ ...prev, school: e.target.value }))}
                                    placeholder="e.g. University of California"
                                />
                            </div>
                            <div className="form-group">
                                <label>Degree</label>
                                <input
                                    type="text"
                                    value={eduForm.degree}
                                    onChange={(e) => setEduForm(prev => ({ ...prev, degree: e.target.value }))}
                                    placeholder="e.g. Bachelor of Science"
                                />
                            </div>
                            <div className="form-group">
                                <label>Field of Study</label>
                                <input
                                    type="text"
                                    value={eduForm.fieldOfStudy}
                                    onChange={(e) => setEduForm(prev => ({ ...prev, fieldOfStudy: e.target.value }))}
                                    placeholder="e.g. Computer Science"
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Start Date</label>
                                    <input
                                        type="date"
                                        value={eduForm.startDate}
                                        onChange={(e) => setEduForm(prev => ({ ...prev, startDate: e.target.value }))}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>End Date</label>
                                    <input
                                        type="date"
                                        value={eduForm.endDate}
                                        onChange={(e) => setEduForm(prev => ({ ...prev, endDate: e.target.value }))}
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Grade</label>
                                <input
                                    type="text"
                                    value={eduForm.grade}
                                    onChange={(e) => setEduForm(prev => ({ ...prev, grade: e.target.value }))}
                                    placeholder="GPA 3.8 / 4.0"
                                />
                            </div>
                            <div className="form-group">
                                <label>Activities</label>
                                <textarea
                                    value={eduForm.activities}
                                    onChange={(e) => setEduForm(prev => ({ ...prev, activities: e.target.value }))}
                                    placeholder="Societies, clubs, etc."
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="cancel-btn" onClick={() => setShowEduModal(false)}>Cancel</button>
                            <button className="save-btn" onClick={saveEducation}>Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ProfilePage
