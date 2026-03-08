from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from app import db
from app.models import Event, EventAttendee

events_bp = Blueprint('events', __name__, url_prefix='/api/events')


@events_bp.route('/', methods=['GET'])
@jwt_required()
def get_events():
    """Get all events with optional filtering"""
    event_type = request.args.get('type')
    status = request.args.get('status')
    search = request.args.get('search')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('perPage', 20, type=int)
    
    query = Event.query
    
    # Apply filters
    if event_type:
        query = query.filter(Event.event_type == event_type)
    if status:
        query = query.filter(Event.status == status)
    else:
        query = query.filter(Event.status != 'cancelled')
    if search:
        query = query.filter(
            db.or_(
                Event.title.ilike(f'%{search}%'),
                Event.description.ilike(f'%{search}%')
            )
        )
    
    # Order by date
    pagination = query.order_by(Event.date.asc()).paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'events': [event.to_dict() for event in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'currentPage': page
    }), 200


@events_bp.route('/upcoming', methods=['GET'])
@jwt_required()
def get_upcoming_events():
    """Get upcoming events"""
    limit = request.args.get('limit', 5, type=int)
    
    events = Event.query.filter(
        Event.date >= datetime.utcnow(),
        Event.status == 'upcoming'
    ).order_by(Event.date.asc()).limit(limit).all()
    
    return jsonify({'events': [event.to_dict() for event in events]}), 200


@events_bp.route('/<int:event_id>', methods=['GET'])
@jwt_required()
def get_event(event_id):
    """Get a specific event"""
    event = Event.query.get(event_id)
    
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    return jsonify({'event': event.to_dict()}), 200


@events_bp.route('/', methods=['POST'])
@jwt_required()
def create_event():
    """Create a new event"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    if not data.get('title') or not data.get('date'):
        return jsonify({'error': 'Title and date are required'}), 400
    
    event = Event(
        title=data['title'],
        description=data.get('description'),
        date=datetime.fromisoformat(data['date'].replace('Z', '+00:00')),
        location=data.get('location'),
        event_type=data.get('eventType', 'general'),
        image=data.get('image'),
        organizer_id=user_id,
        max_attendees=data.get('maxAttendees'),
        is_virtual=data.get('isVirtual', False),
        meeting_link=data.get('meetingLink')
    )
    
    if data.get('registrationDeadline'):
        event.registration_deadline = datetime.fromisoformat(data['registrationDeadline'].replace('Z', '+00:00'))
    
    db.session.add(event)
    db.session.commit()
    
    return jsonify({
        'message': 'Event created successfully',
        'event': event.to_dict()
    }), 201


@events_bp.route('/<int:event_id>', methods=['PUT'])
@jwt_required()
def update_event(event_id):
    """Update an event"""
    user_id = get_jwt_identity()
    event = Event.query.get(event_id)
    data = request.get_json()
    
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    if event.organizer_id != user_id:
        return jsonify({'error': 'Not authorized to update this event'}), 403
    
    # Update fields
    if 'title' in data:
        event.title = data['title']
    if 'description' in data:
        event.description = data['description']
    if 'date' in data:
        event.date = datetime.fromisoformat(data['date'].replace('Z', '+00:00'))
    if 'location' in data:
        event.location = data['location']
    if 'eventType' in data:
        event.event_type = data['eventType']
    if 'status' in data:
        event.status = data['status']
    if 'isVirtual' in data:
        event.is_virtual = data['isVirtual']
    if 'meetingLink' in data:
        event.meeting_link = data['meetingLink']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Event updated successfully',
        'event': event.to_dict()
    }), 200


@events_bp.route('/<int:event_id>/register', methods=['POST'])
@jwt_required()
def register_for_event(event_id):
    """Register current user for an event"""
    user_id = get_jwt_identity()
    event = Event.query.get(event_id)
    
    if not event:
        return jsonify({'error': 'Event not found'}), 404
    
    # Check if already registered
    existing = EventAttendee.query.filter_by(event_id=event_id, user_id=user_id).first()
    if existing:
        return jsonify({'error': 'Already registered for this event'}), 409
    
    # Check capacity
    if event.max_attendees and event.attendees.count() >= event.max_attendees:
        return jsonify({'error': 'Event is at full capacity'}), 400
    
    attendee = EventAttendee(event_id=event_id, user_id=user_id)
    db.session.add(attendee)
    db.session.commit()
    
    return jsonify({'message': 'Successfully registered for event'}), 201


@events_bp.route('/<int:event_id>/unregister', methods=['POST'])
@jwt_required()
def unregister_from_event(event_id):
    """Unregister current user from an event"""
    user_id = get_jwt_identity()
    
    attendee = EventAttendee.query.filter_by(event_id=event_id, user_id=user_id).first()
    
    if not attendee:
        return jsonify({'error': 'Not registered for this event'}), 404
    
    db.session.delete(attendee)
    db.session.commit()
    
    return jsonify({'message': 'Successfully unregistered from event'}), 200


@events_bp.route('/my-events', methods=['GET'])
@jwt_required()
def get_my_events():
    """Get events the current user is registered for"""
    user_id = get_jwt_identity()
    
    registrations = EventAttendee.query.filter_by(user_id=user_id).all()
    events = [reg.event.to_dict() for reg in registrations if reg.event]
    
    return jsonify({'events': events}), 200
