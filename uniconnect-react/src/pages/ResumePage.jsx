import { useState, useEffect } from 'react'
import { FileText, Sparkles, Download, User, Briefcase, GraduationCap, Award, Code, Plus, Trash2 } from 'lucide-react'
import './ResumePage.css'

function ResumePage() {
    // Load saved resume from localStorage or use defaults
    const loadSavedResume = () => {
        const saved = localStorage.getItem('resumeData')
        if (saved) return JSON.parse(saved)
        return {
            name: '',
            email: '',
            phone: '',
            linkedin: '',
            summary: '',
            experience: [{ title: '', company: '', duration: '', description: '' }],
            education: [{ degree: '', school: '', year: '' }],
            skills: '',
            achievements: ''
        }
    }

    const [resumeData, setResumeData] = useState(loadSavedResume)
    const [generatedResume, setGeneratedResume] = useState(null)
    const [loading, setLoading] = useState(false)
    const [activeSection, setActiveSection] = useState('basic')

    // Auto-save to localStorage
    useEffect(() => {
        localStorage.setItem('resumeData', JSON.stringify(resumeData))
    }, [resumeData])

    const handleChange = (field, value) => {
        setResumeData(prev => ({ ...prev, [field]: value }))
    }

    const handleArrayChange = (field, index, key, value) => {
        setResumeData(prev => ({
            ...prev,
            [field]: prev[field].map((item, i) =>
                i === index ? { ...item, [key]: value } : item
            )
        }))
    }

    const addItem = (field, template) => {
        setResumeData(prev => ({
            ...prev,
            [field]: [...prev[field], template]
        }))
    }

    const removeItem = (field, index) => {
        setResumeData(prev => ({
            ...prev,
            [field]: prev[field].filter((_, i) => i !== index)
        }))
    }

    // Generate AI-enhanced resume content locally
    const generateDemoResume = () => {
        const enhancedSummary = resumeData.summary ||
            `Results-driven ${resumeData.experience[0]?.title || 'professional'} with proven expertise in delivering high-impact solutions. Demonstrated ability to collaborate effectively and drive results in fast-paced environments.`

        const enhancedExperience = resumeData.experience.map(exp => ({
            title: exp.title,
            company: exp.company,
            duration: exp.duration,
            bullets: [
                `Led initiatives at ${exp.company || 'the organization'} resulting in measurable improvements`,
                `Collaborated with cross-functional teams to deliver projects on time`,
                exp.description || 'Contributed to key company objectives'
            ]
        }))

        return {
            summary: enhancedSummary,
            enhancedExperience,
            suggestions: [
                '✨ Add quantifiable achievements (e.g., "increased efficiency by 30%")',
                '📊 Include specific technologies and tools you\'ve used',
                '🎯 Tailor your summary to match job descriptions',
                '💡 Add relevant certifications or courses',
                '🔗 Include links to portfolio or GitHub projects'
            ]
        }
    }

    const generateResume = async () => {
        setLoading(true)
        try {
            const token = localStorage.getItem('token')
            const res = await fetch('http://localhost:5000/api/ai/generate-resume', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(resumeData)
            })
            const data = await res.json()
            if (res.ok) {
                setGeneratedResume(data.resume)
            } else {
                // Use demo generation
                setGeneratedResume(generateDemoResume())
            }
        } catch {
            console.error('Using demo resume generation')
            // Use demo generation when API is unavailable
            setGeneratedResume(generateDemoResume())
        } finally {
            setLoading(false)
        }
    }

    const downloadResume = () => {
        if (!generatedResume) return

        const content = `
${resumeData.name}
${resumeData.email} | ${resumeData.phone} | ${resumeData.linkedin}

PROFESSIONAL SUMMARY
${generatedResume.summary || resumeData.summary}

EXPERIENCE
${resumeData.experience.map(exp => `
${exp.title} at ${exp.company} (${exp.duration})
${exp.description}
`).join('\n')}

EDUCATION
${resumeData.education.map(edu => `
${edu.degree} - ${edu.school} (${edu.year})
`).join('\n')}

SKILLS
${resumeData.skills}

ACHIEVEMENTS
${resumeData.achievements}
        `

        const blob = new Blob([content], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${resumeData.name.replace(/\s+/g, '_')}_Resume.txt`
        a.click()
        URL.revokeObjectURL(url)
    }

    const sections = [
        { id: 'basic', label: 'Basic Info', icon: User },
        { id: 'experience', label: 'Experience', icon: Briefcase },
        { id: 'education', label: 'Education', icon: GraduationCap },
        { id: 'skills', label: 'Skills', icon: Code },
        { id: 'achievements', label: 'Achievements', icon: Award }
    ]

    return (
        <div className="resume-page">
            <div className="resume-header">
                <div className="header-content">
                    <FileText size={32} className="header-icon" />
                    <div>
                        <h1>AI Resume Builder</h1>
                        <p>Create a professional resume powered by Gemini AI</p>
                    </div>
                </div>
                <div className="header-actions">
                    <button
                        className="btn btn-primary"
                        onClick={generateResume}
                        disabled={loading}
                    >
                        <Sparkles size={18} />
                        {loading ? 'Generating...' : 'Generate with AI'}
                    </button>
                    {generatedResume && (
                        <button className="btn btn-secondary" onClick={downloadResume}>
                            <Download size={18} />
                            Download
                        </button>
                    )}
                </div>
            </div>

            <div className="resume-content">
                <div className="section-nav">
                    {sections.map(section => (
                        <button
                            key={section.id}
                            className={`section-btn ${activeSection === section.id ? 'active' : ''}`}
                            onClick={() => setActiveSection(section.id)}
                        >
                            <section.icon size={18} />
                            {section.label}
                        </button>
                    ))}
                </div>

                <div className="form-section">
                    {activeSection === 'basic' && (
                        <div className="section-content">
                            <h3>Basic Information</h3>
                            <div className="form-grid">
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        value={resumeData.name}
                                        onChange={(e) => handleChange('name', e.target.value)}
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        value={resumeData.email}
                                        onChange={(e) => handleChange('email', e.target.value)}
                                        placeholder="john@example.com"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Phone</label>
                                    <input
                                        type="tel"
                                        value={resumeData.phone}
                                        onChange={(e) => handleChange('phone', e.target.value)}
                                        placeholder="+1 234 567 8900"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>LinkedIn URL</label>
                                    <input
                                        type="url"
                                        value={resumeData.linkedin}
                                        onChange={(e) => handleChange('linkedin', e.target.value)}
                                        placeholder="linkedin.com/in/johndoe"
                                    />
                                </div>
                            </div>
                            <div className="form-group full-width">
                                <label>Professional Summary</label>
                                <textarea
                                    value={resumeData.summary}
                                    onChange={(e) => handleChange('summary', e.target.value)}
                                    placeholder="Brief overview of your professional background..."
                                    rows={4}
                                />
                            </div>
                        </div>
                    )}

                    {activeSection === 'experience' && (
                        <div className="section-content">
                            <div className="section-header">
                                <h3>Work Experience</h3>
                                <button
                                    className="add-btn"
                                    onClick={() => addItem('experience', { title: '', company: '', duration: '', description: '' })}
                                >
                                    <Plus size={16} /> Add Experience
                                </button>
                            </div>
                            {resumeData.experience.map((exp, index) => (
                                <div key={index} className="item-card">
                                    <button
                                        className="remove-btn"
                                        onClick={() => removeItem('experience', index)}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label>Job Title</label>
                                            <input
                                                type="text"
                                                value={exp.title}
                                                onChange={(e) => handleArrayChange('experience', index, 'title', e.target.value)}
                                                placeholder="Software Engineer"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Company</label>
                                            <input
                                                type="text"
                                                value={exp.company}
                                                onChange={(e) => handleArrayChange('experience', index, 'company', e.target.value)}
                                                placeholder="Tech Corp"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Duration</label>
                                            <input
                                                type="text"
                                                value={exp.duration}
                                                onChange={(e) => handleArrayChange('experience', index, 'duration', e.target.value)}
                                                placeholder="Jan 2020 - Present"
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group full-width">
                                        <label>Description</label>
                                        <textarea
                                            value={exp.description}
                                            onChange={(e) => handleArrayChange('experience', index, 'description', e.target.value)}
                                            placeholder="Key responsibilities and achievements..."
                                            rows={3}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeSection === 'education' && (
                        <div className="section-content">
                            <div className="section-header">
                                <h3>Education</h3>
                                <button
                                    className="add-btn"
                                    onClick={() => addItem('education', { degree: '', school: '', year: '' })}
                                >
                                    <Plus size={16} /> Add Education
                                </button>
                            </div>
                            {resumeData.education.map((edu, index) => (
                                <div key={index} className="item-card">
                                    <button
                                        className="remove-btn"
                                        onClick={() => removeItem('education', index)}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                    <div className="form-grid">
                                        <div className="form-group">
                                            <label>Degree</label>
                                            <input
                                                type="text"
                                                value={edu.degree}
                                                onChange={(e) => handleArrayChange('education', index, 'degree', e.target.value)}
                                                placeholder="Bachelor of Science in Computer Science"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>School</label>
                                            <input
                                                type="text"
                                                value={edu.school}
                                                onChange={(e) => handleArrayChange('education', index, 'school', e.target.value)}
                                                placeholder="University Name"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Year</label>
                                            <input
                                                type="text"
                                                value={edu.year}
                                                onChange={(e) => handleArrayChange('education', index, 'year', e.target.value)}
                                                placeholder="2020"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeSection === 'skills' && (
                        <div className="section-content">
                            <h3>Skills</h3>
                            <div className="form-group full-width">
                                <label>Technical & Soft Skills</label>
                                <textarea
                                    value={resumeData.skills}
                                    onChange={(e) => handleChange('skills', e.target.value)}
                                    placeholder="JavaScript, React, Node.js, Python, Leadership, Communication..."
                                    rows={6}
                                />
                            </div>
                        </div>
                    )}

                    {activeSection === 'achievements' && (
                        <div className="section-content">
                            <h3>Achievements & Certifications</h3>
                            <div className="form-group full-width">
                                <label>Notable Achievements</label>
                                <textarea
                                    value={resumeData.achievements}
                                    onChange={(e) => handleChange('achievements', e.target.value)}
                                    placeholder="AWS Certified Developer, Dean's List 2019, Hackathon Winner..."
                                    rows={6}
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Preview Panel */}
                {generatedResume && (
                    <div className="preview-panel">
                        <h3>AI-Enhanced Resume</h3>
                        <div className="preview-content">
                            <div className="preview-section">
                                <h4>Summary</h4>
                                <p>{generatedResume.summary}</p>
                            </div>
                            {generatedResume.enhancedExperience && (
                                <div className="preview-section">
                                    <h4>Enhanced Experience</h4>
                                    {generatedResume.enhancedExperience.map((exp, i) => (
                                        <div key={i} className="preview-item">
                                            <strong>{exp.title}</strong>
                                            <p>{exp.bullets?.join(', ')}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {generatedResume.suggestions && (
                                <div className="preview-section suggestions">
                                    <h4>💡 AI Suggestions</h4>
                                    <ul>
                                        {generatedResume.suggestions.map((s, i) => (
                                            <li key={i}>{s}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default ResumePage
