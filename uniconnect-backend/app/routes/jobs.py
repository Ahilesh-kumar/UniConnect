from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from app import db
from app.models import Job

jobs_bp = Blueprint('jobs', __name__, url_prefix='/api/jobs')


@jobs_bp.route('/', methods=['GET'])
@jwt_required()
def get_jobs():
    """Get all jobs with optional filtering"""
    job_type = request.args.get('type')
    experience = request.args.get('experience')
    location = request.args.get('location')
    remote = request.args.get('remote')
    search = request.args.get('search')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('perPage', 20, type=int)
    
    query = Job.query.filter(Job.status == 'active')
    
    # Apply filters
    if job_type:
        query = query.filter(Job.job_type == job_type)
    if experience:
        query = query.filter(Job.experience_level == experience)
    if location:
        query = query.filter(Job.location.ilike(f'%{location}%'))
    if remote == 'true':
        query = query.filter(Job.is_remote == True)
    if search:
        query = query.filter(
            db.or_(
                Job.title.ilike(f'%{search}%'),
                Job.company.ilike(f'%{search}%'),
                Job.description.ilike(f'%{search}%')
            )
        )
    
    # Order by creation date
    pagination = query.order_by(Job.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'jobs': [job.to_dict() for job in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'currentPage': page
    }), 200


@jobs_bp.route('/recent', methods=['GET'])
@jwt_required()
def get_recent_jobs():
    """Get recent job postings"""
    limit = request.args.get('limit', 5, type=int)
    
    jobs = Job.query.filter(Job.status == 'active').order_by(Job.created_at.desc()).limit(limit).all()
    
    return jsonify({'jobs': [job.to_dict() for job in jobs]}), 200


@jobs_bp.route('/<int:job_id>', methods=['GET'])
@jwt_required()
def get_job(job_id):
    """Get a specific job"""
    job = Job.query.get(job_id)
    
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    
    return jsonify({'job': job.to_dict()}), 200


@jobs_bp.route('/', methods=['POST'])
@jwt_required()
def create_job():
    """Create a new job posting"""
    user_id = get_jwt_identity()
    data = request.get_json()
    
    if not data.get('title') or not data.get('company'):
        return jsonify({'error': 'Title and company are required'}), 400
    
    job = Job(
        title=data['title'],
        company=data['company'],
        description=data.get('description'),
        location=data.get('location'),
        job_type=data.get('jobType', 'full-time'),
        experience_level=data.get('experienceLevel', 'entry'),
        salary_range=data.get('salaryRange'),
        requirements=','.join(data['requirements']) if isinstance(data.get('requirements'), list) else data.get('requirements'),
        skills_required=','.join(data['skillsRequired']) if isinstance(data.get('skillsRequired'), list) else data.get('skillsRequired'),
        application_url=data.get('applicationUrl'),
        application_email=data.get('applicationEmail'),
        is_remote=data.get('isRemote', False),
        posted_by_id=user_id
    )
    
    if data.get('deadline'):
        job.deadline = datetime.fromisoformat(data['deadline'].replace('Z', '+00:00'))
    
    db.session.add(job)
    db.session.commit()
    
    return jsonify({
        'message': 'Job posted successfully',
        'job': job.to_dict()
    }), 201


@jobs_bp.route('/<int:job_id>', methods=['PUT'])
@jwt_required()
def update_job(job_id):
    """Update a job posting"""
    user_id = get_jwt_identity()
    job = Job.query.get(job_id)
    data = request.get_json()
    
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    
    if job.posted_by_id != user_id:
        return jsonify({'error': 'Not authorized to update this job'}), 403
    
    # Update fields
    if 'title' in data:
        job.title = data['title']
    if 'company' in data:
        job.company = data['company']
    if 'description' in data:
        job.description = data['description']
    if 'location' in data:
        job.location = data['location']
    if 'jobType' in data:
        job.job_type = data['jobType']
    if 'experienceLevel' in data:
        job.experience_level = data['experienceLevel']
    if 'salaryRange' in data:
        job.salary_range = data['salaryRange']
    if 'status' in data:
        job.status = data['status']
    if 'isRemote' in data:
        job.is_remote = data['isRemote']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Job updated successfully',
        'job': job.to_dict()
    }), 200


@jobs_bp.route('/<int:job_id>', methods=['DELETE'])
@jwt_required()
def delete_job(job_id):
    """Delete a job posting"""
    user_id = get_jwt_identity()
    job = Job.query.get(job_id)
    
    if not job:
        return jsonify({'error': 'Job not found'}), 404
    
    if job.posted_by_id != user_id:
        return jsonify({'error': 'Not authorized to delete this job'}), 403
    
    db.session.delete(job)
    db.session.commit()
    
    return jsonify({'message': 'Job deleted successfully'}), 200
