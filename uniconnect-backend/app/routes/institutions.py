from flask import Blueprint, request, jsonify
from app import db
from app.models import Institution, User
from flask_jwt_extended import jwt_required, get_jwt_identity

institutions_bp = Blueprint('institutions', __name__)


@institutions_bp.route('/', methods=['GET'])
def get_institutions():
    """Get all verified institutions"""
    institutions = Institution.query.filter_by(is_verified=True).all()
    return jsonify({
        'institutions': [inst.to_dict() for inst in institutions]
    }), 200


@institutions_bp.route('/<int:id>', methods=['GET'])
def get_institution(id):
    """Get a specific institution by ID"""
    institution = Institution.query.get_or_404(id)
    return jsonify(institution.to_dict()), 200


@institutions_bp.route('/', methods=['POST'])
def create_institution():
    """
    Create a new institution with admin account.
    This is used when an institution admin signs up.
    """
    data = request.get_json()
    
    # Validate required fields
    required = ['name', 'code', 'adminName', 'adminEmail', 'adminPassword']
    for field in required:
        if not data.get(field):
            return jsonify({'error': f'{field} is required'}), 400
    
    # Check if institution code already exists
    if Institution.query.filter_by(code=data['code'].upper()).first():
        return jsonify({'error': 'Institution code already exists'}), 409
    
    # Check if admin email already exists
    if User.query.filter_by(email=data['adminEmail']).first():
        return jsonify({'error': 'Email already registered'}), 409
    
    try:
        # Create admin user first
        admin = User(
            email=data['adminEmail'],
            name=data['adminName'],
            role='admin'
        )
        admin.set_password(data['adminPassword'])
        db.session.add(admin)
        db.session.flush()  # Get the admin ID
        
        # Create institution
        institution = Institution(
            name=data['name'],
            code=data['code'].upper(),
            domain=data.get('domain'),
            logo_url=data.get('logoUrl'),
            description=data.get('description'),
            location=data.get('location'),
            website=data.get('website'),
            admin_id=admin.id,
            is_verified=True  # Auto-verify for now
        )
        db.session.add(institution)
        db.session.flush()
        
        # Link admin to institution
        admin.institution_id = institution.id
        db.session.commit()
        
        return jsonify({
            'message': 'Institution created successfully',
            'institution': institution.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500


@institutions_bp.route('/<int:id>', methods=['PUT'])
@jwt_required()
def update_institution(id):
    """Update institution details (admin only)"""
    current_user_id = get_jwt_identity()
    institution = Institution.query.get_or_404(id)
    
    # Check if user is the institution admin
    if institution.admin_id != current_user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    data = request.get_json()
    
    # Update allowed fields
    if 'name' in data:
        institution.name = data['name']
    if 'description' in data:
        institution.description = data['description']
    if 'location' in data:
        institution.location = data['location']
    if 'website' in data:
        institution.website = data['website']
    if 'logoUrl' in data:
        institution.logo_url = data['logoUrl']
    if 'domain' in data:
        institution.domain = data['domain']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Institution updated successfully',
        'institution': institution.to_dict()
    }), 200


@institutions_bp.route('/<int:id>/members', methods=['GET'])
@jwt_required()
def get_institution_members(id):
    """Get all members of an institution"""
    institution = Institution.query.get_or_404(id)
    
    members = User.query.filter_by(institution_id=id).all()
    
    return jsonify({
        'institution': institution.to_dict(),
        'members': [user.to_dict() for user in members],
        'count': len(members)
    }), 200
