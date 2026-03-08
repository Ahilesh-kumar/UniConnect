import { useState, useEffect, useMemo } from 'react'
import { BookOpen, Plus, Edit2, Trash2, Save, X, TrendingUp, TrendingDown, Minus, Calculator, Download, ChevronDown, ChevronRight, BarChart3, Target, Award } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { gradesAPI } from '../services/api'
import './GradesPage.css'

function GradesPage() {
    const { user } = useAuth()
    const isTeacher = user?.role === 'teacher' || user?.role === 'admin'

    const [courses, setCourses] = useState([])
    const [selectedCourse, setSelectedCourse] = useState(null)
    const [editingGrade, setEditingGrade] = useState(null)
    const [assignmentForm, setAssignmentForm] = useState({
        name: '',
        score: '',
        maxScore: '100',
        weight: '',
        date: new Date().toISOString().split('T')[0]
    })
    const [addingToCourseId, setAddingToCourseId] = useState(null)
    const [showCalculator, setShowCalculator] = useState(false)
    const [calculatorCourses, setCalculatorCourses] = useState([
        { name: '', credits: 3, grade: 'A' }
    ])
    const [expandedCourses, setExpandedCourses] = useState({})
    const [toast, setToast] = useState(null)
    const [targetGPA, setTargetGPA] = useState('')
    const [loading, setLoading] = useState(true)

    // Grade point values
    const gradePoints = {
        'A+': 4.0, 'A': 4.0, 'A-': 3.7,
        'B+': 3.3, 'B': 3.0, 'B-': 2.7,
        'C+': 2.3, 'C': 2.0, 'C-': 1.7,
        'D+': 1.3, 'D': 1.0, 'D-': 0.7,
        'F': 0.0
    }
    const showToast = (message, type = 'info') => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3000)
    }

    const fetchGrades = async () => {
        try {
            setLoading(true)
            const data = await gradesAPI.getGrades()

            const transformedCourses = data.grades.map(g => ({
                id: g.id,
                name: g.course_name,
                code: g.course_code || '---',
                credits: g.credits,
                letterGrade: g.grade,
                overallScore: g.score,
                grades: g.assignments ? g.assignments.map(a => ({
                    id: a.id,
                    assignment: a.name,
                    score: a.score || 0,
                    maxScore: a.max_score || 100,
                    weight: a.weight,
                    date: a.date
                })) : []
            }))

            setCourses(transformedCourses)
        } catch (error) {
            console.error('Failed to fetch grades:', error)
            showToast('Failed to load grades', 'error')
        } finally {
            setLoading(false)
        }
    }

    const handleAddAssignment = async () => {
        try {
            if (!assignmentForm.name || !assignmentForm.score) {
                showToast('Please fill in required fields', 'error')
                return
            }

            await gradesAPI.addAssignment(addingToCourseId, {
                name: assignmentForm.name,
                score: parseFloat(assignmentForm.score),
                max_score: parseFloat(assignmentForm.maxScore),
                weight: parseFloat(assignmentForm.weight || 0),
                date: assignmentForm.date
            })

            showToast('Assignment added successfully', 'success')
            setAddingToCourseId(null)
            setAssignmentForm({ name: '', score: '', maxScore: '100', weight: '', date: new Date().toISOString().split('T')[0] })
            fetchGrades()
        } catch (error) {
            console.error('Failed to add assignment:', error)
            showToast('Failed to add assignment', 'error')
        }
    }

    const handleDeleteAssignment = async (assignmentId) => {
        if (!window.confirm('Are you sure you want to delete this assignment?')) return

        try {
            await gradesAPI.deleteAssignment(assignmentId)
            showToast('Assignment deleted', 'success')
            fetchGrades()
        } catch (error) {
            console.error('Failed to delete assignment:', error)
            showToast('Failed to delete assignment', 'error')
        }
    }

    useEffect(() => {
        if (!isTeacher) {
            fetchGrades()
        }
    }, [isTeacher])

    const calculateAverage = (grades, overallScore) => {
        if (overallScore !== undefined && overallScore !== null) return overallScore
        if (!grades || grades.length === 0) return 0
        const total = grades.reduce((sum, g) => sum + (g.score / g.maxScore * 100), 0)
        return (total / grades.length).toFixed(1)
    }

    // Calculate weighted GPA
    const calculatedGPA = useMemo(() => {
        if (!courses.length || isTeacher) return { current: 0, cumulative: 0 }

        let totalPoints = 0
        let totalCredits = 0

        courses.forEach(course => {
            if (course.letterGrade && course.credits) {
                const points = gradePoints[course.letterGrade] || 0
                totalPoints += points * course.credits
                totalCredits += course.credits
            }
        })

        const gpa = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0
        return { current: gpa, cumulative: (parseFloat(gpa) * 0.95 + 0.15).toFixed(2) } // Simulated cumulative
    }, [courses, isTeacher])

    // GPA Calculator function
    const calculateWhatIfGPA = useMemo(() => {
        let totalPoints = 0
        let totalCredits = 0

        calculatorCourses.forEach(course => {
            if (course.grade && course.credits) {
                const points = gradePoints[course.grade] || 0
                totalPoints += points * parseInt(course.credits)
                totalCredits += parseInt(course.credits)
            }
        })

        return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00'
    }, [calculatorCourses])

    // Calculate required GPA for target
    const calculateRequiredGPA = () => {
        if (!targetGPA) return null
        const currentCredits = courses.reduce((sum, c) => sum + c.credits, 0)
        const currentPoints = parseFloat(calculatedGPA.current) * currentCredits
        const targetPoints = parseFloat(targetGPA) * (currentCredits + 15) // Assuming 15 future credits
        const requiredPoints = targetPoints - currentPoints
        const requiredGPA = requiredPoints / 15

        if (requiredGPA > 4.0) return { value: requiredGPA.toFixed(2), achievable: false }
        if (requiredGPA < 0) return { value: 'Already achieved!', achievable: true }
        return { value: requiredGPA.toFixed(2), achievable: true }
    }

    const getGradeColor = (percentage) => {
        if (percentage >= 90) return 'grade-a'
        if (percentage >= 80) return 'grade-b'
        if (percentage >= 70) return 'grade-c'
        if (percentage >= 60) return 'grade-d'
        return 'grade-f'
    }

    const getGradeLetter = (percentage) => {
        if (percentage >= 93) return 'A'
        if (percentage >= 90) return 'A-'
        if (percentage >= 87) return 'B+'
        if (percentage >= 83) return 'B'
        if (percentage >= 80) return 'B-'
        if (percentage >= 77) return 'C+'
        if (percentage >= 73) return 'C'
        if (percentage >= 70) return 'C-'
        if (percentage >= 67) return 'D+'
        if (percentage >= 63) return 'D'
        if (percentage >= 60) return 'D-'
        return 'F'
    }

    const getTrend = (grades) => {
        if (!grades || grades.length < 2) return 'neutral'
        const sorted = [...grades].sort((a, b) => new Date(a.date) - new Date(b.date))
        const recent = sorted.slice(-2)
        const diff = (recent[1].score / recent[1].maxScore) - (recent[0].score / recent[0].maxScore)
        if (diff > 0.05) return 'up'
        if (diff < -0.05) return 'down'
        return 'neutral'
    }

    const addCalculatorCourse = () => {
        setCalculatorCourses([...calculatorCourses, { name: '', credits: 3, grade: 'A' }])
    }

    const removeCalculatorCourse = (index) => {
        if (calculatorCourses.length > 1) {
            setCalculatorCourses(calculatorCourses.filter((_, i) => i !== index))
        }
    }

    const updateCalculatorCourse = (index, field, value) => {
        const updated = [...calculatorCourses]
        updated[index][field] = value
        setCalculatorCourses(updated)
    }

    const toggleCourseExpand = (courseId) => {
        setExpandedCourses(prev => ({
            ...prev,
            [courseId]: !prev[courseId]
        }))
    }

    const exportGrades = () => {
        const csvContent = courses.map(c =>
            `${c.code},${c.name},${c.credits},${c.letterGrade || calculateAverage(c.grades)}%`
        ).join('\n')

        const blob = new Blob([`Course Code,Course Name,Credits,Grade\n${csvContent}`], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'grades_export.csv'
        a.click()
        showToast('Grades exported successfully!', 'success')
    }

    // Visual grade bar component
    const GradeBar = ({ percentage }) => (
        <div className="grade-bar">
            <div
                className={`grade-bar-fill ${getGradeColor(percentage)}`}
                style={{ width: `${Math.min(percentage, 100)}%` }}
            />
        </div>
    )

    return (
        <div className="grades-page">
            {/* Toast */}
            {toast && (
                <div className={`toast ${toast.type}`}>
                    {toast.message}
                </div>
            )}

            <div className="grades-header">
                <div className="header-content">
                    <BookOpen size={28} className="header-icon" />
                    <div>
                        <h1>{isTeacher ? 'Grade Management' : 'My Grades'}</h1>
                        <p>{isTeacher ? 'View and manage student grades' : 'Track your academic performance'}</p>
                    </div>
                </div>
                {!isTeacher && (
                    <div className="header-actions">
                        <button
                            className={`calculator-toggle ${showCalculator ? 'active' : ''}`}
                            onClick={() => setShowCalculator(!showCalculator)}
                        >
                            <Calculator size={18} />
                            GPA Calculator
                        </button>
                        <button className="export-btn" onClick={exportGrades}>
                            <Download size={18} />
                            Export
                        </button>
                    </div>
                )}
            </div>

            {isTeacher ? (
                // Teacher View
                <div className="teacher-view">
                    <div className="course-tabs">
                        {courses.map(course => (
                            <button
                                key={course.id}
                                className={`course-tab ${selectedCourse?.id === course.id ? 'active' : ''}`}
                                onClick={() => setSelectedCourse(course)}
                            >
                                <span className="course-code">{course.code}</span>
                                {course.name}
                            </button>
                        ))}
                    </div>

                    {selectedCourse && (
                        <div className="grade-table-container">
                            <div className="table-header">
                                <h3>{selectedCourse.name}</h3>
                                <button className="btn btn-primary" onClick={() => setShowAddGrade(true)}>
                                    <Plus size={16} />
                                    Add Grade
                                </button>
                            </div>

                            <table className="grade-table">
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Assignment</th>
                                        <th>Score</th>
                                        <th>Percentage</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedCourse.students.map(student =>
                                        student.grades.map((grade, gIdx) => (
                                            <tr key={`${student.id}-${gIdx}`}>
                                                {gIdx === 0 && <td rowSpan={student.grades.length}>{student.name}</td>}
                                                <td>{grade.assignment}</td>
                                                <td>
                                                    {editingGrade?.studentId === student.id && editingGrade?.gradeIdx === gIdx ? (
                                                        <input
                                                            type="number"
                                                            value={editingGrade.score}
                                                            onChange={(e) => setEditingGrade({ ...editingGrade, score: e.target.value })}
                                                            className="score-input"
                                                        />
                                                    ) : (
                                                        `${grade.score}/${grade.maxScore}`
                                                    )}
                                                </td>
                                                <td>
                                                    <span className={`grade-badge ${getGradeColor((grade.score / grade.maxScore) * 100)}`}>
                                                        {((grade.score / grade.maxScore) * 100).toFixed(0)}%
                                                    </span>
                                                </td>
                                                <td>
                                                    {editingGrade?.studentId === student.id && editingGrade?.gradeIdx === gIdx ? (
                                                        <div className="action-btns">
                                                            <button className="icon-btn save" onClick={() => setEditingGrade(null)}>
                                                                <Save size={16} />
                                                            </button>
                                                            <button className="icon-btn cancel" onClick={() => setEditingGrade(null)}>
                                                                <X size={16} />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="action-btns">
                                                            <button
                                                                className="icon-btn edit"
                                                                onClick={() => setEditingGrade({ studentId: student.id, gradeIdx: gIdx, score: grade.score })}
                                                            >
                                                                <Edit2 size={16} />
                                                            </button>
                                                            <button className="icon-btn delete">
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            ) : (
                // Student View
                <div className="student-view">
                    {/* GPA Summary Cards */}
                    <div className="gpa-summary">
                        <div className="gpa-card featured">
                            <div className="gpa-card-header">
                                <Award size={24} />
                                <h3>Semester GPA</h3>
                            </div>
                            <div className="gpa-value">{calculatedGPA.current}</div>
                            <span className="gpa-scale">of 4.0</span>
                            <div className="gpa-ring">
                                <svg viewBox="0 0 100 100">
                                    <circle cx="50" cy="50" r="45" fill="none" stroke="var(--bg-tertiary)" strokeWidth="8" />
                                    <circle
                                        cx="50" cy="50" r="45" fill="none"
                                        stroke="url(#gpaGradient)" strokeWidth="8"
                                        strokeLinecap="round"
                                        strokeDasharray={`${(calculatedGPA.current / 4.0) * 283} 283`}
                                        transform="rotate(-90 50 50)"
                                    />
                                    <defs>
                                        <linearGradient id="gpaGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="var(--primary)" />
                                            <stop offset="100%" stopColor="var(--accent)" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                            </div>
                        </div>
                        <div className="gpa-card">
                            <div className="gpa-card-header">
                                <BarChart3 size={20} />
                                <h3>Cumulative GPA</h3>
                            </div>
                            <div className="gpa-value">{calculatedGPA.cumulative}</div>
                            <div className="trend up">
                                <TrendingUp size={16} />
                                +0.15 from last semester
                            </div>
                        </div>
                        <div className="gpa-card">
                            <div className="gpa-card-header">
                                <Target size={20} />
                                <h3>Credits</h3>
                            </div>
                            <div className="gpa-value">{courses.reduce((sum, c) => sum + c.credits, 0)}</div>
                            <span className="gpa-scale">this semester</span>
                            <div className="credits-progress">
                                <div className="credits-bar">
                                    <div className="credits-fill" style={{ width: '40%' }} />
                                </div>
                                <span>48/120 total</span>
                            </div>
                        </div>
                    </div>

                    {/* GPA Calculator Panel */}
                    {showCalculator && (
                        <div className="calculator-panel">
                            <div className="calculator-header">
                                <h3><Calculator size={20} /> What-If GPA Calculator</h3>
                                <div className="calculator-result">
                                    <span>Calculated GPA:</span>
                                    <strong>{calculateWhatIfGPA}</strong>
                                </div>
                            </div>

                            <div className="calculator-courses">
                                {calculatorCourses.map((course, idx) => (
                                    <div key={idx} className="calculator-row">
                                        <input
                                            type="text"
                                            placeholder="Course name"
                                            value={course.name}
                                            onChange={(e) => updateCalculatorCourse(idx, 'name', e.target.value)}
                                        />
                                        <select
                                            value={course.credits}
                                            onChange={(e) => updateCalculatorCourse(idx, 'credits', e.target.value)}
                                        >
                                            {[1, 2, 3, 4, 5].map(c => (
                                                <option key={c} value={c}>{c} credits</option>
                                            ))}
                                        </select>
                                        <select
                                            value={course.grade}
                                            onChange={(e) => updateCalculatorCourse(idx, 'grade', e.target.value)}
                                        >
                                            {Object.keys(gradePoints).map(g => (
                                                <option key={g} value={g}>{g}</option>
                                            ))}
                                        </select>
                                        <button
                                            className="remove-course-btn"
                                            onClick={() => removeCalculatorCourse(idx)}
                                            disabled={calculatorCourses.length === 1}
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <button className="add-course-btn" onClick={addCalculatorCourse}>
                                <Plus size={16} />
                                Add Course
                            </button>

                            <div className="target-gpa-section">
                                <h4>Target GPA Calculator</h4>
                                <div className="target-input-row">
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="4.0"
                                        placeholder="Enter target GPA"
                                        value={targetGPA}
                                        onChange={(e) => setTargetGPA(e.target.value)}
                                    />
                                    {targetGPA && (
                                        <div className={`target-result ${calculateRequiredGPA()?.achievable ? 'achievable' : 'not-achievable'}`}>
                                            Required GPA: <strong>{calculateRequiredGPA()?.value}</strong>
                                            {!calculateRequiredGPA()?.achievable && <span>(Not possible)</span>}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Courses Grid */}
                    <div className="courses-grid">
                        {courses.map(course => {
                            const avg = calculateAverage(course.grades)
                            const trend = getTrend(course.grades)
                            const isExpanded = expandedCourses[course.id]

                            return (
                                <div key={course.id} className="course-card">
                                    <div
                                        className="course-header"
                                        onClick={() => toggleCourseExpand(course.id)}
                                    >
                                        <div className="course-info">
                                            <span className="course-code">{course.code}</span>
                                            <h3>{course.name}</h3>
                                            <span className="course-credits">{course.credits} credits</span>
                                        </div>
                                        <div className="course-grade-display">
                                            <div className={`average-badge ${getGradeColor(avg)}`}>
                                                <span className="letter">{course.letterGrade || getGradeLetter(avg)}</span>
                                                <span className="percentage">{avg}%</span>
                                            </div>
                                            <button className="expand-btn">
                                                {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                                            </button>
                                        </div>
                                    </div>

                                    <GradeBar percentage={avg} />

                                    <div className="trend-indicator">
                                        {trend === 'up' && <><TrendingUp size={16} className="trend-up" /> Improving</>}
                                        {trend === 'down' && <><TrendingDown size={16} className="trend-down" /> Needs attention</>}
                                        {trend === 'neutral' && <><Minus size={16} /> Stable</>}
                                    </div>

                                    {isExpanded && (
                                        <div className="grades-list">
                                            <div className="grades-list-header">
                                                <h4>Assignments</h4>
                                                <button
                                                    className="add-assignment-btn"
                                                    onClick={(e) => {
                                                        e.stopPropagation()
                                                        setAddingToCourseId(course.id)
                                                    }}
                                                >
                                                    <Plus size={14} /> Add Assignment
                                                </button>
                                            </div>
                                            {course.grades.length === 0 ? (
                                                <p className="no-grades">No assignments added yet.</p>
                                            ) : (
                                                course.grades.map((grade, idx) => (
                                                    <div key={idx} className="grade-item">
                                                        <div className="grade-info">
                                                            <span className="assignment">{grade.assignment}</span>
                                                            <div className="grade-meta">
                                                                {grade.date && <span className="date">{new Date(grade.date).toLocaleDateString()}</span>}
                                                                {grade.weight > 0 && <span className="weight">Weight: {grade.weight}%</span>}
                                                            </div>
                                                        </div>
                                                        <div className="grade-score">
                                                            <span className="raw-score">{grade.score}/{grade.maxScore}</span>
                                                            <span className={`percentage ${getGradeColor((grade.score / grade.maxScore) * 100)}`}>
                                                                {((grade.score / grade.maxScore) * 100).toFixed(0)}%
                                                            </span>
                                                            <button
                                                                className="delete-assignment-btn"
                                                                onClick={(e) => {
                                                                    e.stopPropagation()
                                                                    handleDeleteAssignment(grade.id)
                                                                }}
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}

            {/* Add Assignment Modal */}
            {addingToCourseId && (
                <div className="modal-overlay" onClick={() => setAddingToCourseId(null)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Add New Assignment</h3>
                            <button onClick={() => setAddingToCourseId(null)}><X size={20} /></button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Assignment Name</label>
                                <input
                                    type="text"
                                    value={assignmentForm.name}
                                    onChange={(e) => setAssignmentForm({ ...assignmentForm, name: e.target.value })}
                                    placeholder="e.g. Midterm Exam"
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Score</label>
                                    <input
                                        type="number"
                                        value={assignmentForm.score}
                                        onChange={(e) => setAssignmentForm({ ...assignmentForm, score: e.target.value })}
                                        placeholder="0"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Max Score</label>
                                    <input
                                        type="number"
                                        value={assignmentForm.maxScore}
                                        onChange={(e) => setAssignmentForm({ ...assignmentForm, maxScore: e.target.value })}
                                        placeholder="100"
                                    />
                                </div>
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Weight (%)</label>
                                    <input
                                        type="number"
                                        value={assignmentForm.weight}
                                        onChange={(e) => setAssignmentForm({ ...assignmentForm, weight: e.target.value })}
                                        placeholder="Optional"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Date</label>
                                    <input
                                        type="date"
                                        value={assignmentForm.date}
                                        onChange={(e) => setAssignmentForm({ ...assignmentForm, date: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setAddingToCourseId(null)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleAddAssignment}>Add Assignment</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default GradesPage
