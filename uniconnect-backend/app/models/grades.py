from app import db
from datetime import datetime

class Course(db.Model):
    __tablename__ = 'courses'

    id = db.Column(db.Integer, primary_key=True)
    code = db.Column(db.String(20), nullable=False, unique=True)
    name = db.Column(db.String(100), nullable=False)
    credits = db.Column(db.Integer, nullable=False, default=3)
    description = db.Column(db.Text)
    department = db.Column(db.String(50))
    
    # Relationships
    student_grades = db.relationship('StudentGrade', backref='course', lazy=True)

    def to_dict(self):
        return {
            'id': self.id,
            'code': self.code,
            'name': self.name,
            'credits': self.credits,
            'description': self.description,
            'department': self.department
        }

class StudentGrade(db.Model):
    __tablename__ = 'student_grades'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey('courses.id'), nullable=True) # Optional link to central course catalog
    
    # Allow manual entry for flexible "What-If" scenarios or transfer credits without ID
    course_name = db.Column(db.String(100), nullable=False) 
    course_code = db.Column(db.String(20))
    credits = db.Column(db.Integer, nullable=False, default=3)
    
    semester = db.Column(db.String(20), nullable=False) # e.g., "Fall 2023"
    grade = db.Column(db.String(5)) # A, B+, etc.
    score = db.Column(db.Float) # Numeric score (0-100)
    status = db.Column(db.String(20), default='completed') # completed, in-progress
    
    __table_args__ = (db.UniqueConstraint('user_id', 'course_code', 'semester', name='unique_student_course'),)

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'course_id': self.course_id,
            'course_name': self.course_name,
            'course_code': self.course_code,
            'credits': self.credits,
            'semester': self.semester,
            'grade': self.grade,
            'score': self.score,
            'status': self.status,
            'assignments': [a.to_dict() for a in self.assignments]
        }

class Assignment(db.Model):
    __tablename__ = 'assignments'

    id = db.Column(db.Integer, primary_key=True)
    grade_id = db.Column(db.Integer, db.ForeignKey('student_grades.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    score = db.Column(db.Float, nullable=True) # e.g. 85.5
    max_score = db.Column(db.Float, default=100.0)
    weight = db.Column(db.Float, default=0.0) # usage percentage e.g. 20.0 for 20%
    date = db.Column(db.Date, nullable=True) # Due date or completed date
    
    # Relationship
    student_grade = db.relationship('StudentGrade', backref=db.backref('assignments', lazy=True, cascade="all, delete-orphan"))

    def to_dict(self):
        return {
            'id': self.id,
            'grade_id': self.grade_id,
            'name': self.name,
            'score': self.score,
            'max_score': self.max_score,
            'weight': self.weight,
            'date': self.date.isoformat() if self.date else None
        }
