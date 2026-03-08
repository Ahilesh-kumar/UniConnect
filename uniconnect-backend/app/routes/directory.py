from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

directory_bp = Blueprint('directory', __name__, url_prefix='/api/directory')

from app.models.user import User

@directory_bp.route('/', methods=['GET'])
@jwt_required()
def get_directory():
    # Fetch all alumni from database
    alumni_users = User.query.filter_by(role='alumni').all()
    
    # Serialize results
    directory_list = []
    for user in alumni_users:
        user_dict = user.to_dict()
        # Add frontend-specific fields if missing
        user_dict['isConnected'] = False # Logic for connection status would go here
        user_dict['connections'] = 0
        directory_list.append(user_dict)
        
    return jsonify({'directory': directory_list}), 200

@directory_bp.route('/connect/<int:user_id>', methods=['POST'])
@jwt_required()
def connect_user(user_id):
    # Logic to connect users
    return jsonify({'message': 'Connection request sent', 'isConnected': True}), 200
