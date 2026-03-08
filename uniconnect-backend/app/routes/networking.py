from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.networking import Mentor, StudyGroup, CoffeeChat
from app import db
from datetime import datetime

networking_bp = Blueprint('networking', __name__, url_prefix='/api/networking')

@networking_bp.route('/mentors', methods=['GET'])
@jwt_required()
def get_mentors():
    mentors = Mentor.query.all()
    # If no mentors, provide default empty list (or detailed objects)
    return jsonify({'mentors': [m.to_dict() for m in mentors]}), 200

@networking_bp.route('/mentors/request', methods=['POST'])
@jwt_required()
def request_mentorship():
    data = request.get_json()
    mentor_id = data.get('mentorId')
    message = data.get('message')
    user_id = get_jwt_identity()
    
    # In a real app, save to Request model
    # new_req = Request(mentor_id=mentor_id, user_id=user_id, message=message)
    # db.session.add(new_req)
    # db.session.commit()
    
    return jsonify({'message': 'Mentorship request sent successfully'}), 200

@networking_bp.route('/groups', methods=['GET'])
@jwt_required()
def get_groups():
    groups = StudyGroup.query.all()
    return jsonify({'groups': [g.to_dict() for g in groups]}), 200

@networking_bp.route('/groups/join', methods=['POST'])
@jwt_required()
def join_group():
    data = request.get_json()
    group_id = data.get('groupId')
    # Logic to add user to group
    return jsonify({'message': 'Joined group successfully'}), 200

@networking_bp.route('/coffee-chats', methods=['GET'])
@jwt_required()
def get_coffee_chats():
    chats = CoffeeChat.query.all()
    return jsonify({'chats': [c.to_dict() for c in chats]}), 200

@networking_bp.route('/coffee-chats/schedule', methods=['POST'])
@jwt_required()
def schedule_chat():
    data = request.get_json()
    new_chat = CoffeeChat(
        host_name='Me', # Fetch actual user name
        topic=data.get('topic'),
        time='TBD'
    )
    db.session.add(new_chat)
    db.session.commit()
    return jsonify({'chat': new_chat.to_dict(), 'message': 'Chat scheduled successfully'}), 201
