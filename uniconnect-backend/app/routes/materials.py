"""
Course Materials API Routes
Handles file uploads and material distribution by course
"""

from flask import Blueprint, request, jsonify, send_from_directory
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
import os
import uuid
from datetime import datetime

materials_bp = Blueprint('materials', __name__, url_prefix='/api/materials')

# Configure upload folder
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), 'uploads', 'materials')
ALLOWED_EXTENSIONS = {'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx', 'txt', 'zip'}

# Ensure upload directory exists
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# In-memory storage for materials (in production, use database)
materials_db = []

# Sample courses
COURSES = [
    { 'id': 'CS301', 'name': 'Data Structures', 'teacher_id': 1 },
    { 'id': 'CS401', 'name': 'Machine Learning', 'teacher_id': 1 },
    { 'id': 'CS302', 'name': 'Database Systems', 'teacher_id': 2 },
    { 'id': 'CS201', 'name': 'Programming Fundamentals', 'teacher_id': 1 },
    { 'id': 'CS501', 'name': 'Cloud Computing', 'teacher_id': 2 }
]

# Sample student enrollments (student_id -> course_ids)
STUDENT_ENROLLMENTS = {
    1: ['CS301', 'CS401', 'CS201'],
    2: ['CS301', 'CS302', 'CS201'],
    3: ['CS401', 'CS501', 'CS302'],
}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def get_file_type(filename):
    ext = filename.rsplit('.', 1)[1].lower() if '.' in filename else ''
    type_map = {
        'pdf': 'PDF Document',
        'doc': 'Word Document',
        'docx': 'Word Document',
        'ppt': 'PowerPoint',
        'pptx': 'PowerPoint',
        'xls': 'Excel Spreadsheet',
        'xlsx': 'Excel Spreadsheet',
        'txt': 'Text File',
        'zip': 'Archive'
    }
    return type_map.get(ext, 'File')


@materials_bp.route('/courses', methods=['GET'])
@jwt_required()
def get_courses():
    """Get all courses (for teachers to select)"""
    user_id = get_jwt_identity()
    # In production, filter by teacher's assigned courses
    return jsonify({'courses': COURSES}), 200


@materials_bp.route('/upload', methods=['POST'])
@jwt_required()
def upload_material():
    """Upload course material (teacher only)"""
    user_id = get_jwt_identity()
    
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    course_id = request.form.get('course_id')
    title = request.form.get('title', '')
    description = request.form.get('description', '')
    
    if not course_id:
        return jsonify({'error': 'Course ID is required'}), 400
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if not allowed_file(file.filename):
        return jsonify({'error': f'File type not allowed. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'}), 400
    
    # Generate unique filename
    original_filename = secure_filename(file.filename)
    ext = original_filename.rsplit('.', 1)[1].lower() if '.' in original_filename else ''
    unique_filename = f"{uuid.uuid4().hex}.{ext}"
    
    # Save file
    file_path = os.path.join(UPLOAD_FOLDER, unique_filename)
    file.save(file_path)
    
    # Create material record
    material = {
        'id': len(materials_db) + 1,
        'title': title or original_filename,
        'description': description,
        'filename': original_filename,
        'stored_filename': unique_filename,
        'file_type': get_file_type(original_filename),
        'course_id': course_id,
        'course_name': next((c['name'] for c in COURSES if c['id'] == course_id), course_id),
        'teacher_id': user_id,
        'uploaded_at': datetime.now().isoformat(),
        'download_url': f'/api/materials/download/{unique_filename}'
    }
    
    materials_db.append(material)
    
    return jsonify({
        'message': 'Material uploaded successfully',
        'material': material
    }), 201


@materials_bp.route('/teacher', methods=['GET'])
@jwt_required()
def get_teacher_materials():
    """Get all materials uploaded by the teacher"""
    user_id = get_jwt_identity()
    
    # Filter by teacher (in production, check user role)
    teacher_materials = [m for m in materials_db if m.get('teacher_id') == user_id]
    
    # Also add some sample materials if empty
    if not teacher_materials:
        sample_materials = [
            {
                'id': 100,
                'title': 'Week 1 - Introduction to Data Structures',
                'description': 'Overview of arrays, linked lists, and complexity analysis',
                'filename': 'week1_intro.pdf',
                'file_type': 'PDF Document',
                'course_id': 'CS301',
                'course_name': 'Data Structures',
                'teacher_id': user_id,
                'uploaded_at': '2024-01-10T10:00:00',
                'download_url': '#'
            },
            {
                'id': 101,
                'title': 'Assignment 1 - Array Problems',
                'description': 'Solve 5 array manipulation problems',
                'filename': 'assignment1.docx',
                'file_type': 'Word Document',
                'course_id': 'CS301',
                'course_name': 'Data Structures',
                'teacher_id': user_id,
                'uploaded_at': '2024-01-12T14:30:00',
                'download_url': '#'
            }
        ]
        return jsonify({'materials': sample_materials}), 200
    
    return jsonify({'materials': teacher_materials}), 200


@materials_bp.route('/student', methods=['GET'])
@jwt_required()
def get_student_materials():
    """Get materials for courses the student is enrolled in"""
    user_id = get_jwt_identity()
    
    # Get student's enrolled courses
    enrolled_courses = STUDENT_ENROLLMENTS.get(user_id, ['CS301', 'CS401'])  # Default courses if not found
    
    # Filter materials by enrolled courses
    student_materials = [m for m in materials_db if m.get('course_id') in enrolled_courses]
    
    # Add sample materials if empty
    if not student_materials:
        sample_materials = [
            {
                'id': 100,
                'title': 'Week 1 - Introduction to Data Structures',
                'description': 'Overview of arrays, linked lists, and complexity analysis',
                'filename': 'week1_intro.pdf',
                'file_type': 'PDF Document',
                'course_id': 'CS301',
                'course_name': 'Data Structures',
                'teacher_name': 'Dr. Smith',
                'uploaded_at': '2024-01-10T10:00:00',
                'download_url': '#'
            },
            {
                'id': 101,
                'title': 'Assignment 1 - Array Problems',
                'description': 'Solve 5 array manipulation problems',
                'filename': 'assignment1.docx',
                'file_type': 'Word Document',
                'course_id': 'CS301',
                'course_name': 'Data Structures',
                'teacher_name': 'Dr. Smith',
                'uploaded_at': '2024-01-12T14:30:00',
                'download_url': '#'
            },
            {
                'id': 102,
                'title': 'ML Lecture Notes - Week 1',
                'description': 'Introduction to supervised learning',
                'filename': 'ml_week1.pdf',
                'file_type': 'PDF Document',
                'course_id': 'CS401',
                'course_name': 'Machine Learning',
                'teacher_name': 'Prof. Johnson',
                'uploaded_at': '2024-01-08T09:00:00',
                'download_url': '#'
            }
        ]
        # Filter sample materials by enrolled courses
        student_materials = [m for m in sample_materials if m.get('course_id') in enrolled_courses]
    
    return jsonify({
        'materials': student_materials,
        'enrolled_courses': enrolled_courses
    }), 200


@materials_bp.route('/course/<course_id>', methods=['GET'])
@jwt_required()
def get_course_materials(course_id):
    """Get materials for a specific course"""
    course_materials = [m for m in materials_db if m.get('course_id') == course_id]
    return jsonify({'materials': course_materials}), 200


@materials_bp.route('/download/<filename>', methods=['GET'])
def download_material(filename):
    """Download a material file"""
    try:
        return send_from_directory(UPLOAD_FOLDER, filename, as_attachment=True)
    except FileNotFoundError:
        return jsonify({'error': 'File not found'}), 404


@materials_bp.route('/<int:material_id>', methods=['DELETE'])
@jwt_required()
def delete_material(material_id):
    """Delete a material (teacher only)"""
    user_id = get_jwt_identity()
    
    global materials_db
    material = next((m for m in materials_db if m['id'] == material_id), None)
    
    if not material:
        return jsonify({'error': 'Material not found'}), 404
    
    if material.get('teacher_id') != user_id:
        return jsonify({'error': 'Unauthorized'}), 403
    
    # Delete file
    file_path = os.path.join(UPLOAD_FOLDER, material.get('stored_filename', ''))
    if os.path.exists(file_path):
        os.remove(file_path)
    
    # Remove from database
    materials_db = [m for m in materials_db if m['id'] != material_id]
    
    return jsonify({'message': 'Material deleted successfully'}), 200
