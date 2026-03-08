from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

career_bp = Blueprint('career', __name__, url_prefix='/api/career')

PATHS = [
    {
        'id': 1,
        'title': 'Software Engineering',
        'description': 'Build the future of technology',
        'icon': '💻',
        'progress': 45,
        'milestones': [
            {'id': 1, 'title': 'Complete CS Fundamentals', 'completed': True, 'resources': ['CS50 Course', 'Algorithms Book', 'LeetCode']},
            {'id': 2, 'title': 'Build 3 Projects', 'completed': True, 'resources': ['GitHub Repos', 'Portfolio Site', 'Open Source']},
            {'id': 3, 'title': 'Get First Internship', 'completed': False, 'resources': ['LinkedIn', 'Career Fair', 'Referrals']},
            {'id': 4, 'title': 'Master System Design', 'completed': False, 'resources': ['System Design Primer', 'Grokking', 'Mock Interviews']}
        ]
    },
    {
        'id': 2,
        'title': 'Product Management',
        'description': 'Shape products that millions use',
        'icon': '📊',
        'progress': 30,
        'milestones': [
            {'id': 1, 'title': 'Learn Product Basics', 'completed': True, 'resources': ['Inspired Book', 'PM Course', 'Case Studies']},
            {'id': 2, 'title': 'Complete Case Studies', 'completed': False, 'resources': ['Product School', 'Mock PM', 'Exponent']},
            {'id': 3, 'title': 'PM Internship', 'completed': False, 'resources': ['APM Programs', 'LinkedIn', 'Networking']}
        ]
    },
    {
        'id': 3,
        'title': 'Data Science',
        'description': 'Turn data into insights',
        'icon': '📈',
        'progress': 60,
        'milestones': [
            {'id': 1, 'title': 'Statistics Foundation', 'completed': True, 'resources': ['Khan Academy', 'Statistics Course', 'R Language']},
            {'id': 2, 'title': 'Machine Learning', 'completed': True, 'resources': ['Andrew Ng Course', 'Scikit-learn', 'Kaggle']},
            {'id': 3, 'title': 'Portfolio Projects', 'completed': True, 'resources': ['Data Projects', 'Jupyter Notebooks', 'Visualization']},
            {'id': 4, 'title': 'Industry Experience', 'completed': False, 'resources': ['Internships', 'Freelance', 'Research']}
        ]
    }
]

@career_bp.route('/paths', methods=['GET'])
@jwt_required()
def get_career_paths():
    return jsonify({'paths': PATHS}), 200

@career_bp.route('/paths/<int:path_id>/milestone/<int:milestone_id>', methods=['PUT'])
@jwt_required()
def update_milestone(path_id, milestone_id):
    # In a real app, this would update user progress in DB
    return jsonify({'message': 'Progress updated'}), 200
