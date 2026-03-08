from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.forums import ForumTopic, ForumReply, TopicLike
from app.models import User
from app import db
from datetime import datetime

forums_bp = Blueprint('forums', __name__, url_prefix='/api/forums')

# --- Topics ---
@forums_bp.route('/topics', methods=['GET'])
def get_topics():
    category = request.args.get('category')
    search = request.args.get('search')
    
    query = ForumTopic.query
    
    if category and category != 'All Topics':
        query = query.filter_by(category=category)
        
    if search:
        query = query.filter(ForumTopic.title.ilike(f'%{search}%'))
        
    topics = query.order_by(ForumTopic.created_at.desc()).all()
    return jsonify({'topics': [t.to_dict() for t in topics]}), 200

@forums_bp.route('/topics', methods=['POST'])
@jwt_required()
def create_topic():
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    if not data.get('title') or not data.get('content') or not data.get('category'):
        return jsonify({'error': 'Title, content and category are required'}), 400
        
    new_topic = ForumTopic(
        title=data['title'],
        content=data['content'],
        category=data['category'],
        user_id=current_user_id
    )
    
    db.session.add(new_topic)
    db.session.commit()
    
    return jsonify({'message': 'Topic created', 'topic': new_topic.to_dict()}), 201

@forums_bp.route('/topics/<int:topic_id>', methods=['GET'])
def get_topic_details(topic_id):
    topic = ForumTopic.query.get_or_404(topic_id)
    
    # Increment view count
    topic.views += 1
    db.session.commit()
    
    return jsonify({'topic': topic.to_dict()}), 200

@forums_bp.route('/topics/<int:topic_id>/like', methods=['POST'])
@jwt_required()
def like_topic(topic_id):
    current_user_id = get_jwt_identity()
    topic = ForumTopic.query.get_or_404(topic_id)
    
    existing_like = TopicLike.query.filter_by(topic_id=topic_id, user_id=current_user_id).first()
    
    if existing_like:
        db.session.delete(existing_like)
        liked = False
    else:
        new_like = TopicLike(topic_id=topic_id, user_id=current_user_id)
        db.session.add(new_like)
        liked = True
        
    db.session.commit()
    
    return jsonify({
        'message': 'Toggled like',
        'liked': liked,
        'likes_count': len(topic.likes)
    }), 200

# --- Replies ---
@forums_bp.route('/topics/<int:topic_id>/replies', methods=['GET'])
def get_replies(topic_id):
    replies = ForumReply.query.filter_by(topic_id=topic_id).order_by(ForumReply.created_at.asc()).all()
    return jsonify({'replies': [r.to_dict() for r in replies]}), 200

@forums_bp.route('/topics/<int:topic_id>/replies', methods=['POST'])
@jwt_required()
def add_reply(topic_id):
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    if not data.get('content'):
        return jsonify({'error': 'Content is required'}), 400
        
    # Verify topic exists
    if not ForumTopic.query.get(topic_id):
        return jsonify({'error': 'Topic not found'}), 404
        
    new_reply = ForumReply(
        content=data['content'],
        topic_id=topic_id,
        user_id=current_user_id
    )
    
    db.session.add(new_reply)
    db.session.commit()
    
    return jsonify({'message': 'Reply added', 'reply': new_reply.to_dict()}), 201
