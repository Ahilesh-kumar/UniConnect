from flask import Blueprint, jsonify
from app.models import User, Job

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/dashboard')


@dashboard_bp.route('/stats', methods=['GET'])
def get_stats():
    """Return live statistics for the landing page."""
    try:
        members_count = User.query.count()
        jobs_count = Job.query.count()
        # For "online" users, we approximate with recently active or just use a fraction
        # In a real app, you'd track sessions or use websockets
        online_count = max(1, members_count // 40)  # ~2.5% online as estimate
        
        return jsonify({
            'members': members_count,
            'online': online_count,
            'jobs': jobs_count
        })
    except Exception as e:
        # Return zeros if database isn't ready
        return jsonify({
            'members': 0,
            'online': 0,
            'jobs': 0,
            'error': str(e)
        })
