from datetime import datetime
from app import db
import bcrypt


class User(db.Model):
    """User model for authentication and profile"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    
    # Role: student, alumni, teacher, admin, recruiter
    role = db.Column(db.String(50), default='student')
    
    # Institution relationship (required for student, alumni, teacher)
    institution_id = db.Column(db.Integer, db.ForeignKey('institutions.id'), nullable=True)
    
    # Biometric enrollment flags (only for student, alumni, teacher)
    face_id_enrolled = db.Column(db.Boolean, default=False)
    voice_enrolled = db.Column(db.Boolean, default=False)
    face_descriptors = db.Column(db.Text, nullable=True)  # JSON array of multiple 128-dim face embeddings
    face_login_attempts = db.Column(db.Integer, default=0)  # Failed attempt counter
    face_locked_until = db.Column(db.DateTime, nullable=True)  # Lockout timestamp
    
    # Voice biometric fields
    voice_samples = db.Column(db.Text, nullable=True)  # JSON array of voice feature samples
    voice_login_attempts = db.Column(db.Integer, default=0)
    voice_locked_until = db.Column(db.DateTime, nullable=True)
    
    # Profile fields
    avatar = db.Column(db.String(255), default=None)
    graduation_year = db.Column(db.Integer, default=None)
    major = db.Column(db.String(100), default=None)
    department = db.Column(db.String(100), default=None)  # For teachers
    company = db.Column(db.String(100), default=None)  # For recruiters/alumni
    job_title = db.Column(db.String(100), default=None)
    location = db.Column(db.String(100), default=None)
    bio = db.Column(db.Text, default=None)
    linkedin = db.Column(db.String(255), default=None)
    skills = db.Column(db.Text, default=None)  # JSON string of skills array
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    last_login = db.Column(db.DateTime, default=None)
    
    # Relationships
    sent_messages = db.relationship('Message', foreign_keys='Message.sender_id', backref='sender', lazy='dynamic')
    received_messages = db.relationship('Message', foreign_keys='Message.receiver_id', backref='receiver', lazy='dynamic')
    
    def set_password(self, password):
        """Hash and set the password"""
        salt = bcrypt.gensalt()
        self.password_hash = bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')
    
    def check_password(self, password):
        """Verify the password"""
        return bcrypt.checkpw(password.encode('utf-8'), self.password_hash.encode('utf-8'))
    
    def can_use_biometrics(self):
        """Check if user role allows biometric authentication"""
        return self.role in ['student', 'alumni', 'teacher']
    
    def requires_institution(self):
        """Check if user role requires institution"""
        return self.role in ['student', 'alumni', 'teacher']
    
    def to_dict(self, include_email=False):
        """Convert user to dictionary for JSON response"""
        data = {
            'id': self.id,
            'name': self.name,
            'role': self.role,
            'avatar': self.avatar,
            'institutionId': self.institution_id,
            'faceIdEnrolled': self.face_id_enrolled,
            'voiceEnrolled': self.voice_enrolled,
            'graduationYear': self.graduation_year,
            'major': self.major,
            'department': self.department,
            'company': self.company,
            'jobTitle': self.job_title,
            'location': self.location,
            'bio': self.bio,
            'linkedin': self.linkedin,
            'skills': self.skills.split(',') if self.skills else [],
            'createdAt': self.created_at.isoformat() if self.created_at else None,
            'lastLogin': self.last_login.isoformat() if self.last_login else None
        }
        if include_email:
            data['email'] = self.email
        # Include institution info if available
        if self.institution:
            data['institution'] = {
                'id': self.institution.id,
                'name': self.institution.name,
                'code': self.institution.code
            }
        return data
    
    def __repr__(self):
        return f'<User {self.email}>'
