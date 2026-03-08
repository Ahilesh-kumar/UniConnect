import sys
import os

# Add project root to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

try:
    from app import create_app, db
    print("Import app: SUCCESS")
    app = create_app()
    print("Create app: SUCCESS")
    with app.app_context():
        # Try to access models
        from app.models.productivity import Goal
        from app.models.networking import Mentor
        print("Import models: SUCCESS")
        
        # Try a query
        db.create_all()
        print("DB Create All: SUCCESS")
        print("Backend integrity check passed.")
except Exception as e:
    print(f"Backend integrity check FAILED: {e}")
    import traceback
    traceback.print_exc()
