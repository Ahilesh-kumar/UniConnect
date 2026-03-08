from datetime import datetime
from app import db


class Event(db.Model):
    """Event model for campus and alumni events"""
    __tablename__ = 'events'
    
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, default=None)
    date = db.Column(db.DateTime, nullable=False)
    location = db.Column(db.String(200), default=None)
    event_type = db.Column(db.String(50), default='general')  # networking, workshop, career, general
    image = db.Column(db.String(255), default=None)
    
    # Organizer
    organizer_id = db.Column(db.Integer, db.ForeignKey('users.id'), default=None)
    organizer = db.relationship('User', backref='organized_events')
    
    # Event details
    max_attendees = db.Column(db.Integer, default=None)
    registration_deadline = db.Column(db.DateTime, default=None)
    is_virtual = db.Column(db.Boolean, default=False)
    meeting_link = db.Column(db.String(255), default=None)
    
    # Status
    status = db.Column(db.String(20), default='upcoming')  # upcoming, ongoing, completed, cancelled
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    attendees = db.relationship('EventAttendee', backref='event', lazy='dynamic', cascade='all, delete-orphan')
    
    def to_dict(self):
        """Convert event to dictionary for JSON response"""
        return {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'date': self.date.isoformat() if self.date else None,
            'location': self.location,
            'eventType': self.event_type,
            'image': self.image,
            'organizerId': self.organizer_id,
            'organizerName': self.organizer.name if self.organizer else None,
            'maxAttendees': self.max_attendees,
            'registrationDeadline': self.registration_deadline.isoformat() if self.registration_deadline else None,
            'isVirtual': self.is_virtual,
            'meetingLink': self.meeting_link,
            'status': self.status,
            'attendeeCount': self.attendees.count(),
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }
    
    def __repr__(self):
        return f'<Event {self.title}>'


class EventAttendee(db.Model):
    """Association table for event attendees"""
    __tablename__ = 'event_attendees'
    
    id = db.Column(db.Integer, primary_key=True)
    event_id = db.Column(db.Integer, db.ForeignKey('events.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    registered_at = db.Column(db.DateTime, default=datetime.utcnow)
    status = db.Column(db.String(20), default='registered')  # registered, attended, cancelled
    
    user = db.relationship('User', backref='event_registrations')
    
    __table_args__ = (db.UniqueConstraint('event_id', 'user_id', name='unique_event_attendee'),)
