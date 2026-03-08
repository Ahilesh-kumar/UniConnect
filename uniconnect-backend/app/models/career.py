from datetime import datetime
from app import db


class CareerPath(db.Model):
    """Career path model for career guidance"""
    __tablename__ = 'career_paths'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    description = db.Column(db.Text, default=None)
    category = db.Column(db.String(50), default='technology')  # technology, business, healthcare, etc.
    
    # Path details
    average_salary = db.Column(db.String(50), default=None)
    growth_rate = db.Column(db.String(20), default=None)  # e.g., "15%"
    education_required = db.Column(db.String(100), default=None)
    
    # Skills and steps (stored as JSON strings)
    required_skills = db.Column(db.Text, default=None)
    recommended_courses = db.Column(db.Text, default=None)
    career_steps = db.Column(db.Text, default=None)
    
    # Icon/Image
    icon = db.Column(db.String(50), default=None)
    color = db.Column(db.String(20), default='#6366f1')
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        """Convert career path to dictionary for JSON response"""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'category': self.category,
            'averageSalary': self.average_salary,
            'growthRate': self.growth_rate,
            'educationRequired': self.education_required,
            'requiredSkills': self.required_skills.split(',') if self.required_skills else [],
            'recommendedCourses': self.recommended_courses.split(',') if self.recommended_courses else [],
            'careerSteps': self.career_steps.split('|') if self.career_steps else [],
            'icon': self.icon,
            'color': self.color,
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }
    
    def __repr__(self):
        return f'<CareerPath {self.title}>'


class UserCareerProgress(db.Model):
    """Track user progress on career paths"""
    __tablename__ = 'user_career_progress'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    career_path_id = db.Column(db.Integer, db.ForeignKey('career_paths.id'), nullable=False)
    
    # Progress tracking
    current_step = db.Column(db.Integer, default=0)
    completed_skills = db.Column(db.Text, default=None)  # Comma-separated skill names
    progress_percentage = db.Column(db.Integer, default=0)
    
    # Status
    status = db.Column(db.String(20), default='exploring')  # exploring, in_progress, completed
    started_at = db.Column(db.DateTime, default=datetime.utcnow)
    completed_at = db.Column(db.DateTime, default=None)
    
    # Relationships
    user = db.relationship('User', backref='career_progress')
    career_path = db.relationship('CareerPath', backref='user_progress')
    
    __table_args__ = (db.UniqueConstraint('user_id', 'career_path_id', name='unique_user_career'),)
    
    def to_dict(self):
        """Convert progress to dictionary for JSON response"""
        return {
            'id': self.id,
            'userId': self.user_id,
            'careerPathId': self.career_path_id,
            'careerPathTitle': self.career_path.title if self.career_path else None,
            'currentStep': self.current_step,
            'completedSkills': self.completed_skills.split(',') if self.completed_skills else [],
            'progressPercentage': self.progress_percentage,
            'status': self.status,
            'startedAt': self.started_at.isoformat() if self.started_at else None,
            'completedAt': self.completed_at.isoformat() if self.completed_at else None
        }
