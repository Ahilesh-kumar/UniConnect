from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from app import db
from app.models import Message, Conversation, User

messages_bp = Blueprint('messages', __name__, url_prefix='/api/messages')


@messages_bp.route('/conversations', methods=['GET'])
@jwt_required()
def get_conversations():
    """Get all conversations for current user"""
    user_id = get_jwt_identity()
    
    conversations = Conversation.query.filter(
        db.or_(
            Conversation.user1_id == user_id,
            Conversation.user2_id == user_id
        )
    ).order_by(Conversation.last_message_at.desc()).all()
    
    result = []
    for conv in conversations:
        conv_data = conv.to_dict(user_id)
        # Get last message and unread count
        last_msg = Message.query.filter(
            db.or_(
                db.and_(Message.sender_id == conv.user1_id, Message.receiver_id == conv.user2_id),
                db.and_(Message.sender_id == conv.user2_id, Message.receiver_id == conv.user1_id)
            )
        ).order_by(Message.created_at.desc()).first()
        
        unread_count = Message.query.filter(
            Message.receiver_id == user_id,
            Message.sender_id == conv_data['userId'],
            Message.is_read == False
        ).count()
        
        conv_data['lastMessage'] = last_msg.content if last_msg else None
        conv_data['unreadCount'] = unread_count
        result.append(conv_data)
    
    return jsonify({'conversations': result}), 200


@messages_bp.route('/conversation/<int:other_user_id>', methods=['GET'])
@jwt_required()
def get_conversation_messages(other_user_id):
    """Get messages between current user and another user"""
    user_id = get_jwt_identity()
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('perPage', 50, type=int)
    
    # Get messages between the two users
    messages = Message.query.filter(
        db.or_(
            db.and_(Message.sender_id == user_id, Message.receiver_id == other_user_id),
            db.and_(Message.sender_id == other_user_id, Message.receiver_id == user_id)
        )
    ).order_by(Message.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)
    
    # Mark messages as read
    unread_messages = Message.query.filter(
        Message.sender_id == other_user_id,
        Message.receiver_id == user_id,
        Message.is_read == False
    ).all()
    
    for msg in unread_messages:
        msg.is_read = True
        msg.read_at = datetime.utcnow()
    db.session.commit()
    
    return jsonify({
        'messages': [msg.to_dict() for msg in messages.items][::-1],  # Reverse for chronological order
        'total': messages.total,
        'pages': messages.pages,
        'currentPage': page
    }), 200


@messages_bp.route('/send', methods=['POST'])
@jwt_required()
def send_message():
    """Send a message to another user"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    if not data.get('receiverId') or not data.get('content'):
        return jsonify({'error': 'Receiver ID and content are required'}), 400
    
    receiver_id = data['receiverId']
    
    # Check if receiver exists
    receiver = User.query.get(receiver_id)
    if not receiver:
        return jsonify({'error': 'Receiver not found'}), 404
    
    # Create message
    message = Message(
        sender_id=user_id,
        receiver_id=receiver_id,
        content=data['content']
    )
    db.session.add(message)
    
    # Update or create conversation
    conv = Conversation.query.filter(
        db.or_(
            db.and_(Conversation.user1_id == user_id, Conversation.user2_id == receiver_id),
            db.and_(Conversation.user1_id == receiver_id, Conversation.user2_id == user_id)
        )
    ).first()
    
    if conv:
        conv.last_message_at = datetime.utcnow()
    else:
        conv = Conversation(
            user1_id=min(user_id, receiver_id),
            user2_id=max(user_id, receiver_id),
            last_message_at=datetime.utcnow()
        )
        db.session.add(conv)
    
    db.session.commit()
    
    return jsonify({
        'message': 'Message sent successfully',
        'data': message.to_dict()
    }), 201


@messages_bp.route('/unread-count', methods=['GET'])
@jwt_required()
def get_unread_count():
    """Get total unread message count"""
    user_id = get_jwt_identity()
    
    count = Message.query.filter(
        Message.receiver_id == user_id,
        Message.is_read == False
    ).count()
    
    return jsonify({'unreadCount': count}), 200
