from datetime import datetime
from app import db


class Job(db.Model):
    """Job model for job postings and opportunities"""
    __tablename__ = 'jobs'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    company = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, default=None)
    location = db.Column(db.String(100), default=None)
    job_type = db.Column(db.String(50), default='full-time')  # full-time, part-time, internship, contract
    experience_level = db.Column(db.String(50), default='entry')  # entry, mid, senior, executive
    salary_range = db.Column(db.String(100), default=None)
    
    # Requirements
    requirements = db.Column(db.Text, default=None)  # JSON string or comma-separated
    skills_required = db.Column(db.Text, default=None)  # JSON string or comma-separated
    
    # Application details
    application_url = db.Column(db.String(255), default=None)
    application_email = db.Column(db.String(120), default=None)
    deadline = db.Column(db.DateTime, default=None)
    
    # Posted by
    posted_by_id = db.Column(db.Integer, db.ForeignKey('users.id'), default=None)
    posted_by = db.relationship('User', backref='posted_jobs')
    
    # Status
    status = db.Column(db.String(20), default='active')  # active, closed, filled
    is_remote = db.Column(db.Boolean, default=False)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert job to dictionary for JSON response"""
        return {
            'id': self.id,
            'title': self.title,
            'company': self.company,
            'description': self.description,
            'location': self.location,
            'jobType': self.job_type,
            'experienceLevel': self.experience_level,
            'salaryRange': self.salary_range,
            'requirements': self.requirements.split(',') if self.requirements else [],
            'skillsRequired': self.skills_required.split(',') if self.skills_required else [],
            'applicationUrl': self.application_url,
            'applicationEmail': self.application_email,
            'deadline': self.deadline.isoformat() if self.deadline else None,
            'postedById': self.posted_by_id,
            'postedByName': self.posted_by.name if self.posted_by else None,
            'status': self.status,
            'isRemote': self.is_remote,
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }
    
    def __repr__(self):
        return f'<Job {self.title} at {self.company}>'
