from functools import wraps
from flask import request, jsonify
import time

# Simple in-memory rate limiter
# Dictionary to store request history: {ip_address: [timestamps]}
request_history = {}

def rate_limit(limit=5, period=60):
    """
    Decorator to rate limit endpoints.
    limit: Number of requests allowed
    period: Time window in seconds
    """
    def decorator(f):
        @wraps(f)
        def wrapped(*args, **kwargs):
            ip = request.remote_addr
            now = time.time()
            
            # Initialize history for this IP
            if ip not in request_history:
                request_history[ip] = []
            
            # Clean up old requests
            request_history[ip] = [t for t in request_history[ip] if now - t < period]
            
            # Check limit
            if len(request_history[ip]) >= limit:
                return jsonify({
                    'error': 'Too many requests',
                    'message': f'Rate limit exceeded. Try again in {period} seconds.'
                }), 429
            
            # Add current request
            request_history[ip].append(now)
            
            return f(*args, **kwargs)
        return wrapped
    return decorator
