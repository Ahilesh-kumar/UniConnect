import { useState, useEffect, useRef } from 'react'
import {
    Upload, FileText, Users, BarChart3, ChevronDown,
    File, Download, Trash2, CheckCircle, Clock
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
// Firebase imports available if needed
// import { uploadMaterial as firebaseUpload, saveMaterialToFirestore } from '../../services/firebase.service'

function TeacherDashboard() {
    const { user } = useAuth()
    const fileInputRef = useRef(null)

    // States
    const [materials, setMaterials] = useState([])
    const [selectedCourse, setSelectedCourse] = useState('')
    const [targetClass, setTargetClass] = useState('all')
    const [materialTitle, setMaterialTitle] = useState('')
    const [selectedFile, setSelectedFile] = useState(null)
    const [uploading, setUploading] = useState(false)

    // Class options for targeting materials
    const classOptions = [
        { id: 'all', label: 'All Classes' },
        { id: 'CS_3rd_A', label: 'B.Tech CS - 3rd Year - Section A' },
        { id: 'CS_3rd_B', label: 'B.Tech CS - 3rd Year - Section B' },
        { id: 'CS_2nd_A', label: 'B.Tech CS - 2nd Year - Section A' },
        { id: 'IT_3rd_A', label: 'B.Tech IT - 3rd Year - Section A' },
    ]

    // Collapsible sections
    const [collapsed, setCollapsed] = useState({
        upload: false,
        submissions: true,
        grades: true,
        students: true
    })

    const toggle = (section) => setCollapsed(prev => ({ ...prev, [section]: !prev[section] }))

    const courses = [
        { id: 'CS301', name: 'Data Structures' },
        { id: 'CS401', name: 'Machine Learning' },
        { id: 'CS302', name: 'Database Systems' }
    ]

    const submissions = [
        { id: 1, student: 'Alex Johnson', assignment: 'Assignment 1', course: 'CS301', submitted: '2024-01-15', status: 'pending' },
        { id: 2, student: 'Sarah Chen', assignment: 'Assignment 1', course: 'CS301', submitted: '2024-01-14', status: 'graded', grade: 'A' },
        { id: 3, student: 'Mike Park', assignment: 'Lab Report', course: 'CS401', submitted: '2024-01-13', status: 'pending' }
    ]

    const students = [
        { id: 1, name: 'Alex Johnson', course: 'CS301', gpa: 3.9, status: 'active' },
        { id: 2, name: 'Sarah Chen', course: 'CS301', gpa: 3.5, status: 'active' },
        { id: 3, name: 'Mike Park', course: 'CS401', gpa: 3.8, status: 'active' },
        { id: 4, name: 'Emma Wilson', course: 'CS302', gpa: 2.8, status: 'at-risk' }
    ]

    const classGrades = [
        { course: 'CS301', name: 'Data Structures', avgGrade: 'B+', submissions: 45, pending: 3 },
        { course: 'CS401', name: 'Machine Learning', avgGrade: 'A-', submissions: 32, pending: 5 },
        { course: 'CS302', name: 'Database Systems', avgGrade: 'B', submissions: 28, pending: 2 }
    ]

    // Load materials from localStorage
    useEffect(() => {
        const stored = JSON.parse(localStorage.getItem('sharedMaterials') || '[]')
        if (stored.length > 0) {
            setMaterials(stored)
        } else {
            setMaterials([
                { id: 1, title: 'Week 1 - Introduction', filename: 'week1.pdf', course_id: 'CS301', course_name: 'Data Structures', uploaded_at: '2024-01-10' },
                { id: 2, title: 'Assignment 1', filename: 'assignment1.docx', course_id: 'CS301', course_name: 'Data Structures', uploaded_at: '2024-01-12' }
            ])
        }
    }, [])

    const handleFileSelect = (e) => {
        if (e.target.files[0]) setSelectedFile(e.target.files[0])
    }

    const uploadMaterial = async () => {
        if (!selectedFile || !selectedCourse || !materialTitle) {
            alert('Please fill in all required fields')
            return
        }
        setUploading(true)

        try {
            const materialData = {
                id: Date.now(),
                title: materialTitle,
                filename: selectedFile.name,
                file_type: selectedFile.name.split('.').pop().toUpperCase() + ' Document',
                course_id: selectedCourse,
                course_name: courses.find(c => c.id === selectedCourse)?.name || selectedCourse,
                teacher_name: user?.name || 'Teacher',
                uploaded_at: new Date().toISOString().split('T')[0],
                download_url: URL.createObjectURL(selectedFile),
                targetClass: targetClass,
                targetClassLabel: classOptions.find(c => c.id === targetClass)?.label || 'All Classes'
            }

            const updated = [materialData, ...materials]
            setMaterials(updated)
            localStorage.setItem('sharedMaterials', JSON.stringify(updated))

            // Reset form
            setSelectedFile(null)
            setMaterialTitle('')
            setSelectedCourse('')
            setTargetClass('all')
            if (fileInputRef.current) fileInputRef.current.value = ''
            alert('Material uploaded successfully!')
        } catch (error) {
            alert('Upload failed: ' + error.message)
        }
        setUploading(false)
    }

    const deleteMaterial = (id) => {
        const updated = materials.filter(m => m.id !== id)
        setMaterials(updated)
        localStorage.setItem('sharedMaterials', JSON.stringify(updated))
    }

    return (
        <div className="role-dashboard teacher-dashboard">
            {/* Header */}
            <div className="dashboard-header">
                <div className="welcome-section">
                    <h1>Welcome, {user?.name?.split(' ')[0] || 'Professor'} 👨‍🏫</h1>
                    <p>{courses.length} Courses • {students.length} Students</p>
                </div>
            </div>

            {/* Dashboard Grid */}
            <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

                {/* 📤 UPLOAD MATERIALS - Primary Section */}
                <div className={`dashboard-card collapsible-card ${collapsed.upload ? 'collapsed' : ''}`} style={{ gridColumn: 'span 2' }}>
                    <div className="card-header" onClick={() => toggle('upload')}>
                        <h3>
                            <Upload size={20} /> Upload Materials
                            {collapsed.upload && <span className="badge">{materials.length} files</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <select
                                value={selectedCourse}
                                onChange={(e) => setSelectedCourse(e.target.value)}
                                style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
                            >
                                <option value="">Select Course</option>
                                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                            <input
                                type="text"
                                placeholder="Material Title"
                                value={materialTitle}
                                onChange={(e) => setMaterialTitle(e.target.value)}
                                style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
                            />
                            <select
                                value={targetClass}
                                onChange={(e) => setTargetClass(e.target.value)}
                                style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }}
                            >
                                {classOptions.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                            </select>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <input type="file" ref={fileInputRef} onChange={handleFileSelect} style={{ display: 'none' }} />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                style={{ padding: '0.75rem 1.5rem', background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.4)', borderRadius: '8px', color: '#a5b4fc', cursor: 'pointer' }}
                            >
                                📁 Choose File
                            </button>
                            {selectedFile && <span style={{ color: '#22d3ee' }}>{selectedFile.name}</span>}
                            <button
                                onClick={uploadMaterial}
                                disabled={uploading || !selectedFile}
                                style={{
                                    marginLeft: 'auto', padding: '0.75rem 2rem',
                                    background: 'linear-gradient(135deg, #8b5cf6, #d946ef)',
                                    border: 'none', borderRadius: '8px', color: 'white', fontWeight: '600', cursor: 'pointer',
                                    opacity: uploading ? 0.5 : 1
                                }}
                            >
                                {uploading ? 'Uploading...' : '📤 Upload'}
                            </button>
                        </div>

                        {/* Uploaded Materials List */}
                        <div style={{ marginTop: '1rem', maxHeight: '200px', overflowY: 'auto' }}>
                            {materials.slice(0, 5).map(m => (
                                <div key={m.id} style={{
                                    display: 'flex', alignItems: 'center', gap: '1rem',
                                    padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '6px', marginBottom: '0.5rem'
                                }}>
                                    <File size={16} style={{ color: '#22d3ee' }} />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{m.title}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#888' }}>{m.course_name} • {m.uploaded_at}</div>
                                    </div>
                                    <button onClick={() => deleteMaterial(m.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                        <Trash2 size={14} style={{ color: '#ef4444' }} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 📝 PENDING SUBMISSIONS */}
                <div className={`dashboard-card collapsible-card compact ${collapsed.submissions ? 'collapsed' : ''}`}>
                    <div className="card-header" onClick={() => toggle('submissions')}>
                        <h3>
                            <FileText size={20} /> Pending Submissions
                            {collapsed.submissions && <span className="badge danger">{submissions.filter(s => s.status === 'pending').length}</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {submissions.map(s => (
                                <div key={s.id} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '6px'
                                }}>
                                    <div>
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{s.student}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#888' }}>{s.assignment} • {s.course}</div>
                                    </div>
                                    {s.status === 'graded'
                                        ? <span style={{ background: 'rgba(34,197,94,0.2)', color: '#22c55e', padding: '2px 8px', borderRadius: '4px', fontSize: '0.75rem' }}>{s.grade}</span>
                                        : <Clock size={14} style={{ color: '#f59e0b' }} />
                                    }
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* 📊 CLASS GRADES */}
                <div className={`dashboard-card collapsible-card compact ${collapsed.grades ? 'collapsed' : ''}`}>
                    <div className="card-header" onClick={() => toggle('grades')}>
                        <h3>
                            <BarChart3 size={20} /> Class Grades
                            {collapsed.grades && <span className="badge">{classGrades.length} courses</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gap: '0.5rem' }}>
                            {classGrades.map(g => (
                                <div key={g.course} style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                                    padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '6px'
                                }}>
                                    <div>
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{g.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#888' }}>{g.submissions} submitted • {g.pending} pending</div>
                                    </div>
                                    <span style={{
                                        background: 'linear-gradient(135deg, #22d3ee, #6366f1)',
                                        padding: '4px 10px', borderRadius: '6px', fontWeight: '600', fontSize: '0.85rem'
                                    }}>{g.avgGrade}</span>
                                </div>
                            ))}
                        </div>
                        <Link to="/grades" className="view-all" style={{ display: 'block', marginTop: '0.75rem', fontSize: '0.85rem' }}>Manage Grades →</Link>
                    </div>
                </div>

                {/* 👥 STUDENTS */}
                <div className={`dashboard-card collapsible-card compact ${collapsed.students ? 'collapsed' : ''}`} style={{ gridColumn: 'span 2' }}>
                    <div className="card-header" onClick={() => toggle('students')}>
                        <h3>
                            <Users size={20} /> My Students
                            {collapsed.students && <span className="badge">{students.length}</span>}
                        </h3>
                        <span className="collapse-toggle"><ChevronDown size={16} /></span>
                    </div>
                    <div className="card-content">
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.5rem' }}>
                            {students.map(s => (
                                <div key={s.id} style={{
                                    display: 'flex', alignItems: 'center', gap: '0.75rem',
                                    padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '8px',
                                    borderLeft: s.status === 'at-risk' ? '3px solid #ef4444' : '3px solid #22c55e'
                                }}>
                                    <div style={{
                                        width: '36px', height: '36px', borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontWeight: '600', fontSize: '0.85rem'
                                    }}>{s.name.split(' ').map(n => n[0]).join('')}</div>
                                    <div>
                                        <div style={{ color: 'white', fontSize: '0.9rem' }}>{s.name}</div>
                                        <div style={{ fontSize: '0.75rem', color: '#888' }}>{s.course} • GPA {s.gpa}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default TeacherDashboard
