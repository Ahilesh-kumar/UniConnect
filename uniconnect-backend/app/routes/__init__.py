# Import all blueprints for easy access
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
from app.routes.grades import grades_bp
from app.routes.productivity import productivity_bp
from app.routes.forums import forums_bp
from app.routes.timetable import timetable_bp
from app.routes.networking import networking_bp
from app.routes.directory import directory_bp
from app.routes.dashboard import dashboard_bp

__all__ = [
    'auth_bp',
    'users_bp',
    'messages_bp',
    'events_bp',
    'jobs_bp',
    'career_bp',
    'institutions_bp',
    'settings_bp',
    'notifications_bp',
    'ai_bp',
    'materials_bp',
    'grades_bp',
    'productivity_bp',
    'forums_bp',
    'timetable_bp',
    'networking_bp',
    'directory_bp',
    'dashboard_bp'
]
