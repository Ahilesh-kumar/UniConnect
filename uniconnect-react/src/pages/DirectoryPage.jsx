import { useState, useMemo } from 'react'
import { Search, Filter, MapPin, Briefcase, GraduationCap, UserPlus, UserCheck, MessageSquare, X, Mail, Phone, Globe, Award, Star, SortAsc, SortDesc, Users, BookOpen } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useNavigate } from 'react-router-dom'
import './DirectoryPage.css'

function DirectoryPage() {
    const { data, toggleConnection } = useApp()
    const navigate = useNavigate()
    const [searchQuery, setSearchQuery] = useState('')
    const [roleFilter, setRoleFilter] = useState('all')
    const [industryFilter, setIndustryFilter] = useState('all')
    const [yearFilter, setYearFilter] = useState('all')
    const [skillFilter, setSkillFilter] = useState('')
    const [sortBy, setSortBy] = useState('name')
    const [sortOrder, setSortOrder] = useState('asc')
    const [selectedPerson, setSelectedPerson] = useState(null)

    // Extended people data including teachers and students
    const allPeople = useMemo(() => {
        const teachers = [
            { id: 't1', name: 'Dr. Sarah Mitchell', role: 'Professor', type: 'teacher', department: 'Computer Science', avatar: 'https://ui-avatars.com/api/?name=Sarah+Mitchell&background=6366f1&color=fff', email: 'sarah.mitchell@university.edu', phone: '+1 555-0101', office: 'Tech Building 301', specialization: 'Machine Learning', courses: ['CS301', 'CS405'], skills: ['AI', 'Deep Learning', 'Python'], rating: 4.8, connections: 245, bio: 'Leading researcher in AI and machine learning with 15+ years of experience.', isConnected: false },
            { id: 't2', name: 'Prof. James Wilson', role: 'Associate Professor', type: 'teacher', department: 'Software Engineering', avatar: 'https://ui-avatars.com/api/?name=James+Wilson&background=10b981&color=fff', email: 'j.wilson@university.edu', phone: '+1 555-0102', office: 'Engineering Hall 205', specialization: 'Cloud Computing', courses: ['SE201', 'SE350'], skills: ['AWS', 'DevOps', 'Architecture'], rating: 4.6, connections: 189, bio: 'Expert in cloud architecture and distributed systems.', isConnected: true },
            { id: 't3', name: 'Dr. Emily Chen', role: 'Assistant Professor', type: 'teacher', department: 'Data Science', avatar: 'https://ui-avatars.com/api/?name=Emily+Chen&background=ec4899&color=fff', email: 'e.chen@university.edu', phone: '+1 555-0103', office: 'Science Center 412', specialization: 'Big Data', courses: ['DS101', 'DS310'], skills: ['Spark', 'Hadoop', 'Statistics'], rating: 4.9, connections: 156, bio: 'Passionate about making data science accessible to everyone.', isConnected: false }
        ]

        const students = [
            { id: 's1', name: 'Alex Rivera', role: 'Senior', type: 'student', major: 'Computer Science', avatar: 'https://ui-avatars.com/api/?name=Alex+Rivera&background=f59e0b&color=fff', graduationYear: 2025, gpa: 3.8, skills: ['React', 'Node.js', 'Python'], interests: ['AI', 'Web Dev'], connections: 78, bio: 'Passionate about building user-friendly web applications.', isConnected: false },
            { id: 's2', name: 'Maya Johnson', role: 'Junior', type: 'student', major: 'Data Science', avatar: 'https://ui-avatars.com/api/?name=Maya+Johnson&background=8b5cf6&color=fff', graduationYear: 2026, gpa: 3.9, skills: ['Python', 'ML', 'SQL'], interests: ['Machine Learning', 'Analytics'], connections: 65, bio: 'Data enthusiast exploring the intersection of AI and healthcare.', isConnected: true },
            { id: 's3', name: 'Ryan Park', role: 'Senior', type: 'student', major: 'Software Engineering', avatar: 'https://ui-avatars.com/api/?name=Ryan+Park&background=14b8a6&color=fff', graduationYear: 2025, gpa: 3.7, skills: ['Java', 'Kubernetes', 'Go'], interests: ['Cloud', 'Backend'], connections: 92, bio: 'Building scalable backend systems and microservices.', isConnected: false }
        ]

        const directoryData = data?.directory || []
        const alumni = directoryData.map(a => ({
            ...a,
            type: 'alumni',
            skills: a.industry ? [a.industry, 'Leadership', 'Mentoring'] : ['Leadership', 'Mentoring']
        }))

        return [...alumni, ...teachers, ...students]
    }, [data?.directory])

    // Get unique values for filters
    const directoryData = data?.directory || []
    const allSkills = useMemo(() => [...new Set(allPeople.flatMap(p => p.skills || []))].sort(), [allPeople])
    const industries = [...new Set(directoryData.map(a => a.industry).filter(Boolean))]
    const years = [...new Set([...directoryData.map(a => a.graduationYear).filter(Boolean), 2025, 2026])].sort((a, b) => b - a)

    // Filter and sort people
    const filteredPeople = useMemo(() => {
        let result = allPeople.filter(person => {
            const matchesSearch = person.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (person.company || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (person.role || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (person.department || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                (person.major || '').toLowerCase().includes(searchQuery.toLowerCase())
            const matchesRole = roleFilter === 'all' || person.type === roleFilter
            const matchesIndustry = industryFilter === 'all' || person.industry === industryFilter
            const matchesYear = yearFilter === 'all' || person.graduationYear === parseInt(yearFilter)
            const matchesSkill = !skillFilter || (person.skills || []).some(s => s.toLowerCase().includes(skillFilter.toLowerCase()))
            return matchesSearch && matchesRole && matchesIndustry && matchesYear && matchesSkill
        })

        // Sort
        result.sort((a, b) => {
            let comparison = 0
            switch (sortBy) {
                case 'name': comparison = a.name.localeCompare(b.name); break
                case 'connections': comparison = (b.connections || 0) - (a.connections || 0); break
                case 'year': comparison = (b.graduationYear || 0) - (a.graduationYear || 0); break
                default: comparison = 0
            }
            return sortOrder === 'asc' ? comparison : -comparison
        })

        return result
    }, [allPeople, searchQuery, roleFilter, industryFilter, yearFilter, skillFilter, sortBy, sortOrder])

    const getTypeIcon = (type) => {
        switch (type) {
            case 'teacher': return <BookOpen size={14} />
            case 'student': return <GraduationCap size={14} />
            default: return <Briefcase size={14} />
        }
    }

    const getTypeLabel = (type) => {
        switch (type) {
            case 'teacher': return 'Faculty'
            case 'student': return 'Student'
            default: return 'Alumni'
        }
    }

    return (
        <div className="directory-page">
            <div className="page-header">
                <div className="header-content">
                    <h1>👥 People Directory</h1>
                    <p>Connect with alumni, teachers, and fellow students</p>
                </div>
            </div>

            {/* Role Filter Tabs */}
            <div className="role-tabs">
                {[{ key: 'all', label: 'All People', icon: <Users size={16} /> },
                { key: 'alumni', label: 'Alumni', icon: <Briefcase size={16} /> },
                { key: 'teacher', label: 'Faculty', icon: <BookOpen size={16} /> },
                { key: 'student', label: 'Students', icon: <GraduationCap size={16} /> }
                ].map(tab => (
                    <button key={tab.key} className={`role-tab ${roleFilter === tab.key ? 'active' : ''}`} onClick={() => setRoleFilter(tab.key)}>
                        {tab.icon} {tab.label}
                        <span className="tab-count">{tab.key === 'all' ? allPeople.length : allPeople.filter(p => p.type === tab.key).length}</span>
                    </button>
                ))}
            </div>

            {/* Filters */}
            <div className="directory-toolbar">
                <div className="search-box">
                    <Search size={18} />
                    <input type="text" placeholder="Search by name, company, role, or skill..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>

                <div className="filter-group">
                    <Filter size={18} />
                    <select value={industryFilter} onChange={(e) => setIndustryFilter(e.target.value)}>
                        <option value="all">All Industries</option>
                        {industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                    </select>
                </div>

                <div className="filter-group">
                    <GraduationCap size={18} />
                    <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}>
                        <option value="all">All Years</option>
                        {years.map(year => <option key={year} value={year}>Class of {year}</option>)}
                    </select>
                </div>

                <div className="filter-group">
                    <Award size={18} />
                    <select value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)}>
                        <option value="">All Skills</option>
                        {allSkills.map(skill => <option key={skill} value={skill}>{skill}</option>)}
                    </select>
                </div>

                <div className="sort-group">
                    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                        <option value="name">Sort by Name</option>
                        <option value="connections">Sort by Connections</option>
                        <option value="year">Sort by Year</option>
                    </select>
                    <button className="sort-order-btn" onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}>
                        {sortOrder === 'asc' ? <SortAsc size={18} /> : <SortDesc size={18} />}
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="directory-stats">
                <div className="stat"><span className="stat-number">{filteredPeople.length}</span><span className="stat-label">Results</span></div>
                <div className="stat"><span className="stat-number">{allPeople.filter(p => p.isConnected).length}</span><span className="stat-label">Connected</span></div>
                <div className="stat"><span className="stat-number">{industries.length}</span><span className="stat-label">Industries</span></div>
            </div>

            {/* People Grid */}
            <div className="alumni-grid">
                {filteredPeople.map(person => (
                    <div key={person.id} className="alumni-card" onClick={() => setSelectedPerson(person)}>
                        <div className="alumni-header">
                            <img src={person.avatar} alt={person.name} className="alumni-avatar" />
                            <span className={`type-badge ${person.type}`}>{getTypeIcon(person.type)} {getTypeLabel(person.type)}</span>
                            {person.isConnected && <span className="connected-badge"><UserCheck size={14} /></span>}
                        </div>

                        <div className="alumni-content">
                            <h3>{person.name}</h3>
                            <p className="alumni-role">{person.role} {person.department ? `• ${person.department}` : ''}</p>

                            <div className="alumni-details">
                                {person.company && <span className="detail"><Briefcase size={14} />{person.company}</span>}
                                {person.major && <span className="detail"><BookOpen size={14} />{person.major}</span>}
                                {person.location && <span className="detail"><MapPin size={14} />{person.location}</span>}
                                {person.graduationYear && <span className="detail"><GraduationCap size={14} />Class of {person.graduationYear}</span>}
                                {person.rating && <span className="detail"><Star size={14} style={{ color: '#fbbf24' }} />{person.rating}/5.0</span>}
                            </div>

                            {person.skills && (
                                <div className="skill-tags">
                                    {person.skills.slice(0, 3).map(skill => <span key={skill} className="skill-tag">{skill}</span>)}
                                    {person.skills.length > 3 && <span className="skill-tag more">+{person.skills.length - 3}</span>}
                                </div>
                            )}

                            <div className="alumni-stats">
                                <span className="industry-badge">{person.industry || person.department || person.major}</span>
                                <span className="connections">{person.connections} connections</span>
                            </div>
                        </div>

                        <div className="alumni-actions" onClick={e => e.stopPropagation()}>
                            <button className={`connect-btn ${person.isConnected ? 'connected' : ''}`} onClick={() => toggleConnection(person.id)}>
                                {person.isConnected ? <><UserCheck size={18} />Connected</> : <><UserPlus size={18} />Connect</>}
                            </button>
                            <button className="message-btn" onClick={() => navigate('/messages')}><MessageSquare size={18} /></button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredPeople.length === 0 && (
                <div className="empty-state">
                    <div className="empty-icon">🔍</div>
                    <h3>No people found</h3>
                    <p>Try adjusting your search or filters</p>
                </div>
            )}

            {/* Profile Preview Modal */}
            {selectedPerson && (
                <div className="modal-overlay" onClick={() => setSelectedPerson(null)}>
                    <div className="modal profile-modal" onClick={e => e.stopPropagation()}>
                        <button className="close-modal" onClick={() => setSelectedPerson(null)}><X size={20} /></button>
                        <div className="profile-header">
                            <img src={selectedPerson.avatar} alt={selectedPerson.name} className="profile-avatar" />
                            <div className="profile-info">
                                <h2>{selectedPerson.name}</h2>
                                <p className="profile-title">{selectedPerson.role}</p>
                                <span className={`type-badge ${selectedPerson.type}`}>{getTypeLabel(selectedPerson.type)}</span>
                            </div>
                        </div>
                        <div className="profile-body">
                            <p className="profile-bio">{selectedPerson.bio}</p>
                            <div className="profile-details">
                                {selectedPerson.email && <div className="profile-detail"><Mail size={16} />{selectedPerson.email}</div>}
                                {selectedPerson.phone && <div className="profile-detail"><Phone size={16} />{selectedPerson.phone}</div>}
                                {selectedPerson.company && <div className="profile-detail"><Briefcase size={16} />{selectedPerson.company}</div>}
                                {selectedPerson.location && <div className="profile-detail"><MapPin size={16} />{selectedPerson.location}</div>}
                                {selectedPerson.office && <div className="profile-detail"><MapPin size={16} />{selectedPerson.office}</div>}
                            </div>
                            {selectedPerson.skills && (
                                <div className="profile-skills">
                                    <h4>Skills & Expertise</h4>
                                    <div className="skill-tags">{selectedPerson.skills.map(s => <span key={s} className="skill-tag">{s}</span>)}</div>
                                </div>
                            )}
                            <div className="profile-actions">
                                <button className={`connect-btn ${selectedPerson.isConnected ? 'connected' : ''}`} onClick={() => toggleConnection(selectedPerson.id)}>
                                    {selectedPerson.isConnected ? <><UserCheck size={18} />Connected</> : <><UserPlus size={18} />Connect</>}
                                </button>
                                <button className="message-btn-full" onClick={() => { setSelectedPerson(null); navigate('/messages') }}>
                                    <MessageSquare size={18} />Send Message
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default DirectoryPage
