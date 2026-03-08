from app import db
from datetime import datetime

class ForumTopic(db.Model):
    __tablename__ = 'forum_topics'

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    content = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(50), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    views = db.Column(db.Integer, default=0)
    
    # Relationships
    author = db.relationship('User', backref=db.backref('forum_topics', lazy=True))
    replies = db.relationship('ForumReply', backref='topic', lazy=True, cascade="all, delete-orphan")
    likes = db.relationship('TopicLike', backref='topic', lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'category': self.category,
            'user_id': self.user_id,
            'author_name': self.author.name if self.author else 'Unknown',
            'author_avatar': self.author.avatar if self.author else None,
            'created_at': self.created_at.isoformat(),
            'views': self.views,
            'likes_count': len(self.likes),
            'replies_count': len(self.replies),
            'replies': [reply.to_dict() for reply in self.replies]
        }

class ForumReply(db.Model):
    __tablename__ = 'forum_replies'

    id = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.Text, nullable=False)
    topic_id = db.Column(db.Integer, db.ForeignKey('forum_topics.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    author = db.relationship('User', backref=db.backref('forum_replies', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'content': self.content,
            'topic_id': self.topic_id,
            'user_id': self.user_id,
            'author_name': self.author.name if self.author else 'Unknown',
            'author_avatar': self.author.avatar if self.author else None,
            'created_at': self.created_at.isoformat()
        }

class TopicLike(db.Model):
    __tablename__ = 'topic_likes'
    
    id = db.Column(db.Integer, primary_key=True)
    topic_id = db.Column(db.Integer, db.ForeignKey('forum_topics.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    __table_args__ = (db.UniqueConstraint('topic_id', 'user_id', name='unique_topic_like'),)
