from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User
from app.models.profile import UserEducation, UserExperience
from datetime import datetime

users_bp = Blueprint('users', __name__, url_prefix='/api/users')


@users_bp.route('/', methods=['GET'])
@jwt_required()
def get_users():
    """Get all users (directory)"""
    # Query parameters for filtering
    role = request.args.get('role')
    search = request.args.get('search')
    graduation_year = request.args.get('graduationYear')
    major = request.args.get('major')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('perPage', 20, type=int)
    
    query = User.query
    
    # Apply filters
    if role:
        query = query.filter(User.role == role)
    if graduation_year:
        query = query.filter(User.graduation_year == int(graduation_year))
    if major:
        query = query.filter(User.major.ilike(f'%{major}%'))
    if search:
        query = query.filter(
            db.or_(
                User.name.ilike(f'%{search}%'),
                User.email.ilike(f'%{search}%'),
                User.company.ilike(f'%{search}%'),
                User.job_title.ilike(f'%{search}%')
            )
        )
    
    # Paginate
    pagination = query.order_by(User.name).paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'users': [user.to_dict() for user in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'currentPage': page
    }), 200


@users_bp.route('/<int:user_id>', methods=['GET'])
@jwt_required()
def get_user(user_id):
    """Get a specific user profile"""
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    user_data = user.to_dict()
    user_data['education'] = [e.to_dict() for e in user.education]
    user_data['experience'] = [e.to_dict() for e in user.experience]
    
    return jsonify({'user': user_data}), 200


@users_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    """Update current user's profile"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    data = request.get_json()
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Update allowed fields
    if 'name' in data:
        user.name = data['name']
    if 'avatar' in data:
        user.avatar = data['avatar']
    if 'graduationYear' in data:
        user.graduation_year = data['graduationYear']
    if 'major' in data:
        user.major = data['major']
    if 'company' in data:
        user.company = data['company']
    if 'jobTitle' in data:
        user.job_title = data['jobTitle']
    if 'location' in data:
        user.location = data['location']
    if 'bio' in data:
        user.bio = data['bio']
    if 'linkedin' in data:
        user.linkedin = data['linkedin']
    if 'skills' in data:
        user.skills = ','.join(data['skills']) if isinstance(data['skills'], list) else data['skills']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Profile updated successfully',
        'user': user.to_dict(include_email=True)
    }), 200


@users_bp.route('/alumni', methods=['GET'])
@jwt_required()
def get_alumni():
    """Get all alumni users"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('perPage', 20, type=int)
    
    pagination = User.query.filter_by(role='alumni').order_by(User.name).paginate(
        page=page, per_page=per_page, error_out=False
    )
    
    return jsonify({
        'alumni': [user.to_dict() for user in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'currentPage': page
    }), 200


@users_bp.route('/account', methods=['DELETE'])
@jwt_required()
def delete_account():
    """Delete user account permanently"""
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    try:
        # Delete the user
        db.session.delete(user)
        db.session.commit()
        
        return jsonify({'message': 'Account deleted successfully'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to delete account'}), 500


@users_bp.route('/education', methods=['POST'])
@jwt_required()
def add_education():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    edu = UserEducation(
        user_id=user_id,
        school=data['school'],
        degree=data['degree'],
        field_of_study=data.get('fieldOfStudy'),
        start_date=datetime.fromisoformat(data['startDate'].replace('Z', '+00:00')) if data.get('startDate') else None,
        end_date=datetime.fromisoformat(data['endDate'].replace('Z', '+00:00')) if data.get('endDate') else None,
        grade=data.get('grade'),
        activities=data.get('activities'),
        description=data.get('description')
    )
    db.session.add(edu)
    db.session.commit()
    return jsonify({'message': 'Education added', 'education': edu.to_dict()}), 201

@users_bp.route('/education/<int:edu_id>', methods=['DELETE'])
@jwt_required()
def delete_education(edu_id):
    user_id = get_jwt_identity()
    edu = UserEducation.query.filter_by(id=edu_id, user_id=user_id).first_or_404()
    db.session.delete(edu)
    db.session.commit()
    return jsonify({'message': 'Education deleted'}), 200

@users_bp.route('/education/<int:edu_id>', methods=['PUT'])
@jwt_required()
def update_education(edu_id):
    user_id = get_jwt_identity()
    edu = UserEducation.query.filter_by(id=edu_id, user_id=user_id).first_or_404()
    data = request.get_json()
    
    if 'school' in data:
        edu.school = data['school']
    if 'degree' in data:
        edu.degree = data['degree']
    if 'fieldOfStudy' in data:
        edu.field_of_study = data['fieldOfStudy']
    if 'startDate' in data:
        edu.start_date = datetime.fromisoformat(data['startDate'].replace('Z', '+00:00')) if data['startDate'] else None
    if 'endDate' in data:
        edu.end_date = datetime.fromisoformat(data['endDate'].replace('Z', '+00:00')) if data['endDate'] else None
    if 'grade' in data:
        edu.grade = data['grade']
    if 'activities' in data:
        edu.activities = data['activities']
    if 'description' in data:
        edu.description = data['description']
    
    db.session.commit()
    return jsonify({'message': 'Education updated', 'education': edu.to_dict()}), 200

@users_bp.route('/experience', methods=['POST'])
@jwt_required()
def add_experience():
    user_id = get_jwt_identity()
    data = request.get_json()
    
    exp = UserExperience(
        user_id=user_id,
        company=data['company'],
        title=data['title'],
        location=data.get('location'),
        employment_type=data.get('employmentType'),
        start_date=datetime.fromisoformat(data['startDate'].replace('Z', '+00:00')) if data.get('startDate') else None,
        end_date=datetime.fromisoformat(data['endDate'].replace('Z', '+00:00')) if data.get('endDate') else None,
        is_current=data.get('isCurrent', False),
        description=data.get('description')
    )
    db.session.add(exp)
    db.session.commit()
    return jsonify({'message': 'Experience added', 'experience': exp.to_dict()}), 201

@users_bp.route('/experience/<int:exp_id>', methods=['DELETE'])
@jwt_required()
def delete_experience(exp_id):
    user_id = get_jwt_identity()
    exp = UserExperience.query.filter_by(id=exp_id, user_id=user_id).first_or_404()
    db.session.delete(exp)
    db.session.commit()
    return jsonify({'message': 'Experience deleted'}), 200

@users_bp.route('/experience/<int:exp_id>', methods=['PUT'])
@jwt_required()
def update_experience(exp_id):
    user_id = get_jwt_identity()
    exp = UserExperience.query.filter_by(id=exp_id, user_id=user_id).first_or_404()
    data = request.get_json()
    
    if 'company' in data:
        exp.company = data['company']
    if 'title' in data:
        exp.title = data['title']
    if 'location' in data:
        exp.location = data['location']
    if 'employmentType' in data:
        exp.employment_type = data['employmentType']
    if 'startDate' in data:
        exp.start_date = datetime.fromisoformat(data['startDate'].replace('Z', '+00:00')) if data['startDate'] else None
    if 'endDate' in data:
        exp.end_date = datetime.fromisoformat(data['endDate'].replace('Z', '+00:00')) if data['endDate'] else None
    if 'isCurrent' in data:
        exp.is_current = data['isCurrent']
    if 'description' in data:
        exp.description = data['description']
    
    db.session.commit()
    return jsonify({'message': 'Experience updated', 'experience': exp.to_dict()}), 200
