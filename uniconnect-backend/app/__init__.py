from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from datetime import timedelta
import os

# Initialize extensions
db = SQLAlchemy()
jwt = JWTManager()


def create_app():
    """Application factory for Flask app"""
    app = Flask(__name__)
    
    # Configuration
    app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'uniconnect-secret-key-2024')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URL', 'sqlite:///uniconnect.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['JWT_SECRET_KEY'] = os.environ.get('JWT_SECRET_KEY', 'jwt-secret-key-2024')
    app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=7)
    
    # Initialize extensions with app
    db.init_app(app)
    jwt.init_app(app)
    
    # Configure CORS
    CORS(app, origins=['http://localhost:5173', 'http://localhost:5174', 'http://127.0.0.1:5173', 'http://127.0.0.1:5174'], supports_credentials=True)
    
    # Register blueprints
    # Register blueprints
    from app.routes.auth import auth_bp
    from app.routes.users import users_bp
    from app.routes.messages import messages_bp
    from app.routes.events import events_bp
    from app.routes.jobs import jobs_bp
    from app.routes.career import career_bp
    from app.routes.institutions import institutions_bp
    from app.routes.settings import settings_bp
    from app.routes.notifications import notifications_bp
    from app.routes.ai import ai_bp
    from app.routes.materials import materials_bp
    from app.routes.networking import networking_bp
    from app.routes.productivity import productivity_bp
    from app.routes.directory import directory_bp
    from app.routes.dashboard import dashboard_bp
    
    app.register_blueprint(auth_bp)
    app.register_blueprint(users_bp)
    app.register_blueprint(messages_bp)
    app.register_blueprint(events_bp)
    app.register_blueprint(jobs_bp)
    app.register_blueprint(career_bp)
    app.register_blueprint(institutions_bp, url_prefix='/api/institutions')
    app.register_blueprint(settings_bp)
    app.register_blueprint(notifications_bp)
    app.register_blueprint(ai_bp)
    app.register_blueprint(materials_bp)
    app.register_blueprint(networking_bp)
    app.register_blueprint(productivity_bp)
    app.register_blueprint(directory_bp)
    app.register_blueprint(dashboard_bp, url_prefix='/api/dashboard')

    from app.routes.forums import forums_bp
    app.register_blueprint(forums_bp)

    from app.routes.grades import grades_bp
    app.register_blueprint(grades_bp)

    from app.routes.timetable import timetable_bp
    app.register_blueprint(timetable_bp)
    
    # Create database tables and seed data
    with app.app_context():
        db.create_all()
        seed_data()
    
    # Health check endpoint
    @app.route('/api/health')
    def health_check():
        return {'status': 'healthy', 'message': 'UniConnect API is running'}
    
    return app


def seed_data():
    """Seed database with initial test data"""
    from app.models import User, Institution, Event, Job, CareerPath, Message, Conversation
    from app.models.productivity import Goal, Note, Deadline
    from app.models.networking import Mentor, StudyGroup, CoffeeChat
    from datetime import datetime, timedelta
    
    # Check if data already exists
    if User.query.first():
        return
    
    # Create demo institutions first
    demo_institution = Institution(
        name='University of Technology',
        code='UOT',
        domain='university.edu',
        description='A leading institution for technology education',
        location='San Francisco, CA',
        website='https://university.edu',
        is_verified=True
    )
    db.session.add(demo_institution)
    
    demo_institution2 = Institution(
        name='State Business School',
        code='SBS',
        domain='sbs.edu',
        description='Premier business education institution',
        location='New York, NY',
        website='https://sbs.edu',
        is_verified=True
    )
    db.session.add(demo_institution2)
    db.session.flush()  # Get IDs

    
    # Create test users
    users = [
        User(
            email='john@university.edu',
            name='John Smith',
            role='alumni',
            institution_id=demo_institution.id,
            graduation_year=2020,
            major='Computer Science',
            company='Google',
            job_title='Senior Software Engineer',
            location='San Francisco, CA',
            bio='Passionate about building scalable systems.',
            skills='Python,JavaScript,React,Machine Learning',
            face_id_enrolled=True
        ),
        User(
            email='sarah@university.edu',
            name='Sarah Johnson',
            role='alumni',
            institution_id=demo_institution2.id,
            graduation_year=2019,
            major='Business Administration',
            company='McKinsey & Company',
            job_title='Management Consultant',
            location='New York, NY',
            bio='Helping companies solve complex problems.',
            skills='Strategy,Analytics,Leadership,Communication',
            voice_enrolled=True
        ),
        User(
            email='mike@university.edu',
            name='Mike Chen',
            role='student',
            institution_id=demo_institution.id,
            graduation_year=2025,
            major='Data Science',
            bio='Aspiring data scientist interested in AI.',
            skills='Python,SQL,Machine Learning,Statistics'
        ),
        User(
            email='test@test.com',
            name='Test User',
            role='student',
            institution_id=demo_institution.id,
            graduation_year=2024,
            major='Computer Science',
            bio='Test account for development.',
            skills='Testing,Debugging'
        ),
        User(
            email='teacher@university.edu',
            name='Dr. Emily Wilson',
            role='teacher',
            institution_id=demo_institution.id,
            department='Computer Science',
            bio='Professor specializing in AI and Machine Learning.',
            skills='Machine Learning,Deep Learning,Research',
            face_id_enrolled=True,
            voice_enrolled=True
        ),
        User(
            email='admin@university.edu',
            name='Admin User',
            role='admin',
            institution_id=demo_institution.id,
            bio='Institution administrator.'
        ),
        User(
            email='recruiter@techcorp.com',
            name='Tom Recruiter',
            role='recruiter',
            company='TechCorp Inc.',
            job_title='Senior Recruiter',
            location='Silicon Valley, CA',
            bio='Hiring top talent for leading tech companies.'
        )
    ]
    
    for user in users:
        user.set_password('password123')
        db.session.add(user)
    
    db.session.commit()
    
    # Create test events
    events = [
        Event(
            title='Tech Career Fair 2024',
            description='Annual career fair featuring top tech companies.',
            date=datetime.utcnow() + timedelta(days=14),
            location='University Main Hall',
            event_type='career',
            organizer_id=1,
            max_attendees=200,
            status='upcoming'
        ),
        Event(
            title='Alumni Networking Night',
            description='Connect with successful alumni from various industries.',
            date=datetime.utcnow() + timedelta(days=7),
            location='Alumni Center',
            event_type='networking',
            organizer_id=2,
            max_attendees=50,
            status='upcoming'
        ),
        Event(
            title='Resume Building Workshop',
            description='Learn how to create a standout resume.',
            date=datetime.utcnow() + timedelta(days=3),
            location='Career Services Office',
            event_type='workshop',
            organizer_id=1,
            is_virtual=True,
            meeting_link='https://zoom.us/workshop123',
            status='upcoming'
        )
    ]
    
    for event in events:
        db.session.add(event)
    
    # Create test jobs
    jobs = [
        Job(
            title='Software Engineer Intern',
            company='Google',
            description='Join our team to build amazing products.',
            location='Mountain View, CA',
            job_type='internship',
            experience_level='entry',
            salary_range='$8,000 - $10,000/month',
            skills_required='Python,Java,Problem Solving',
            posted_by_id=1,
            is_remote=False
        ),
        Job(
            title='Data Analyst',
            company='Amazon',
            description='Analyze data to drive business decisions.',
            location='Seattle, WA',
            job_type='full-time',
            experience_level='entry',
            salary_range='$80,000 - $100,000/year',
            skills_required='SQL,Python,Excel,Tableau',
            posted_by_id=2,
            is_remote=True
        ),
        Job(
            title='Product Manager',
            company='Meta',
            description='Lead product development for social features.',
            location='Menlo Park, CA',
            job_type='full-time',
            experience_level='mid',
            salary_range='$150,000 - $200,000/year',
            skills_required='Product Strategy,Analytics,Communication',
            posted_by_id=1,
            is_remote=False
        )
    ]
    
    for job in jobs:
        db.session.add(job)
    
    # Create career paths
    career_paths = [
        CareerPath(
            title='Software Engineer',
            description='Build and maintain software applications.',
            category='technology',
            average_salary='$120,000 - $180,000',
            growth_rate='22%',
            education_required="Bachelor's in CS or related",
            required_skills='Programming,Problem Solving,Data Structures,Algorithms',
            career_steps='Learn Programming|Build Projects|Get Internship|Entry Level Job|Senior Engineer',
            icon='Code',
            color='#6366f1'
        ),
        CareerPath(
            title='Data Scientist',
            description='Extract insights from complex data.',
            category='technology',
            average_salary='$130,000 - $190,000',
            growth_rate='35%',
            education_required="Bachelor's/Master's in Data Science, Statistics, or CS",
            required_skills='Python,Statistics,Machine Learning,SQL',
            career_steps='Learn Statistics|Learn Python|Build ML Projects|Get Internship|Data Scientist Role',
            icon='BarChart',
            color='#8b5cf6'
        ),
        CareerPath(
            title='Product Manager',
            description='Drive product strategy and development.',
            category='business',
            average_salary='$140,000 - $200,000',
            growth_rate='10%',
            education_required="Bachelor's in Business, CS, or MBA",
            required_skills='Strategy,Communication,Analytics,Leadership',
            career_steps='Gain Domain Expertise|Learn Product Skills|Associate PM|Product Manager|Senior PM',
            icon='Briefcase',
            color='#ec4899'
        )
    ]
    
    for path in career_paths:
        db.session.add(path)
    
    # Create sample conversation and messages
    conv = Conversation(user1_id=3, user2_id=1, last_message_at=datetime.utcnow())
    db.session.add(conv)
    db.session.commit()
    
    messages = [
        Message(sender_id=3, receiver_id=1, content='Hi John! I saw you work at Google. Could you share some tips for the interview?', is_read=True),
        Message(sender_id=1, receiver_id=3, content='Hey Mike! Sure, happy to help. The key is practicing algorithms and system design.', is_read=True),
        Message(sender_id=3, receiver_id=1, content='Thanks! Any resources you recommend?', is_read=False)
    ]
    
    for msg in messages:
        db.session.add(msg)
    
    db.session.commit()
    print('Database seeded successfully!')
