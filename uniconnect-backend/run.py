"""
UniConnect Backend - Main Entry Point
Run this file to start the Flask development server
"""
from app import create_app

app = create_app()

if __name__ == '__main__':
    print('Starting UniConnect Backend API...')
    print('API running at: http://localhost:5000')
    print('Health check: http://localhost:5000/api/health')
    app.run(debug=True, port=5000)
