import { useState, useEffect } from 'react'
import { Search, MapPin, Clock, Bookmark, BookmarkCheck, ExternalLink, Filter, DollarSign, Building2, Users, Star, TrendingUp, CheckCircle, XCircle, Calendar, Briefcase, X, ChevronRight, Eye, Plus, Edit2, Trash2, BarChart3 } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../context/AuthContext'
import './JobsPage.css'

const API_URL = 'http://localhost:5000/api'

function JobsPage() {
    const { toggleSaveJob, applyToJob } = useApp()
    const { user } = useAuth()
    // Teachers, recruiters, and admins manage jobs - they don't apply to them
    const isRecruiter = user?.role === 'recruiter' || user?.role === 'admin' || user?.role === 'teacher'
    const [jobs, setJobs] = useState([])
    const [filter, setFilter] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedJob, setSelectedJob] = useState(null)
    const [_loading, setLoading] = useState(true)
    const [toast, setToast] = useState(null)
    const [showCompanyModal, setShowCompanyModal] = useState(false)
    const [selectedCompany, setSelectedCompany] = useState(null)
    const [showTracker, setShowTracker] = useState(false)
    const [applications, setApplications] = useState([])
    const [locationFilter, setLocationFilter] = useState('all')
    const [salaryFilter, setSalaryFilter] = useState('all')
    const [showFilters, setShowFilters] = useState(false)

    // Company profiles data
    const companyProfiles = {
        'Google': {
            name: 'Google',
            logo: 'https://ui-avatars.com/api/?name=Google&background=4285F4&color=fff',
            description: 'Google LLC is an American multinational technology company focusing on search engine technology, online advertising, cloud computing, and AI.',
            industry: 'Technology',
            size: '100,000+ employees',
            founded: '1998',
            headquarters: 'Mountain View, CA',
            rating: 4.5,
            reviewCount: 12500,
            benefits: ['Health Insurance', 'Stock Options', '401k Match', 'Free Meals', 'Gym Membership', 'Parental Leave'],
            culture: ['Innovation-focused', 'Work-life balance', 'Diverse & Inclusive', 'Learning opportunities'],
            alumniCount: 28,
            openPositions: 3,
            website: 'https://careers.google.com'
        },
        'Meta': {
            name: 'Meta',
            logo: 'https://ui-avatars.com/api/?name=Meta&background=0668E1&color=fff',
            description: 'Meta Platforms, Inc. builds technologies that help people connect, find communities, and grow businesses.',
            industry: 'Technology',
            size: '70,000+ employees',
            founded: '2004',
            headquarters: 'Menlo Park, CA',
            rating: 4.3,
            reviewCount: 8900,
            benefits: ['Health Insurance', 'RSUs', '401k', 'Free Food', 'Transportation', 'Wellness Programs'],
            culture: ['Move Fast', 'Be Bold', 'Focus on Impact', 'Open Culture'],
            alumniCount: 15,
            openPositions: 2,
            website: 'https://metacareers.com'
        },
        'Amazon': {
            name: 'Amazon',
            logo: 'https://ui-avatars.com/api/?name=Amazon&background=FF9900&color=fff',
            description: 'Amazon is a multinational technology company focusing on e-commerce, cloud computing, artificial intelligence, and digital streaming.',
            industry: 'Technology / E-commerce',
            size: '1,500,000+ employees',
            founded: '1994',
            headquarters: 'Seattle, WA',
            rating: 4.0,
            reviewCount: 45000,
            benefits: ['Health Coverage', 'Stock Options', 'Career Choice', 'Parental Leave', 'Employee Discount'],
            culture: ['Customer Obsession', 'Ownership', 'Invent and Simplify', 'Bias for Action'],
            alumniCount: 42,
            openPositions: 5,
            website: 'https://amazon.jobs'
        },
        'Microsoft': {
            name: 'Microsoft',
            logo: 'https://ui-avatars.com/api/?name=Microsoft&background=00A4EF&color=fff',
            description: 'Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide.',
            industry: 'Technology',
            size: '200,000+ employees',
            founded: '1975',
            headquarters: 'Redmond, WA',
            rating: 4.4,
            reviewCount: 32000,
            benefits: ['Health Insurance', 'ESPP', '401k Match', 'Fitness Center', 'Tuition Reimbursement'],
            culture: ['Growth Mindset', 'Diversity & Inclusion', 'One Microsoft', 'Customer Focus'],
            alumniCount: 35,
            openPositions: 4,
            website: 'https://careers.microsoft.com'
        },
        'OpenAI': {
            name: 'OpenAI',
            logo: 'https://ui-avatars.com/api/?name=OpenAI&background=10A37F&color=fff',
            description: 'OpenAI is an AI research and deployment company dedicated to ensuring artificial general intelligence benefits all of humanity.',
            industry: 'Artificial Intelligence',
            size: '1,000+ employees',
            founded: '2015',
            headquarters: 'San Francisco, CA',
            rating: 4.8,
            reviewCount: 450,
            benefits: ['Competitive Salary', 'Equity', 'Health Insurance', 'Unlimited PTO', 'Remote Work'],
            culture: ['Mission-driven', 'Research Excellence', 'Collaborative', 'Cutting-edge'],
            alumniCount: 5,
            openPositions: 8,
            website: 'https://openai.com/careers'
        },
        'Stripe': {
            name: 'Stripe',
            logo: 'https://ui-avatars.com/api/?name=Stripe&background=635BFF&color=fff',
            description: 'Stripe is a financial infrastructure platform for businesses, building economic infrastructure for the internet.',
            industry: 'FinTech',
            size: '8,000+ employees',
            founded: '2010',
            headquarters: 'San Francisco, CA',
            rating: 4.6,
            reviewCount: 2100,
            benefits: ['Health Insurance', 'Equity', '401k', 'Learning Budget', 'Home Office Setup'],
            culture: ['User-focused', 'Move with urgency', 'Trust & transparency', 'Macro optimism'],
            alumniCount: 8,
            openPositions: 3,
            website: 'https://stripe.com/jobs'
        },
        'Apple': {
            name: 'Apple',
            logo: 'https://ui-avatars.com/api/?name=Apple&background=000000&color=fff',
            description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories.',
            industry: 'Technology / Consumer Electronics',
            size: '150,000+ employees',
            founded: '1976',
            headquarters: 'Cupertino, CA',
            rating: 4.3,
            reviewCount: 28000,
            benefits: ['Health Insurance', 'Stock Purchase', 'Product Discounts', 'Wellness', 'Education'],
            culture: ['Innovation', 'Excellence', 'Secrecy', 'Design-focused'],
            alumniCount: 22,
            openPositions: 2,
            website: 'https://jobs.apple.com'
        },
        'Netflix': {
            name: 'Netflix',
            logo: 'https://ui-avatars.com/api/?name=Netflix&background=E50914&color=fff',
            description: 'Netflix, Inc. is a streaming entertainment service offering TV series, documentaries, feature films, and mobile games.',
            industry: 'Entertainment / Technology',
            size: '12,000+ employees',
            founded: '1997',
            headquarters: 'Los Gatos, CA',
            rating: 4.4,
            reviewCount: 3500,
            benefits: ['Unlimited PTO', 'Stock Options', 'Top of Market Pay', 'Health Coverage', 'Parental Leave'],
            culture: ['Freedom & Responsibility', 'High Performance', 'Candid Feedback', 'Context not Control'],
            alumniCount: 12,
            openPositions: 2,
            website: 'https://jobs.netflix.com'
        }
    }

    // Fetch jobs on mount
    useEffect(() => {
        fetchJobs()
        loadApplications()
    }, [])

    const showToast = (message, type = 'info') => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3000)
    }

    // Load applications from localStorage
    const loadApplications = () => {
        const savedApplications = JSON.parse(localStorage.getItem('jobApplications') || '[]')
        setApplications(savedApplications)
    }

    // Load jobs from demo data (no backend needed)
    const fetchJobs = async () => {
        // Get saved jobs from localStorage
        const savedJobIds = JSON.parse(localStorage.getItem('savedJobs') || '[]')
        const appliedJobIds = JSON.parse(localStorage.getItem('appliedJobs') || '[]')

        // Demo job listings with enhanced data
        const demoJobs = [
            { id: 1, title: 'Software Engineer Intern', company: 'Google', location: 'Mountain View, CA', salary: '$45-55/hr', salaryMin: 45, type: 'Internship', postedDate: '2024-01-10', deadline: '2024-03-01', logo: 'https://ui-avatars.com/api/?name=Google&background=4285F4&color=fff', requirements: ['Python', 'JavaScript', 'React', 'Data Structures'], description: 'Work on cutting-edge projects with world-class engineers. You will be part of a team building products used by billions of users worldwide.', matchScore: 92 },
            { id: 2, title: 'Product Manager', company: 'Meta', location: 'Menlo Park, CA', salary: '$150-180k', salaryMin: 150, type: 'Full-time', postedDate: '2024-01-08', deadline: '2024-02-28', logo: 'https://ui-avatars.com/api/?name=Meta&background=0668E1&color=fff', requirements: ['Product Strategy', 'Analytics', 'Leadership', 'Stakeholder Management'], description: 'Lead product initiatives and drive impact across our family of apps. Define vision and strategy for new product features.', matchScore: 85 },
            { id: 3, title: 'Data Scientist', company: 'Amazon', location: 'Seattle, WA', salary: '$130-160k', salaryMin: 130, type: 'Full-time', postedDate: '2024-01-12', deadline: '2024-03-15', logo: 'https://ui-avatars.com/api/?name=Amazon&background=FF9900&color=fff', requirements: ['Python', 'Machine Learning', 'SQL', 'Statistics'], description: 'Use data to solve complex business problems. Build ML models that power recommendations and forecasting systems.', matchScore: 88 },
            { id: 4, title: 'Frontend Developer Intern', company: 'Microsoft', location: 'Redmond, WA', salary: '$40-50/hr', salaryMin: 40, type: 'Internship', postedDate: '2024-01-05', deadline: '2024-02-20', logo: 'https://ui-avatars.com/api/?name=Microsoft&background=00A4EF&color=fff', requirements: ['React', 'TypeScript', 'CSS', 'Git'], description: 'Build beautiful, responsive user interfaces for Microsoft products used by millions of enterprise customers.', matchScore: 90 },
            { id: 5, title: 'Machine Learning Engineer', company: 'OpenAI', location: 'San Francisco, CA', salary: '$200-250k', salaryMin: 200, type: 'Full-time', postedDate: '2024-01-14', deadline: '2024-04-01', logo: 'https://ui-avatars.com/api/?name=OpenAI&background=10A37F&color=fff', requirements: ['Deep Learning', 'PyTorch', 'Transformers', 'Research'], description: 'Work on advancing AI capabilities. Research and implement state-of-the-art machine learning models.', matchScore: 78 },
            { id: 6, title: 'Backend Engineer', company: 'Stripe', location: 'Remote', salary: '$140-170k', salaryMin: 140, type: 'Full-time', postedDate: '2024-01-11', deadline: '2024-03-10', logo: 'https://ui-avatars.com/api/?name=Stripe&background=635BFF&color=fff', requirements: ['Ruby', 'Go', 'PostgreSQL', 'API Design'], description: 'Build the infrastructure that powers internet commerce. Scale systems handling billions of dollars in payments.', matchScore: 82 },
            { id: 7, title: 'UX Design Intern', company: 'Apple', location: 'Cupertino, CA', salary: '$35-45/hr', salaryMin: 35, type: 'Internship', postedDate: '2024-01-09', deadline: '2024-02-25', logo: 'https://ui-avatars.com/api/?name=Apple&background=000000&color=fff', requirements: ['Figma', 'User Research', 'Prototyping', 'Visual Design'], description: 'Design intuitive experiences for Apple products. Work closely with engineers to bring designs to life.', matchScore: 75 },
            { id: 8, title: 'DevOps Engineer', company: 'Netflix', location: 'Los Gatos, CA', salary: '$160-190k', salaryMin: 160, type: 'Full-time', postedDate: '2024-01-13', deadline: '2024-03-20', logo: 'https://ui-avatars.com/api/?name=Netflix&background=E50914&color=fff', requirements: ['AWS', 'Kubernetes', 'CI/CD', 'Terraform'], description: 'Build and maintain the infrastructure that streams entertainment to 200+ million members worldwide.', matchScore: 80 }
        ]

        // Apply saved/applied status from localStorage
        const jobsWithStatus = demoJobs.map(job => ({
            ...job,
            saved: savedJobIds.includes(job.id),
            applied: appliedJobIds.includes(job.id)
        }))

        setJobs(jobsWithStatus)
        setLoading(false)
    }

    // Handle save job
    const handleSaveJob = (jobId) => {
        const updatedJobs = jobs.map(j => j.id === jobId ? { ...j, saved: !j.saved } : j)
        setJobs(updatedJobs)

        // Persist to localStorage
        const savedJobIds = updatedJobs.filter(j => j.saved).map(j => j.id)
        localStorage.setItem('savedJobs', JSON.stringify(savedJobIds))

        toggleSaveJob(jobId)
        const job = jobs.find(j => j.id === jobId)
        showToast(job?.saved ? 'Removed from saved' : 'Job saved!', 'success')
    }

    // Handle apply to job
    const handleApply = (jobId) => {
        const job = jobs.find(j => j.id === jobId)
        const updatedJobs = jobs.map(j => j.id === jobId ? { ...j, applied: true } : j)
        setJobs(updatedJobs)
        setSelectedJob(prev => prev?.id === jobId ? { ...prev, applied: true } : prev)

        // Persist to localStorage
        const appliedJobIds = updatedJobs.filter(j => j.applied).map(j => j.id)
        localStorage.setItem('appliedJobs', JSON.stringify(appliedJobIds))

        // Add to applications tracker
        const newApplication = {
            id: Date.now(),
            jobId: job.id,
            title: job.title,
            company: job.company,
            logo: job.logo,
            appliedDate: new Date().toISOString(),
            status: 'applied',
            deadline: job.deadline,
            notes: ''
        }
        const updatedApplications = [...applications, newApplication]
        setApplications(updatedApplications)
        localStorage.setItem('jobApplications', JSON.stringify(updatedApplications))

        applyToJob(jobId)
        showToast('Application submitted! 🎉', 'success')
    }

    // Update application status
    const updateApplicationStatus = (appId, newStatus) => {
        const updatedApplications = applications.map(app =>
            app.id === appId ? { ...app, status: newStatus } : app
        )
        setApplications(updatedApplications)
        localStorage.setItem('jobApplications', JSON.stringify(updatedApplications))
        showToast(`Status updated to ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`, 'success')
    }

    // Add note to application
    const updateApplicationNote = (appId, note) => {
        const updatedApplications = applications.map(app =>
            app.id === appId ? { ...app, notes: note } : app
        )
        setApplications(updatedApplications)
        localStorage.setItem('jobApplications', JSON.stringify(updatedApplications))
    }

    // View company profile
    const viewCompanyProfile = (companyName, e) => {
        if (e) e.stopPropagation()
        const profile = companyProfiles[companyName]
        if (profile) {
            setSelectedCompany(profile)
            setShowCompanyModal(true)
        }
    }

    const filteredJobs = jobs.filter(job => {
        const matchesSearch = job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.company?.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesFilter = filter === 'all' ||
            (filter === 'saved' && job.saved) ||
            (filter === 'applied' && job.applied) ||
            job.type?.toLowerCase().replace('-', '') === filter.toLowerCase()
        const matchesLocation = locationFilter === 'all' ||
            (locationFilter === 'remote' && job.location.toLowerCase() === 'remote') ||
            (locationFilter === 'california' && job.location.includes('CA')) ||
            (locationFilter === 'washington' && job.location.includes('WA'))
        const matchesSalary = salaryFilter === 'all' ||
            (salaryFilter === 'high' && job.salaryMin >= 150) ||
            (salaryFilter === 'medium' && job.salaryMin >= 50 && job.salaryMin < 150) ||
            (salaryFilter === 'entry' && job.salaryMin < 50)
        return matchesSearch && matchesFilter && matchesLocation && matchesSalary
    })

    const formatDate = (dateStr) => {
        const date = new Date(dateStr)
        const now = new Date()
        const diff = Math.floor((now - date) / (1000 * 60 * 60 * 24))
        if (diff === 0) return 'Today'
        if (diff === 1) return 'Yesterday'
        if (diff < 7) return `${diff} days ago`
        return date.toLocaleDateString()
    }

    const getDaysUntilDeadline = (deadline) => {
        const diff = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24))
        if (diff < 0) return 'Expired'
        if (diff === 0) return 'Today'
        if (diff === 1) return 'Tomorrow'
        return `${diff} days left`
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'applied': return '#6366f1'
            case 'interview': return '#f59e0b'
            case 'offer': return '#10b981'
            case 'rejected': return '#ef4444'
            default: return '#64748b'
        }
    }

    const getStatusIcon = (status) => {
        switch (status) {
            case 'applied': return <Briefcase size={16} />
            case 'interview': return <Calendar size={16} />
            case 'offer': return <CheckCircle size={16} />
            case 'rejected': return <XCircle size={16} />
            default: return <Clock size={16} />
        }
    }

    return (
        <div className="jobs-page">
            {/* Toast Notification */}
            {toast && (
                <div className={`toast ${toast.type}`}>
                    {toast.message}
                </div>
            )}

            <div className="page-header">
                <div className="header-content">
                    <h1>💼 {isRecruiter ? 'Job Postings' : 'Job Board'}</h1>
                    <p>{isRecruiter ? 'Manage your job listings and view applicants' : 'Find internships and full-time positions from top companies'}</p>
                </div>
                {isRecruiter ? (
                    <button className="btn-post-job" onClick={() => showToast('Job posting form coming soon!', 'info')}>
                        <Plus size={18} />
                        Post New Job
                    </button>
                ) : (
                    <button
                        className={`tracker-toggle ${showTracker ? 'active' : ''}`}
                        onClick={() => setShowTracker(!showTracker)}
                    >
                        <TrendingUp size={18} />
                        Application Tracker
                        {applications.length > 0 && (
                            <span className="tracker-badge">{applications.length}</span>
                        )}
                    </button>
                )}
            </div>

            {/* Application Tracker Panel - Only for job seekers */}
            {!isRecruiter && showTracker && (
                <div className="tracker-panel">
                    <div className="tracker-header">
                        <h3><TrendingUp size={20} /> Your Applications</h3>
                        <div className="tracker-stats">
                            <div className="tracker-stat">
                                <span className="stat-num">{applications.filter(a => a.status === 'applied').length}</span>
                                <span className="stat-label">Applied</span>
                            </div>
                            <div className="tracker-stat">
                                <span className="stat-num">{applications.filter(a => a.status === 'interview').length}</span>
                                <span className="stat-label">Interview</span>
                            </div>
                            <div className="tracker-stat">
                                <span className="stat-num">{applications.filter(a => a.status === 'offer').length}</span>
                                <span className="stat-label">Offers</span>
                            </div>
                            <div className="tracker-stat">
                                <span className="stat-num">{applications.filter(a => a.status === 'rejected').length}</span>
                                <span className="stat-label">Rejected</span>
                            </div>
                        </div>
                    </div>

                    {applications.length > 0 ? (
                        <div className="tracker-list">
                            {applications.map(app => (
                                <div key={app.id} className="tracker-item">
                                    <img src={app.logo} alt={app.company} className="tracker-logo" />
                                    <div className="tracker-info">
                                        <h4>{app.title}</h4>
                                        <p>{app.company}</p>
                                        <span className="applied-date">Applied {formatDate(app.appliedDate)}</span>
                                    </div>
                                    <div className="tracker-actions">
                                        <select
                                            value={app.status}
                                            onChange={(e) => updateApplicationStatus(app.id, e.target.value)}
                                            className="status-select"
                                            style={{ borderColor: getStatusColor(app.status) }}
                                        >
                                            <option value="applied">Applied</option>
                                            <option value="interview">Interview</option>
                                            <option value="offer">Offer</option>
                                            <option value="rejected">Rejected</option>
                                        </select>
                                        <div className={`status-indicator ${app.status}`}>
                                            {getStatusIcon(app.status)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="tracker-empty">
                            <Briefcase size={40} />
                            <p>No applications yet. Apply to jobs to track them here!</p>
                        </div>
                    )}
                </div>
            )}

            {/* Toolbar */}
            <div className="jobs-toolbar">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search jobs, companies..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="filter-tabs">
                    {['all', 'internship', 'fulltime', 'saved', 'applied'].map(f => (
                        <button
                            key={f}
                            className={`filter-tab ${filter === f ? 'active' : ''}`}
                            onClick={() => setFilter(f)}
                        >
                            {f === 'fulltime' ? 'Full-time' : f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                <button
                    className={`advanced-filter-btn ${showFilters ? 'active' : ''}`}
                    onClick={() => setShowFilters(!showFilters)}
                >
                    <Filter size={16} />
                    Filters
                </button>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
                <div className="advanced-filters">
                    <div className="filter-group">
                        <label>Location</label>
                        <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)}>
                            <option value="all">All Locations</option>
                            <option value="remote">Remote</option>
                            <option value="california">California</option>
                            <option value="washington">Washington</option>
                        </select>
                    </div>
                    <div className="filter-group">
                        <label>Salary Range</label>
                        <select value={salaryFilter} onChange={(e) => setSalaryFilter(e.target.value)}>
                            <option value="all">All Salaries</option>
                            <option value="high">$150k+ / $50+/hr</option>
                            <option value="medium">$50k-$150k / $25-$50/hr</option>
                            <option value="entry">Entry Level</option>
                        </select>
                    </div>
                    <button className="clear-filters" onClick={() => { setLocationFilter('all'); setSalaryFilter('all') }}>
                        Clear Filters
                    </button>
                </div>
            )}

            <div className="jobs-layout">
                {/* Jobs List */}
                <div className="jobs-list">
                    {filteredJobs.map(job => (
                        <div
                            key={job.id}
                            className={`job-card ${selectedJob?.id === job.id ? 'active' : ''}`}
                            onClick={() => setSelectedJob(job)}
                        >
                            <div className="job-card-header">
                                <div className="logo-wrapper" onClick={(e) => viewCompanyProfile(job.company, e)}>
                                    <img src={job.logo} alt={job.company} className="company-logo" />
                                    <div className="view-profile-hint">
                                        <Eye size={12} />
                                    </div>
                                </div>
                                <div className="job-info">
                                    <h3>{job.title}</h3>
                                    <p className="company-name" onClick={(e) => viewCompanyProfile(job.company, e)}>
                                        {job.company}
                                        <ChevronRight size={14} className="company-arrow" />
                                    </p>
                                </div>
                                <button
                                    className={`save-btn ${job.saved ? 'saved' : ''}`}
                                    onClick={(e) => { e.stopPropagation(); handleSaveJob(job.id); }}
                                >
                                    {job.saved ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                                </button>
                            </div>

                            {job.matchScore && (
                                <div className="match-score">
                                    <TrendingUp size={14} />
                                    <span>{job.matchScore}% Match</span>
                                    <div className="match-bar">
                                        <div className="match-fill" style={{ width: `${job.matchScore}%` }}></div>
                                    </div>
                                </div>
                            )}

                            <div className="job-meta">
                                <span className="meta-item">
                                    <MapPin size={14} />
                                    {job.location}
                                </span>
                                <span className="meta-item">
                                    <DollarSign size={14} />
                                    {job.salary}
                                </span>
                                <span className={`job-type-badge ${job.type.toLowerCase().replace('-', '')}`}>
                                    {job.type}
                                </span>
                            </div>

                            <div className="job-footer">
                                <span className="posted-date">Posted {formatDate(job.postedDate)}</span>
                                <span className={`deadline ${getDaysUntilDeadline(job.deadline) === 'Expired' ? 'expired' : ''}`}>
                                    <Clock size={14} />
                                    {getDaysUntilDeadline(job.deadline)}
                                </span>
                            </div>

                            {job.applied && (
                                <div className="applied-badge">
                                    <span>✓ Applied</span>
                                </div>
                            )}
                        </div>
                    ))}

                    {filteredJobs.length === 0 && (
                        <div className="empty-state">
                            <div className="empty-icon">🔍</div>
                            <h3>No jobs found</h3>
                            <p>Try adjusting your filters</p>
                        </div>
                    )}
                </div>

                {/* Job Details */}
                <div className="job-details-panel">
                    {selectedJob ? (
                        <div className="job-details">
                            <div className="details-header">
                                <div className="logo-wrapper-large" onClick={() => viewCompanyProfile(selectedJob.company)}>
                                    <img src={selectedJob.logo} alt={selectedJob.company} className="details-logo" />
                                    <div className="view-company-btn">
                                        <Building2 size={14} />
                                        View Company
                                    </div>
                                </div>
                                <div className="details-info">
                                    <h2>{selectedJob.title}</h2>
                                    <p className="details-company" onClick={() => viewCompanyProfile(selectedJob.company)}>
                                        {selectedJob.company}
                                        <ExternalLink size={14} />
                                    </p>
                                    <div className="details-meta">
                                        <span><MapPin size={16} /> {selectedJob.location}</span>
                                        <span><DollarSign size={16} /> {selectedJob.salary}</span>
                                    </div>
                                    {selectedJob.matchScore && (
                                        <div className="details-match">
                                            <TrendingUp size={16} />
                                            <span>{selectedJob.matchScore}% Match for your profile</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="details-section">
                                <h4>About the Role</h4>
                                <p>{selectedJob.description}</p>
                            </div>

                            <div className="details-section">
                                <h4>Requirements</h4>
                                <ul className="requirements-list">
                                    {selectedJob.requirements.map((req, i) => (
                                        <li key={i}>{req}</li>
                                    ))}
                                </ul>
                            </div>

                            {/* Company Quick Info */}
                            {companyProfiles[selectedJob.company] && (
                                <div className="details-section company-quick-info">
                                    <h4>About {selectedJob.company}</h4>
                                    <div className="quick-info-grid">
                                        <div className="quick-info-item">
                                            <Users size={16} />
                                            <span>{companyProfiles[selectedJob.company].alumniCount} Alumni work here</span>
                                        </div>
                                        <div className="quick-info-item">
                                            <Star size={16} />
                                            <span>{companyProfiles[selectedJob.company].rating}/5 Rating</span>
                                        </div>
                                        <div className="quick-info-item">
                                            <Briefcase size={16} />
                                            <span>{companyProfiles[selectedJob.company].openPositions} Open Positions</span>
                                        </div>
                                    </div>
                                    <button className="view-full-profile" onClick={() => viewCompanyProfile(selectedJob.company)}>
                                        View Full Company Profile
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            )}

                            <div className="details-section">
                                <h4>Application Deadline</h4>
                                <p className="deadline-info">
                                    <Clock size={18} />
                                    {new Date(selectedJob.deadline).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        month: 'long',
                                        day: 'numeric',
                                        year: 'numeric'
                                    })}
                                    <span className={`deadline-badge ${getDaysUntilDeadline(selectedJob.deadline) === 'Expired' ? 'expired' : ''}`}>
                                        {getDaysUntilDeadline(selectedJob.deadline)}
                                    </span>
                                </p>
                            </div>

                            <div className="details-actions">
                                {isRecruiter ? (
                                    <>
                                        <button className="edit-job-btn" onClick={() => showToast('Edit job form coming soon!', 'info')}>
                                            <Edit2 size={18} />
                                            Edit Listing
                                        </button>
                                        <button className="view-applicants-btn" onClick={() => showToast('Applicants view coming soon!', 'info')}>
                                            <Users size={18} />
                                            View Applicants
                                        </button>
                                        <button className="analytics-btn" onClick={() => showToast('Job analytics coming soon!', 'info')}>
                                            <BarChart3 size={18} />
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        {selectedJob.applied ? (
                                            <button className="applied-btn" disabled>
                                                ✓ Application Submitted
                                            </button>
                                        ) : (
                                            <button
                                                className="apply-btn"
                                                onClick={() => handleApply(selectedJob.id)}
                                            >
                                                Apply Now
                                            </button>
                                        )}
                                        <button
                                            className={`save-detail-btn ${selectedJob.saved ? 'saved' : ''}`}
                                            onClick={() => handleSaveJob(selectedJob.id)}
                                        >
                                            {selectedJob.saved ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                                            {selectedJob.saved ? 'Saved' : 'Save Job'}
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="no-job-selected">
                            <div className="no-job-icon">📋</div>
                            <h3>Select a job</h3>
                            <p>Click on a job listing to view details</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Company Profile Modal */}
            {showCompanyModal && selectedCompany && (
                <div className="modal-overlay" onClick={() => setShowCompanyModal(false)}>
                    <div className="company-modal" onClick={e => e.stopPropagation()}>
                        <button className="modal-close" onClick={() => setShowCompanyModal(false)}>
                            <X size={24} />
                        </button>

                        <div className="company-modal-header">
                            <img src={selectedCompany.logo} alt={selectedCompany.name} className="company-modal-logo" />
                            <div className="company-modal-info">
                                <h2>{selectedCompany.name}</h2>
                                <span className="company-industry">{selectedCompany.industry}</span>
                                <div className="company-rating">
                                    <Star size={18} fill="#f59e0b" color="#f59e0b" />
                                    <span>{selectedCompany.rating}</span>
                                    <span className="review-count">({selectedCompany.reviewCount.toLocaleString()} reviews)</span>
                                </div>
                            </div>
                        </div>

                        <div className="company-modal-body">
                            <div className="company-description">
                                <p>{selectedCompany.description}</p>
                            </div>

                            <div className="company-stats">
                                <div className="company-stat">
                                    <Building2 size={20} />
                                    <div>
                                        <span className="stat-value">{selectedCompany.size}</span>
                                        <span className="stat-label">Company Size</span>
                                    </div>
                                </div>
                                <div className="company-stat">
                                    <MapPin size={20} />
                                    <div>
                                        <span className="stat-value">{selectedCompany.headquarters}</span>
                                        <span className="stat-label">Headquarters</span>
                                    </div>
                                </div>
                                <div className="company-stat">
                                    <Calendar size={20} />
                                    <div>
                                        <span className="stat-value">{selectedCompany.founded}</span>
                                        <span className="stat-label">Founded</span>
                                    </div>
                                </div>
                                <div className="company-stat highlight">
                                    <Users size={20} />
                                    <div>
                                        <span className="stat-value">{selectedCompany.alumniCount}</span>
                                        <span className="stat-label">Alumni Work Here</span>
                                    </div>
                                </div>
                            </div>

                            <div className="company-section">
                                <h4>Benefits & Perks</h4>
                                <div className="benefits-grid">
                                    {selectedCompany.benefits.map((benefit, i) => (
                                        <span key={i} className="benefit-tag">{benefit}</span>
                                    ))}
                                </div>
                            </div>

                            <div className="company-section">
                                <h4>Culture & Values</h4>
                                <div className="culture-tags">
                                    {selectedCompany.culture.map((item, i) => (
                                        <span key={i} className="culture-tag">{item}</span>
                                    ))}
                                </div>
                            </div>

                            <div className="company-modal-footer">
                                <a href={selectedCompany.website} target="_blank" rel="noopener noreferrer" className="visit-website">
                                    <ExternalLink size={16} />
                                    Visit Careers Page
                                </a>
                                <span className="open-positions">
                                    {selectedCompany.openPositions} open positions at this company
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default JobsPage
