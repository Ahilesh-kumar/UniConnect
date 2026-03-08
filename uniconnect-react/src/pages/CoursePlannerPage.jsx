import { useState, useEffect, useRef } from 'react'
import { Calendar, Plus, ChevronLeft, ChevronRight, BookOpen, Clock, Users, Trash2 } from 'lucide-react'
import './CoursePlannerPage.css'

function CoursePlannerPage() {
    const [semesters, setSemesters] = useState([])
    const [currentSemester, setCurrentSemester] = useState(0)
    const [showAddCourse, setShowAddCourse] = useState(false)
    const [newCourse, setNewCourse] = useState({ name: '', code: '', credits: 3, time: '', professor: '' })
    const [availableCourses, setAvailableCourses] = useState([])

    useEffect(() => {
        // Sample data
        setSemesters([
            {
                id: 1,
                name: 'Fall 2024',
                courses: [
                    { id: 1, name: 'Data Structures', code: 'CS301', credits: 4, time: 'MWF 10:00 AM', professor: 'Dr. Smith', color: '#6366f1' },
                    { id: 2, name: 'Machine Learning', code: 'CS401', credits: 3, time: 'TTh 2:00 PM', professor: 'Dr. Johnson', color: '#ec4899' },
                    { id: 3, name: 'Database Systems', code: 'CS350', credits: 3, time: 'MWF 1:00 PM', professor: 'Dr. Williams', color: '#10b981' }
                ],
                totalCredits: 10
            },
            {
                id: 2,
                name: 'Spring 2025',
                courses: [
                    { id: 4, name: 'Operating Systems', code: 'CS320', credits: 4, time: 'MWF 9:00 AM', professor: 'Dr. Brown', color: '#f59e0b' },
                    { id: 5, name: 'Computer Networks', code: 'CS360', credits: 3, time: 'TTh 11:00 AM', professor: 'Dr. Davis', color: '#8b5cf6' }
                ],
                totalCredits: 7
            },
            {
                id: 3,
                name: 'Fall 2025',
                courses: [],
                totalCredits: 0
            }
        ])

        setAvailableCourses([
            { id: 101, name: 'Artificial Intelligence', code: 'CS420', credits: 3, time: 'MWF 11:00 AM', professor: 'Dr. Lee' },
            { id: 102, name: 'Software Engineering', code: 'CS340', credits: 3, time: 'TTh 3:00 PM', professor: 'Dr. Martin' },
            { id: 103, name: 'Computer Graphics', code: 'CS380', credits: 3, time: 'MWF 2:00 PM', professor: 'Dr. Taylor' },
            { id: 104, name: 'Cybersecurity', code: 'CS450', credits: 3, time: 'TTh 9:00 AM', professor: 'Dr. Anderson' },
            { id: 105, name: 'Cloud Computing', code: 'CS470', credits: 3, time: 'MWF 3:00 PM', professor: 'Dr. Thomas' }
        ])
    }, [])

    const idCounter = useRef(1000)

    const addCourse = (course) => {
        const colors = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4']
        idCounter.current += 1
        const newCourseWithColor = {
            ...course,
            id: idCounter.current,
            color: colors[idCounter.current % colors.length]
        }

        setSemesters(semesters.map((sem, idx) =>
            idx === currentSemester
                ? {
                    ...sem,
                    courses: [...sem.courses, newCourseWithColor],
                    totalCredits: sem.totalCredits + course.credits
                }
                : sem
        ))
        setShowAddCourse(false)
    }

    const removeCourse = (courseId) => {
        setSemesters(semesters.map((sem, idx) => {
            if (idx === currentSemester) {
                const course = sem.courses.find(c => c.id === courseId)
                return {
                    ...sem,
                    courses: sem.courses.filter(c => c.id !== courseId),
                    totalCredits: sem.totalCredits - (course?.credits || 0)
                }
            }
            return sem
        }))
    }

    const addNewSemester = () => {
        const lastSem = semesters[semesters.length - 1]
        const [season, year] = lastSem?.name.split(' ') || ['Spring', '2025']
        const newSeason = season === 'Fall' ? 'Spring' : 'Fall'
        const newYear = season === 'Fall' ? parseInt(year) + 1 : year

        setSemesters([...semesters, {
            id: Date.now(),
            name: `${newSeason} ${newYear}`,
            courses: [],
            totalCredits: 0
        }])
    }

    const totalCompletedCredits = semesters.slice(0, currentSemester).reduce((sum, sem) => sum + sem.totalCredits, 0)
    const currentSemesterData = semesters[currentSemester]

    return (
        <div className="planner-page">
            <div className="planner-header">
                <div className="header-content">
                    <Calendar size={28} className="header-icon" />
                    <div>
                        <h1>Course Planner</h1>
                        <p>Plan your academic journey semester by semester</p>
                    </div>
                </div>
            </div>

            <div className="planner-content">
                <div className="semester-nav">
                    <button
                        className="nav-btn"
                        disabled={currentSemester === 0}
                        onClick={() => setCurrentSemester(prev => prev - 1)}
                    >
                        <ChevronLeft size={20} />
                    </button>

                    <div className="semester-tabs">
                        {semesters.map((sem, idx) => (
                            <button
                                key={sem.id}
                                className={`semester-tab ${idx === currentSemester ? 'active' : ''}`}
                                onClick={() => setCurrentSemester(idx)}
                            >
                                {sem.name}
                                <span className="credit-badge">{sem.totalCredits} cr</span>
                            </button>
                        ))}
                        <button className="add-semester-btn" onClick={addNewSemester}>
                            <Plus size={16} />
                        </button>
                    </div>

                    <button
                        className="nav-btn"
                        disabled={currentSemester === semesters.length - 1}
                        onClick={() => setCurrentSemester(prev => prev + 1)}
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>

                <div className="progress-section">
                    <div className="progress-info">
                        <h3>Degree Progress</h3>
                        <span>{totalCompletedCredits + (currentSemesterData?.totalCredits || 0)} / 120 credits</span>
                    </div>
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{ width: `${((totalCompletedCredits + (currentSemesterData?.totalCredits || 0)) / 120) * 100}%` }}
                        />
                    </div>
                </div>

                <div className="semester-content">
                    <div className="semester-header">
                        <h2>{currentSemesterData?.name}</h2>
                        <div className="semester-stats">
                            <span><BookOpen size={16} /> {currentSemesterData?.courses.length} courses</span>
                            <span><Clock size={16} /> {currentSemesterData?.totalCredits} credits</span>
                        </div>
                        <button className="btn btn-primary" onClick={() => setShowAddCourse(true)}>
                            <Plus size={16} />
                            Add Course
                        </button>
                    </div>

                    {currentSemesterData?.courses.length === 0 ? (
                        <div className="empty-state">
                            <BookOpen size={48} />
                            <h3>No courses planned</h3>
                            <p>Start adding courses to this semester</p>
                            <button className="btn btn-primary" onClick={() => setShowAddCourse(true)}>
                                <Plus size={16} />
                                Add Your First Course
                            </button>
                        </div>
                    ) : (
                        <div className="courses-grid">
                            {currentSemesterData?.courses.map(course => (
                                <div
                                    key={course.id}
                                    className="course-card"
                                    style={{ borderColor: course.color }}
                                >
                                    <div className="course-header" style={{ background: `${course.color}20` }}>
                                        <span className="course-code" style={{ color: course.color }}>{course.code}</span>
                                        <button className="remove-btn" onClick={() => removeCourse(course.id)}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                    <div className="course-body">
                                        <h3>{course.name}</h3>
                                        <div className="course-details">
                                            <span><Clock size={14} /> {course.time}</span>
                                            <span><Users size={14} /> {course.professor}</span>
                                            <span className="credits-badge">{course.credits} credits</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Weekly Schedule Preview */}
                {currentSemesterData?.courses.length > 0 && (
                    <div className="schedule-preview">
                        <h3>Weekly Schedule</h3>
                        <div className="schedule-grid">
                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(day => (
                                <div key={day} className="schedule-day">
                                    <div className="day-header">{day}</div>
                                    <div className="day-slots">
                                        {currentSemesterData.courses
                                            .filter(c => {
                                                if (c.time.includes('MWF') && ['Mon', 'Wed', 'Fri'].includes(day)) return true
                                                if (c.time.includes('TTh') && ['Tue', 'Thu'].includes(day)) return true
                                                return false
                                            })
                                            .map(c => (
                                                <div
                                                    key={c.id}
                                                    className="schedule-slot"
                                                    style={{ background: `${c.color}30`, borderLeft: `3px solid ${c.color}` }}
                                                >
                                                    <span className="slot-code">{c.code}</span>
                                                    <span className="slot-time">{c.time.replace('MWF ', '').replace('TTh ', '')}</span>
                                                </div>
                                            ))
                                        }
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Add Course Modal */}
            {showAddCourse && (
                <div className="modal-overlay">
                    <div className="modal add-course-modal">
                        <div className="modal-header">
                            <h3>Add Course</h3>
                            <button onClick={() => setShowAddCourse(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <h4>Available Courses</h4>
                            <div className="available-courses">
                                {availableCourses.map(course => (
                                    <div key={course.id} className="available-course">
                                        <div className="course-info">
                                            <span className="code">{course.code}</span>
                                            <span className="name">{course.name}</span>
                                            <span className="details">{course.credits} cr • {course.time}</span>
                                        </div>
                                        <button className="add-btn" onClick={() => addCourse(course)}>
                                            <Plus size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>

                            <div className="divider">or add custom</div>

                            <div className="custom-course-form">
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Course Code</label>
                                        <input
                                            type="text"
                                            value={newCourse.code}
                                            onChange={(e) => setNewCourse({ ...newCourse, code: e.target.value })}
                                            placeholder="CS400"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Credits</label>
                                        <input
                                            type="number"
                                            value={newCourse.credits}
                                            onChange={(e) => setNewCourse({ ...newCourse, credits: parseInt(e.target.value) })}
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Course Name</label>
                                    <input
                                        type="text"
                                        value={newCourse.name}
                                        onChange={(e) => setNewCourse({ ...newCourse, name: e.target.value })}
                                        placeholder="Course Name"
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Time</label>
                                        <input
                                            type="text"
                                            value={newCourse.time}
                                            onChange={(e) => setNewCourse({ ...newCourse, time: e.target.value })}
                                            placeholder="MWF 10:00 AM"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Professor</label>
                                        <input
                                            type="text"
                                            value={newCourse.professor}
                                            onChange={(e) => setNewCourse({ ...newCourse, professor: e.target.value })}
                                            placeholder="Dr. Smith"
                                        />
                                    </div>
                                </div>
                                <button
                                    className="btn btn-primary"
                                    onClick={() => addCourse(newCourse)}
                                    disabled={!newCourse.name || !newCourse.code}
                                >
                                    Add Custom Course
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default CoursePlannerPage
