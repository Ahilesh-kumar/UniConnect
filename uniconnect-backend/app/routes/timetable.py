from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from app.models.timetable import TimetableSlot
from app import db

timetable_bp = Blueprint('timetable', __name__, url_prefix='/api/timetable')

@timetable_bp.route('/<class_id>', methods=['GET'])
@jwt_required()
def get_timetable(class_id):
    slots = TimetableSlot.query.filter_by(class_id=class_id).all()
    return jsonify({'slots': [s.to_dict() for s in slots]}), 200

@timetable_bp.route('/', methods=['POST'])
@jwt_required()
def add_slot():
    data = request.get_json()
    if not data.get('class_id') or not data.get('day') or not data.get('time'):
        return jsonify({'error': 'Missing required fields'}), 400
        
    new_slot = TimetableSlot(
        class_id=data['class_id'],
        day=data['day'],
        time=data['time'],
        subject=data['subject'],
        teacher=data.get('teacher', ''),
        room=data.get('room', ''),
        color=data.get('color', '#6366f1')
    )
    
    db.session.add(new_slot)
    db.session.commit()
    
    return jsonify({'message': 'Slot added', 'slot': new_slot.to_dict()}), 201

@timetable_bp.route('/<int:slot_id>', methods=['PUT'])
@jwt_required()
def update_slot(slot_id):
    data = request.get_json()
    slot = TimetableSlot.query.get_or_404(slot_id)
    
    if 'subject' in data:
        slot.subject = data['subject']
    if 'teacher' in data:
        slot.teacher = data['teacher']
    if 'room' in data:
        slot.room = data['room']
    if 'day' in data:
        slot.day = data['day']
    if 'time' in data:
        slot.time = data['time']
        
    db.session.commit()
    return jsonify({'message': 'Slot updated', 'slot': slot.to_dict()}), 200

@timetable_bp.route('/<int:slot_id>', methods=['DELETE'])
@jwt_required()
def delete_slot(slot_id):
    slot = TimetableSlot.query.get_or_404(slot_id)
    db.session.delete(slot)
    db.session.commit()
    return jsonify({'message': 'Slot deleted'}), 200
