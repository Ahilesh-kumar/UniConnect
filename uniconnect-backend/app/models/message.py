from datetime import datetime
from app import db


class Message(db.Model):
    """Message model for user-to-user messaging"""
    __tablename__ = 'messages'
    
    id = db.Column(db.Integer, primary_key=True)
    sender_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    receiver_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    content = db.Column(db.Text, nullable=False)
    
    # Status
    is_read = db.Column(db.Boolean, default=False)
    read_at = db.Column(db.DateTime, default=None)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        """Convert message to dictionary for JSON response"""
        return {
            'id': self.id,
            'senderId': self.sender_id,
            'senderName': self.sender.name if self.sender else None,
            'senderAvatar': self.sender.avatar if self.sender else None,
            'receiverId': self.receiver_id,
            'receiverName': self.receiver.name if self.receiver else None,
            'content': self.content,
            'isRead': self.is_read,
            'readAt': self.read_at.isoformat() if self.read_at else None,
            'createdAt': self.created_at.isoformat() if self.created_at else None
        }
    
    def __repr__(self):
        return f'<Message {self.id} from {self.sender_id} to {self.receiver_id}>'


class Conversation(db.Model):
    """Helper model to track conversations between users"""
    __tablename__ = 'conversations'
    
    id = db.Column(db.Integer, primary_key=True)
    user1_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    user2_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    last_message_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    user1 = db.relationship('User', foreign_keys=[user1_id], backref='conversations_as_user1')
    user2 = db.relationship('User', foreign_keys=[user2_id], backref='conversations_as_user2')
    
    __table_args__ = (db.UniqueConstraint('user1_id', 'user2_id', name='unique_conversation'),)
    
    def get_other_user(self, current_user_id):
        """Get the other user in the conversation"""
        if self.user1_id == current_user_id:
            return self.user2
        return self.user1
    
    def to_dict(self, current_user_id):
        """Convert conversation to dictionary for JSON response"""
        other_user = self.get_other_user(current_user_id)
        return {
            'id': self.id,
            'userId': other_user.id,
            'userName': other_user.name,
            'userAvatar': other_user.avatar,
            'userRole': other_user.role,
            'lastMessageAt': self.last_message_at.isoformat() if self.last_message_at else None
        }
