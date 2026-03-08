from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.productivity import Goal, Note, Deadline
from app import db
from datetime import datetime

productivity_bp = Blueprint('productivity', __name__, url_prefix='/api/productivity')

# --- Goals ---
@productivity_bp.route('/goals', methods=['GET'])
@jwt_required()
def get_goals():
    current_user_id = get_jwt_identity()
    goals = Goal.query.filter_by(user_id=current_user_id).all()
    return jsonify({'goals': [g.to_dict() for g in goals]}), 200

@productivity_bp.route('/goals', methods=['POST'])
@jwt_required()
def add_goal():
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    if not data.get('title'):
        return jsonify({'error': 'Title is required'}), 400
        
    new_goal = Goal(title=data['title'], user_id=current_user_id)
    db.session.add(new_goal)
    db.session.commit()
    
    return jsonify({'message': 'Goal added', 'goal': new_goal.to_dict()}), 201

@productivity_bp.route('/goals/<int:goal_id>/toggle', methods=['PUT'])
@jwt_required()
def toggle_goal(goal_id):
    current_user_id = get_jwt_identity()
    goal = Goal.query.filter_by(id=goal_id, user_id=current_user_id).first()
    
    if not goal:
        return jsonify({'error': 'Goal not found'}), 404
        
    goal.completed = not goal.completed
    db.session.commit()
    
    return jsonify({'message': 'Goal updated', 'goal': goal.to_dict()}), 200

# --- Notes ---
@productivity_bp.route('/notes', methods=['GET'])
@jwt_required()
def get_notes():
    current_user_id = get_jwt_identity()
    notes = Note.query.filter_by(user_id=current_user_id).all()
    return jsonify({'notes': [n.to_dict() for n in notes]}), 200

@productivity_bp.route('/notes', methods=['POST'])
@jwt_required()
def add_note():
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    new_note = Note(content=data.get('content', ''), user_id=current_user_id)
    db.session.add(new_note)
    db.session.commit()
    return jsonify({'message': 'Note added', 'note': new_note.to_dict()}), 201

@productivity_bp.route('/notes/<int:note_id>', methods=['PUT'])
@jwt_required()
def update_note(note_id):
    current_user_id = get_jwt_identity()
    data = request.get_json()
    note = Note.query.filter_by(id=note_id, user_id=current_user_id).first()
    
    if not note:
        return jsonify({'error': 'Note not found'}), 404
        
    note.content = data.get('content', note.content)
    db.session.commit()
    return jsonify({'message': 'Note updated', 'note': note.to_dict()}), 200

@productivity_bp.route('/notes/<int:note_id>', methods=['DELETE'])
@jwt_required()
def delete_note(note_id):
    current_user_id = get_jwt_identity()
    note = Note.query.filter_by(id=note_id, user_id=current_user_id).first()
    
    if not note:
        return jsonify({'error': 'Note not found'}), 404
        
    db.session.delete(note)
    db.session.commit()
    return jsonify({'message': 'Note deleted'}), 200

# --- Deadlines ---
@productivity_bp.route('/deadlines', methods=['GET'])
@jwt_required()
def get_deadlines():
    current_user_id = get_jwt_identity()
    deadlines = Deadline.query.filter_by(user_id=current_user_id).all()
    return jsonify({'deadlines': [d.to_dict() for d in deadlines]}), 200

@productivity_bp.route('/deadlines', methods=['POST'])
@jwt_required()
def add_deadline():
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    if not data.get('title') or not data.get('date'):
        return jsonify({'error': 'Title and date required'}), 400
        
    try:
        date_obj = datetime.fromisoformat(data['date'].replace('Z', '+00:00'))
    except:
        date_obj = datetime.utcnow() # Fallback

    new_deadline = Deadline(
        title=data['title'],
        due_date=date_obj,
        user_id=current_user_id
    )
    db.session.add(new_deadline)
    db.session.commit()
    return jsonify({'message': 'Deadline added', 'deadline': new_deadline.to_dict()}), 201
