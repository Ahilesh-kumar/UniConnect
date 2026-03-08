from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from app import db

notifications_bp = Blueprint('notifications', __name__, url_prefix='/api/notifications')


# In-memory notifications for demo (would use database in production)
# Structure: { user_id: [notification, ...] }
user_notifications = {}

def get_sample_notifications(user_id):
    """Return sample notifications for demo purposes"""
    return [
        {
            'id': 1,
            'type': 'message',
            'icon': '💬',
            'title': 'New message from Sarah Chen',
            'body': 'Thanks for the career advice! Really helpful.',
            'read': False,
            'timestamp': datetime.utcnow().isoformat(),
            'link': '/messages'
        },
        {
            'id': 2,
            'type': 'event',
            'icon': '🎉',
            'title': 'Event Reminder',
            'body': "You've been accepted to Tech Career Fair!",
            'read': False,
            'timestamp': datetime.utcnow().isoformat(),
            'link': '/events'
        },
        {
            'id': 3,
            'type': 'job',
            'icon': '💼',
            'title': 'New job matching your profile',
            'body': 'Software Engineer at Google matches your skills',
            'read': True,
            'timestamp': datetime.utcnow().isoformat(),
            'link': '/jobs'
        },
        {
            'id': 4,
            'type': 'connection',
            'icon': '🤝',
            'title': 'New connection request',
            'body': 'Michael Johnson wants to connect with you',
            'read': True,
            'timestamp': datetime.utcnow().isoformat(),
            'link': '/directory'
        }
    ]


@notifications_bp.route('/', methods=['GET'])
@jwt_required()
def get_notifications():
    """Get user notifications"""
    user_id = get_jwt_identity()
    
    # Initialize notifications if not exists
    if user_id not in user_notifications:
        user_notifications[user_id] = get_sample_notifications(user_id)
    
    notifications = user_notifications[user_id]
    unread_count = sum(1 for n in notifications if not n.get('read', False))
    
    return jsonify({
        'notifications': notifications,
        'unreadCount': unread_count
    }), 200


@notifications_bp.route('/<int:notification_id>/read', methods=['PUT'])
@jwt_required()
def mark_as_read(notification_id):
    """Mark a notification as read"""
    user_id = get_jwt_identity()
    
    if user_id not in user_notifications:
        user_notifications[user_id] = get_sample_notifications(user_id)
    
    for notification in user_notifications[user_id]:
        if notification['id'] == notification_id:
            notification['read'] = True
            break
    
    return jsonify({'message': 'Notification marked as read'}), 200


@notifications_bp.route('/read-all', methods=['PUT'])
@jwt_required()
def mark_all_as_read():
    """Mark all notifications as read"""
    user_id = get_jwt_identity()
    
    if user_id not in user_notifications:
        user_notifications[user_id] = get_sample_notifications(user_id)
    
    for notification in user_notifications[user_id]:
        notification['read'] = True
    
    return jsonify({'message': 'All notifications marked as read'}), 200


@notifications_bp.route('/<int:notification_id>', methods=['DELETE'])
@jwt_required()
def delete_notification(notification_id):
    """Delete a notification"""
    user_id = get_jwt_identity()
    
    if user_id not in user_notifications:
        return jsonify({'error': 'Notification not found'}), 404
    
    user_notifications[user_id] = [
        n for n in user_notifications[user_id] 
        if n['id'] != notification_id
    ]
    
    return jsonify({'message': 'Notification deleted'}), 200


@notifications_bp.route('/unread-count', methods=['GET'])
@jwt_required()
def get_unread_count():
    """Get unread notification count"""
    user_id = get_jwt_identity()
    
    if user_id not in user_notifications:
        user_notifications[user_id] = get_sample_notifications(user_id)
    
    unread_count = sum(1 for n in user_notifications[user_id] if not n.get('read', False))
    
    return jsonify({'unreadCount': unread_count}), 200
