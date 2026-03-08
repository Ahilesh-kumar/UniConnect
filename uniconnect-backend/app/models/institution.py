from app import db
from datetime import datetime


class Institution(db.Model):
    """Institution model for universities/colleges"""
    __tablename__ = 'institutions'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    code = db.Column(db.String(50), unique=True, nullable=False)  # Short code like "MIT"
    domain = db.Column(db.String(100))  # Email domain for verification (e.g., "mit.edu")
    logo_url = db.Column(db.String(500))
    description = db.Column(db.Text)
    location = db.Column(db.String(200))
    website = db.Column(db.String(200))
    admin_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    is_verified = db.Column(db.Boolean, default=True)  # Auto-verified for now
    
    # Relationships
    users = db.relationship('User', backref='institution', 
                           foreign_keys='User.institution_id',
                           lazy='dynamic')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'code': self.code,
            'domain': self.domain,
            'logo_url': self.logo_url,
            'description': self.description,
            'location': self.location,
            'website': self.website,
            'is_verified': self.is_verified,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
    
    def __repr__(self):
        return f'<Institution {self.name}>'
