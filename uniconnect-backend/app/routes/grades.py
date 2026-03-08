from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.grades import Course, StudentGrade, Assignment
from app import db
from datetime import datetime

grades_bp = Blueprint('grades', __name__, url_prefix='/api/grades')

@grades_bp.route('/', methods=['GET'])
@jwt_required()
def get_my_grades():
    current_user_id = get_jwt_identity()
    grades = StudentGrade.query.filter_by(user_id=current_user_id).order_by(StudentGrade.semester.desc()).all()
    return jsonify({'grades': [g.to_dict() for g in grades]}), 200

@grades_bp.route('/', methods=['POST'])
@jwt_required()
def add_grade():
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    if not data.get('course_name') or not data.get('credits') or not data.get('semester'):
        return jsonify({'error': 'Missing required fields'}), 400
        
    new_grade = StudentGrade(
        user_id=current_user_id,
        course_name=data['course_name'],
        course_code=data.get('course_code', ''),
        credits=data['credits'],
        semester=data['semester'],
        grade=data.get('grade'),
        score=data.get('score'),
        status=data.get('status', 'in-progress')
    )
    
    db.session.add(new_grade)
    db.session.commit()
    
    return jsonify({'message': 'Grade added', 'grade': new_grade.to_dict()}), 201

@grades_bp.route('/<int:grade_id>', methods=['PUT'])
@jwt_required()
def update_grade(grade_id):
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    grade_entry = StudentGrade.query.filter_by(id=grade_id, user_id=current_user_id).first()
    if not grade_entry:
        return jsonify({'error': 'Grade entry not found'}), 404
        
    if 'grade' in data:
        grade_entry.grade = data['grade']
    if 'score' in data:
        grade_entry.score = data['score']
    if 'status' in data:
        grade_entry.status = data['status']
        
    db.session.commit()
    return jsonify({'message': 'Grade updated', 'grade': grade_entry.to_dict()}), 200

@grades_bp.route('/<int:grade_id>', methods=['DELETE'])
@jwt_required()
def delete_grade(grade_id):
    current_user_id = get_jwt_identity()
    grade_entry = StudentGrade.query.filter_by(id=grade_id, user_id=current_user_id).first()
    
    if not grade_entry:
        return jsonify({'error': 'Grade entry not found'}), 404
        
    db.session.delete(grade_entry)
    db.session.commit()
    return jsonify({'message': 'Grade deleted'}), 200

@grades_bp.route('/courses', methods=['GET'])
def get_catalog():
    courses = Course.query.all()
    return jsonify({'courses': [c.to_dict() for c in courses]}), 200

# Assignment Routes

@grades_bp.route('/<int:grade_id>/assignments', methods=['POST'])
@jwt_required()
def add_assignment(grade_id):
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    # Verify ownership
    student_grade = StudentGrade.query.filter_by(id=grade_id, user_id=current_user_id).first()
    if not student_grade:
        return jsonify({'error': 'Course not found or unauthorized'}), 404
        
    if not data.get('name'):
        return jsonify({'error': 'Assignment name is required'}), 400
        
    date_obj = None
    if data.get('date'):
        try:
            date_obj = datetime.strptime(data['date'], '%Y-%m-%d').date()
        except ValueError:
             pass # Ignore invalid date
             
    new_assignment = Assignment(
        grade_id=grade_id,
        name=data['name'],
        score=data.get('score'),
        max_score=data.get('max_score', 100.0),
        weight=data.get('weight', 0.0),
        date=date_obj
    )
    
    db.session.add(new_assignment)
    db.session.commit()
    
    return jsonify({'message': 'Assignment added', 'assignment': new_assignment.to_dict()}), 201

@grades_bp.route('/assignments/<int:assignment_id>', methods=['PUT'])
@jwt_required()
def update_assignment(assignment_id):
    current_user_id = get_jwt_identity()
    data = request.get_json()
    
    # Ownership check via join
    assignment = Assignment.query.join(StudentGrade).filter(
        Assignment.id == assignment_id, 
        StudentGrade.user_id == current_user_id
    ).first()
    
    if not assignment:
        return jsonify({'error': 'Assignment not found'}), 404
        
    if 'name' in data:
        assignment.name = data['name']
    if 'score' in data:
        assignment.score = data['score']
    if 'max_score' in data:
        assignment.max_score = data['max_score']
    if 'weight' in data:
        assignment.weight = data['weight']
    if 'date' in data:
        try:
            assignment.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        except ValueError:
            pass

    db.session.commit()
    return jsonify({'message': 'Assignment updated', 'assignment': assignment.to_dict()}), 200

@grades_bp.route('/assignments/<int:assignment_id>', methods=['DELETE'])
@jwt_required()
def delete_assignment(assignment_id):
    current_user_id = get_jwt_identity()
    
    assignment = Assignment.query.join(StudentGrade).filter(
        Assignment.id == assignment_id, 
        StudentGrade.user_id == current_user_id
    ).first()
    
    if not assignment:
        return jsonify({'error': 'Assignment not found'}), 404
        
    db.session.delete(assignment)
    db.session.commit()
    return jsonify({'message': 'Assignment deleted'}), 200
