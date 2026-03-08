from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User

settings_bp = Blueprint('settings', __name__, url_prefix='/api/settings')


@settings_bp.route('/', methods=['GET'])
@jwt_required()
def get_settings():
    """Get user settings"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Return user settings (stored in user model or separate settings table)
    settings = {
        'email': user.email,
        'name': user.name,
        'emailNotifications': getattr(user, 'email_notifications', True),
        'pushNotifications': getattr(user, 'push_notifications', True),
        'messageNotifications': getattr(user, 'message_notifications', True),
        'eventReminders': getattr(user, 'event_reminders', True),
        'jobAlerts': getattr(user, 'job_alerts', True),
        'weeklyDigest': getattr(user, 'weekly_digest', False),
        'profileVisibility': getattr(user, 'profile_visibility', 'public'),
        'showEmail': getattr(user, 'show_email', False),
        'showLocation': getattr(user, 'show_location', True),
        'allowMessages': getattr(user, 'allow_messages', True),
        'theme': getattr(user, 'theme', 'dark'),
        'language': getattr(user, 'language', 'en'),
        'compactMode': getattr(user, 'compact_mode', False),
        'twoFactorEnabled': getattr(user, 'two_factor_enabled', False)
    }
    
    return jsonify({'settings': settings}), 200


@settings_bp.route('/', methods=['PUT'])
@jwt_required()
def update_settings():
    """Update user settings"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    data = request.get_json()
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Update basic info
    if 'name' in data:
        user.name = data['name']
    
    # Update notification preferences
    if 'emailNotifications' in data:
        user.email_notifications = data['emailNotifications']
    if 'pushNotifications' in data:
        user.push_notifications = data['pushNotifications']
    if 'messageNotifications' in data:
        user.message_notifications = data['messageNotifications']
    if 'eventReminders' in data:
        user.event_reminders = data['eventReminders']
    if 'jobAlerts' in data:
        user.job_alerts = data['jobAlerts']
    if 'weeklyDigest' in data:
        user.weekly_digest = data['weeklyDigest']
    
    # Update privacy settings
    if 'profileVisibility' in data:
        user.profile_visibility = data['profileVisibility']
    if 'showEmail' in data:
        user.show_email = data['showEmail']
    if 'showLocation' in data:
        user.show_location = data['showLocation']
    if 'allowMessages' in data:
        user.allow_messages = data['allowMessages']
    
    # Update appearance settings
    if 'theme' in data:
        user.theme = data['theme']
    if 'language' in data:
        user.language = data['language']
    if 'compactMode' in data:
        user.compact_mode = data['compactMode']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Settings updated successfully',
        'settings': {
            'name': user.name,
            'theme': getattr(user, 'theme', 'dark')
        }
    }), 200


@settings_bp.route('/notifications', methods=['PUT'])
@jwt_required()
def update_notification_settings():
    """Update notification preferences"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    data = request.get_json()
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    if 'emailNotifications' in data:
        user.email_notifications = data['emailNotifications']
    if 'pushNotifications' in data:
        user.push_notifications = data['pushNotifications']
    if 'messageNotifications' in data:
        user.message_notifications = data['messageNotifications']
    if 'eventReminders' in data:
        user.event_reminders = data['eventReminders']
    if 'jobAlerts' in data:
        user.job_alerts = data['jobAlerts']
    if 'weeklyDigest' in data:
        user.weekly_digest = data['weeklyDigest']
    
    db.session.commit()
    
    return jsonify({'message': 'Notification settings updated'}), 200


@settings_bp.route('/privacy', methods=['PUT'])
@jwt_required()
def update_privacy_settings():
    """Update privacy settings"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    data = request.get_json()
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    if 'profileVisibility' in data:
        user.profile_visibility = data['profileVisibility']
    if 'showEmail' in data:
        user.show_email = data['showEmail']
    if 'showLocation' in data:
        user.show_location = data['showLocation']
    if 'allowMessages' in data:
        user.allow_messages = data['allowMessages']
    
    db.session.commit()
    
    return jsonify({'message': 'Privacy settings updated'}), 200
