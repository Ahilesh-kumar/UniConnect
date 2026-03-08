from datetime import datetime
from app import db

class Mentor(db.Model):
    __tablename__ = 'mentors'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(100), nullable=False)
    company = db.Column(db.String(100), nullable=False)
    avatar = db.Column(db.String(255))
    expertise = db.Column(db.String(200)) # JSON or comma-separated
    availability = db.Column(db.String(50), default='Available')
    rating = db.Column(db.Float, default=5.0)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'role': self.role,
            'company': self.company,
            'avatar': self.avatar,
            'expertise': self.expertise.split(',') if self.expertise else [],
            'availability': self.availability,
            'rating': self.rating
        }

class StudyGroup(db.Model):
    __tablename__ = 'study_groups'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    topic = db.Column(db.String(100), nullable=False)
    members_count = db.Column(db.Integer, default=1)
    active = db.Column(db.Boolean, default=True)
    next_session = db.Column(db.String(100))
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'topic': self.topic,
            'members': self.members_count,
            'active': self.active,
            'nextSession': self.next_session
        }

class CoffeeChat(db.Model):
    __tablename__ = 'coffee_chats'
    
    id = db.Column(db.Integer, primary_key=True)
    host_name = db.Column(db.String(100), nullable=False)
    topic = db.Column(db.String(200), nullable=False)
    time = db.Column(db.String(100), nullable=False)
    spots = db.Column(db.Integer, default=3)
    
    def to_dict(self):
        return {
            'id': self.id,
            'host': self.host_name,
            'topic': self.topic,
            'time': self.time,
            'spots': self.spots
        }
