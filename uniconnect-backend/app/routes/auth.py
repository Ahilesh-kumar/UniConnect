from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from datetime import datetime
from app import db
from app.models import User, Institution
from app.utils.limiter import rate_limit

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')


@auth_bp.route('/register', methods=['POST'])
@rate_limit(limit=10, period=60)
def register():
    """
    Register a new user.
    - Students/Alumni/Teachers require institution_id
    - Admin registration is via /api/institutions (creates institution + admin)
    - Recruiters don't need institution
    """
    data = request.get_json()
    
    # Validate required fields
    required = ['email', 'password', 'name']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f'{field} is required'}), 400
    
    role = data.get('role', 'student')
    
    # Validate role
    valid_roles = ['student', 'alumni', 'teacher', 'recruiter']
    if role not in valid_roles:
        return jsonify({'error': f'Invalid role. Must be one of: {valid_roles}'}), 400
    
    # Check if user already exists
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 409
    
    # Institution validation for student/alumni/teacher
    institution_id = data.get('institutionId')
    if role in ['student', 'alumni', 'teacher']:
        if not institution_id:
            return jsonify({'error': 'Institution is required for this role'}), 400
        
        institution = Institution.query.get(institution_id)
        if not institution or not institution.is_verified:
            return jsonify({'error': 'Invalid or unverified institution'}), 400
    
    # Create new user
    user = User(
        email=data['email'],
        name=data['name'],
        role=role,
        institution_id=institution_id if role in ['student', 'alumni', 'teacher'] else None,
        graduation_year=data.get('graduationYear'),
        major=data.get('major'),
        department=data.get('department'),
        company=data.get('company'),
        job_title=data.get('jobTitle')
    )
    user.set_password(data['password'])
    
    db.session.add(user)
    db.session.commit()
    
    # Create access token
    access_token = create_access_token(identity=user.id)
    
    return jsonify({
        'message': 'Registration successful',
        'token': access_token,
        'user': user.to_dict(include_email=True)
    }), 201


@auth_bp.route('/login', methods=['POST'])
@rate_limit(limit=10, period=60)
def login():
    """Login user with password and return JWT token"""
    data = request.get_json()
    
    if not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email and password are required'}), 400
    
    user = User.query.filter_by(email=data['email']).first()
    
    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Invalid email or password'}), 401
    
    # Update last login
    user.last_login = datetime.utcnow()
    db.session.commit()
    
    # Create access token
    access_token = create_access_token(identity=user.id)
    
    return jsonify({
        'message': 'Login successful',
        'token': access_token,
        'user': user.to_dict(include_email=True)
    }), 200


@auth_bp.route('/check-biometric', methods=['POST'])
def check_biometric():
    """
    Check if a user has biometric enrolled.
    This allows the frontend to verify before starting Face ID scan.
    """
    data = request.get_json()
    email = data.get('email', '').strip()
    biometric_type = data.get('type', 'face')  # 'face' or 'voice'
    
    if not email:
        return jsonify({'enrolled': False, 'error': 'Email required'}), 200
    
    user = User.query.filter_by(email=email).first()
    
    if not user:
        return jsonify({
            'enrolled': False,
            'exists': False,
            'message': 'No account found with this email. Please sign up first.'
        }), 200
    
    # Check enrollment status
    if biometric_type == 'face':
        enrolled = user.face_id_enrolled or False
    else:
        enrolled = user.voice_enrolled or False
    
    return jsonify({
        'enrolled': enrolled,
        'exists': True,
        'userName': user.name,
        'message': 'Enrolled' if enrolled else f'{biometric_type.capitalize()} ID not enrolled. Go to Settings > Security to enroll.'
    }), 200


@auth_bp.route('/login/biometric', methods=['POST'])
def biometric_login():
    """
    Biometric login (simulated for demo).
    In production, this would verify face/voice data.
    """
    data = request.get_json()
    
    if not data.get('email'):
        return jsonify({'error': 'Email is required'}), 400
    
    biometric_type = data.get('type', 'face')  # 'face' or 'voice'
    
    user = User.query.filter_by(email=data['email']).first()
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Check if user can use biometrics
    if not user.can_use_biometrics():
        return jsonify({'error': 'Biometric login not available for this role'}), 403
    
    # Check if biometric is enrolled
    if biometric_type == 'face' and not user.face_id_enrolled:
        return jsonify({'error': 'Face ID not enrolled'}), 400
    
    if biometric_type == 'voice' and not user.voice_enrolled:
        return jsonify({'error': 'Voice not enrolled'}), 400
    
    # Simulated biometric verification (always succeeds in demo)
    # In production, verify against stored biometric data
    
    # Update last login
    user.last_login = datetime.utcnow()
    db.session.commit()
    
    access_token = create_access_token(identity=user.id)
    
    return jsonify({
        'message': f'{biometric_type.capitalize()} login successful',
        'token': access_token,
        'user': user.to_dict(include_email=True)
    }), 200


@auth_bp.route('/enroll/face', methods=['POST'])
@jwt_required()
def enroll_face():
    """Enroll face ID with multiple descriptors for better accuracy"""
    import json
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    if not user.can_use_biometrics():
        return jsonify({'error': 'Biometric not available for this role'}), 403
    
    data = request.get_json() or {}
    descriptors = data.get('faceDescriptors')  # Array of descriptors
    
    # Support both single descriptor and array of descriptors
    if not descriptors:
        single = data.get('faceDescriptor')
        if single and isinstance(single, list):
            descriptors = [single]
    
    # Validate descriptors
    if not descriptors or not isinstance(descriptors, list) or len(descriptors) == 0:
        return jsonify({'error': 'Face descriptors required for enrollment'}), 400
    
    # Validate each descriptor is a 128-dim array
    valid_descriptors = []
    for desc in descriptors:
        if isinstance(desc, list) and len(desc) >= 64:
            valid_descriptors.append(desc)
    
    if len(valid_descriptors) == 0:
        return jsonify({'error': 'No valid face descriptors provided'}), 400
    
    # Store multiple descriptors as JSON array
    user.face_descriptors = json.dumps(valid_descriptors)
    user.face_id_enrolled = True
    user.face_login_attempts = 0  # Reset attempts on new enrollment
    user.face_locked_until = None
    db.session.commit()
    
    return jsonify({
        'message': 'Face ID enrolled successfully',
        'faceIdEnrolled': True,
        'descriptorCount': len(valid_descriptors)
    }), 200


@auth_bp.route('/verify-face', methods=['POST'])
def verify_face():
    """Verify face and return JWT token on match with lockout protection"""
    import json
    import math
    from flask_jwt_extended import create_access_token
    
    data = request.get_json()
    input_descriptor = data.get('faceDescriptor')
    
    if not input_descriptor or not isinstance(input_descriptor, list):
        return jsonify({'error': 'Face descriptor is required'}), 400
    
    # Find all users with face enrolled
    users_with_face = User.query.filter_by(face_id_enrolled=True).all()
    valid_users = [u for u in users_with_face if u.face_descriptors and len(u.face_descriptors) > 10]
    
    best_match = None
    best_distance = float('inf')
    threshold = 0.85  # Very lenient for best user experience
    
    def euclidean_distance(desc1, desc2):
        """Calculate Euclidean distance between two descriptors"""
        distance = 0
        for i in range(min(len(desc1), len(desc2))):
            distance += (desc1[i] - desc2[i]) ** 2
        return math.sqrt(distance)
    
    for user in valid_users:
        # Check if user is locked out
        if user.face_locked_until and user.face_locked_until > datetime.utcnow():
            continue
        
        try:
            stored_descriptors = json.loads(user.face_descriptors)
            
            # Compare against ALL stored descriptors, take the best match
            for stored_desc in stored_descriptors:
                if isinstance(stored_desc, list):
                    distance = euclidean_distance(input_descriptor, stored_desc)
                    if distance < best_distance:
                        best_distance = distance
                        best_match = user
        except (json.JSONDecodeError, TypeError):
            continue
    
    # Success - face matched
    if best_match and best_distance < threshold:
        # Reset failed attempts on success
        best_match.face_login_attempts = 0
        best_match.last_login = datetime.utcnow()
        db.session.commit()
        
        # Create JWT token
        access_token = create_access_token(identity=best_match.id)
        confidence = max(0, min(100, (1 - best_distance / threshold) * 100))
        
        return jsonify({
            'matched': True,
            'token': access_token,
            'user': best_match.to_dict(include_email=True),
            'confidence': round(confidence, 1)
        }), 200
    
    # Failed match - increment attempts for closest user if any
    if best_match:
        best_match.face_login_attempts = (best_match.face_login_attempts or 0) + 1
        
        # Lock after 5 failed attempts (30 min lockout)
        if best_match.face_login_attempts >= 5:
            from datetime import timedelta
            best_match.face_locked_until = datetime.utcnow() + timedelta(minutes=30)
        
        db.session.commit()
        
        remaining = 5 - best_match.face_login_attempts
        if remaining <= 0:
            return jsonify({
                'matched': False,
                'locked': True,
                'message': 'Too many failed attempts. Face ID locked for 30 minutes.'
            }), 200
        
        return jsonify({
            'matched': False,
            'message': f'Face not recognized. {remaining} attempts remaining.',
            'attemptsRemaining': remaining
        }), 200
    
    return jsonify({
        'matched': False,
        'message': 'Face not recognized. Make sure you have enrolled Face ID first.'
    }), 200


@auth_bp.route('/face-attempts', methods=['POST'])
def check_face_attempts():
    """Check face login attempts and lockout status"""
    data = request.get_json() or {}
    email = data.get('email', '').strip()
    
    if not email:
        return jsonify({'error': 'Email required'}), 400
    
    user = User.query.filter_by(email=email).first()
    
    if not user:
        return jsonify({'exists': False}), 200
    
    locked = False
    locked_minutes = 0
    
    if user.face_locked_until and user.face_locked_until > datetime.utcnow():
        locked = True
        locked_minutes = int((user.face_locked_until - datetime.utcnow()).total_seconds() / 60)
    
    return jsonify({
        'exists': True,
        'faceIdEnrolled': user.face_id_enrolled,
        'locked': locked,
        'lockedMinutes': locked_minutes,
        'attempts': user.face_login_attempts or 0
    }), 200


@auth_bp.route('/face-attempts/reset', methods=['POST'])
@jwt_required()
def reset_face_attempts():
    """Reset face login attempts (requires auth)"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    user.face_login_attempts = 0
    user.face_locked_until = None
    db.session.commit()
    
    return jsonify({'message': 'Face attempts reset'}), 200


@auth_bp.route('/enroll/voice', methods=['POST'])
@jwt_required()
def enroll_voice():
    """Enroll voice with transcript samples for biometric matching"""
    import json
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    if not user.can_use_biometrics():
        return jsonify({'error': 'Biometric not available for this role'}), 403
    
    data = request.get_json() or {}
    samples = data.get('voiceSamples', [])  # Array of transcript samples
    
    if not samples or len(samples) < 1:
        # Allow simple enrollment with just wake word
        samples = ['hey uniconnect']
    
    # Store voice samples as JSON
    user.voice_samples = json.dumps(samples)
    user.voice_enrolled = True
    user.voice_login_attempts = 0
    user.voice_locked_until = None
    db.session.commit()
    
    return jsonify({
        'message': 'Voice enrolled successfully',
        'voiceEnrolled': True,
        'sampleCount': len(samples)
    }), 200


@auth_bp.route('/verify-voice', methods=['POST'])
def verify_voice():
    """Verify voice by transcript matching and return user info"""
    import json
    
    data = request.get_json()
    transcript = data.get('transcript', '').lower().strip()
    
    if not transcript:
        return jsonify({'error': 'Transcript required'}), 400
    
    # Check for wake word
    wake_words = ['hey uniconnect', 'hello uniconnect', 'hi uniconnect']
    is_wake_word = any(wake in transcript for wake in wake_words)
    
    if not is_wake_word:
        return jsonify({
            'matched': False,
            'message': 'Say "Hey UniConnect" to login'
        }), 200
    
    # Find all users with voice enrolled
    users_with_voice = User.query.filter_by(voice_enrolled=True).all()
    
    # For now, return all enrolled users (frontend will show selection or use voice pitch)
    # In production, this would use actual voice biometric matching
    enrolled_users = []
    for user in users_with_voice:
        if user.voice_locked_until and user.voice_locked_until > datetime.utcnow():
            continue
        enrolled_users.append({
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'avatar': user.avatar
        })
    
    if len(enrolled_users) == 0:
        return jsonify({
            'matched': False,
            'message': 'No voice-enrolled users found. Please sign up first.'
        }), 200
    
    if len(enrolled_users) == 1:
        # Single user - auto-match
        return jsonify({
            'matched': True,
            'user': enrolled_users[0],
            'requiresPassword': True
        }), 200
    
    # Multiple users - return list for selection
    return jsonify({
        'matched': True,
        'multipleUsers': True,
        'users': enrolled_users,
        'requiresPassword': True
    }), 200


@auth_bp.route('/voice-confirm', methods=['POST'])
def voice_confirm():
    """Confirm voice login with password"""
    from flask_jwt_extended import create_access_token
    
    data = request.get_json()
    user_id = data.get('userId')
    password = data.get('password')
    
    if not user_id or not password:
        return jsonify({'error': 'User ID and password required'}), 400
    
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    if not user.check_password(password):
        # Increment failed attempts
        user.voice_login_attempts = (user.voice_login_attempts or 0) + 1
        
        if user.voice_login_attempts >= 5:
            from datetime import timedelta
            user.voice_locked_until = datetime.utcnow() + timedelta(minutes=30)
        
        db.session.commit()
        
        remaining = 5 - user.voice_login_attempts
        if remaining <= 0:
            return jsonify({
                'error': 'Too many failed attempts. Voice login locked for 30 minutes.',
                'locked': True
            }), 401
        
        return jsonify({
            'error': f'Incorrect password. {remaining} attempts remaining.'
        }), 401
    
    # Success - reset attempts and create token
    user.voice_login_attempts = 0
    user.last_login = datetime.utcnow()
    db.session.commit()
    
    access_token = create_access_token(identity=user.id)
    
    return jsonify({
        'success': True,
        'token': access_token,
        'user': user.to_dict(include_email=True)
    }), 200


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    """Get current authenticated user"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    return jsonify({'user': user.to_dict(include_email=True)}), 200


@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    """Logout user (client should remove token)"""
    return jsonify({'message': 'Logout successful'}), 200


@auth_bp.route('/change-password', methods=['POST'])
@jwt_required()
def change_password():
    """Change user password"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    data = request.get_json()
    
    if not data.get('currentPassword') or not data.get('newPassword'):
        return jsonify({'error': 'Current and new passwords are required'}), 400
    
    if not user.check_password(data['currentPassword']):
        return jsonify({'error': 'Current password is incorrect'}), 401
    
    user.set_password(data['newPassword'])
    db.session.commit()
    
    return jsonify({'message': 'Password changed successfully'}), 200


# ==================== PASSWORD RESET ====================
import secrets

# Store reset tokens temporarily (in production, use Redis/database)
reset_tokens = {}

@auth_bp.route('/forgot-password', methods=['POST'])
def forgot_password():
    """Request password reset - generates a token"""
    data = request.get_json()
    email = data.get('email', '').strip()
    
    if not email:
        return jsonify({'error': 'Email is required'}), 400
    
    user = User.query.filter_by(email=email).first()
    
    if not user:
        # Don't reveal if email exists for security
        return jsonify({'message': 'If the email exists, a reset link has been sent.'}), 200
    
    # Generate reset token
    token = secrets.token_urlsafe(32)
    reset_tokens[token] = {
        'user_id': user.id,
        'email': email,
        'expires': datetime.utcnow().timestamp() + 3600  # 1 hour
    }
    
    # In production, send email. For demo, return the token
    return jsonify({
        'message': 'Password reset link generated',
        'resetToken': token,  # Remove this in production!
        'resetUrl': f'/reset-password?token={token}'
    }), 200


@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    """Reset password with token"""
    data = request.get_json()
    token = data.get('token', '')
    new_password = data.get('newPassword', '')
    
    if not token or not new_password:
        return jsonify({'error': 'Token and new password are required'}), 400
    
    if token not in reset_tokens:
        return jsonify({'error': 'Invalid or expired token'}), 400
    
    token_data = reset_tokens[token]
    
    # Check expiration
    if datetime.utcnow().timestamp() > token_data['expires']:
        del reset_tokens[token]
        return jsonify({'error': 'Token has expired'}), 400
    
    user = User.query.get(token_data['user_id'])
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    user.set_password(new_password)
    db.session.commit()
    
    # Remove used token
    del reset_tokens[token]
    
    return jsonify({'message': 'Password reset successfully'}), 200


@auth_bp.route('/verify-reset-token', methods=['POST'])
def verify_reset_token():
    """Verify if a reset token is valid"""
    data = request.get_json()
    token = data.get('token', '')
    
    if token not in reset_tokens:
        return jsonify({'valid': False}), 200
    
    token_data = reset_tokens[token]
    if datetime.utcnow().timestamp() > token_data['expires']:
        del reset_tokens[token]
        return jsonify({'valid': False}), 200
    
    return jsonify({'valid': True, 'email': token_data['email']}), 200

