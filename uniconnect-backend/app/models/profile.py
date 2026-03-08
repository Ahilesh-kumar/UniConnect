from datetime import datetime
from app import db

class UserEducation(db.Model):
    __tablename__ = 'user_education'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    school = db.Column(db.String(150), nullable=False)
    degree = db.Column(db.String(100), nullable=False)
    field_of_study = db.Column(db.String(100))
    start_date = db.Column(db.DateTime)
    end_date = db.Column(db.DateTime)
    grade = db.Column(db.String(20))
    activities = db.Column(db.Text)
    description = db.Column(db.Text)
    
    # Relationship with User is defined in User model or backref here
    user = db.relationship('User', backref=db.backref('education', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'school': self.school,
            'degree': self.degree,
            'fieldOfStudy': self.field_of_study,
            'startDate': self.start_date.isoformat() if self.start_date else None,
            'endDate': self.end_date.isoformat() if self.end_date else None,
            'grade': self.grade,
            'activities': self.activities,
            'description': self.description
        }

class UserExperience(db.Model):
    __tablename__ = 'user_experience'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    company = db.Column(db.String(150), nullable=False)
    title = db.Column(db.String(100), nullable=False)
    location = db.Column(db.String(100))
    employment_type = db.Column(db.String(50)) # Full-time, Internship, etc
    start_date = db.Column(db.DateTime)
    end_date = db.Column(db.DateTime)
    is_current = db.Column(db.Boolean, default=False)
    description = db.Column(db.Text)
    
    user = db.relationship('User', backref=db.backref('experience', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'company': self.company,
            'title': self.title,
            'location': self.location,
            'employmentType': self.employment_type,
            'startDate': self.start_date.isoformat() if self.start_date else None,
            'endDate': self.end_date.isoformat() if self.end_date else None,
            'isCurrent': self.is_current,
            'description': self.description
        }
