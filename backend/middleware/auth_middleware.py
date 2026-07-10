"""
JWT Authentication Middleware
Provides decorators for protecting routes and enforcing role-based access.
"""

import os
import functools
from datetime import datetime, timedelta, timezone
from typing import Optional

import jwt
from flask import request, jsonify, g


SECRET_KEY  = os.getenv('JWT_SECRET', 'dev-secret-change-in-production')
ALGORITHM   = 'HS256'
EXPIRY_HOURS = int(os.getenv('JWT_EXPIRY_HOURS', 24))


# ─── Token Helpers ───────────────────────────────────────────────────────────

def generate_token(user_id: str, email: str, role: str) -> str:
    """Create a signed JWT for the given user"""
    payload = {
        'sub':   user_id,
        'email': email,
        'role':  role,
        'iat':   datetime.now(timezone.utc),
        'exp':   datetime.now(timezone.utc) + timedelta(hours=EXPIRY_HOURS),
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    """Decode and validate a JWT; returns payload or None"""
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None


def _extract_bearer_token() -> Optional[str]:
    """Pull the token from the Authorization header"""
    auth_header = request.headers.get('Authorization', '')
    if auth_header.startswith('Bearer '):
        return auth_header.split(' ', 1)[1]
    return None


# ─── Decorators ──────────────────────────────────────────────────────────────

def require_auth(f):
    """Require a valid JWT. Sets g.user_id, g.email, g.role."""
    @functools.wraps(f)
    def decorated(*args, **kwargs):
        token = _extract_bearer_token()
        if not token:
            return jsonify({'error': 'Authentication required', 'message': 'No token provided'}), 401

        payload = decode_token(token)
        if not payload:
            return jsonify({'error': 'Invalid or expired token', 'message': 'Please login again'}), 401

        g.user_id = payload['sub']
        g.email   = payload.get('email')
        g.role    = payload.get('role', 'user')
        return f(*args, **kwargs)

    return decorated


def require_role(*allowed_roles):
    """Require auth AND one of the specified roles."""
    def decorator(f):
        @functools.wraps(f)
        @require_auth
        def decorated(*args, **kwargs):
            if g.role not in allowed_roles:
                return jsonify({
                    'error':   'Forbidden',
                    'message': f'Role {g.role!r} is not authorized for this action',
                }), 403
            return f(*args, **kwargs)
        return decorated
    return decorator


# Shorthand decorators
def require_admin(f):
    return require_role('admin')(f)


def require_provider(f):
    return require_role('provider', 'admin')(f)


def require_user(f):
    return require_role('user', 'provider', 'admin')(f)


# ─── Optional Auth ────────────────────────────────────────────────────────────

def optional_auth(f):
    """Try to authenticate but don't fail if no token is present"""
    @functools.wraps(f)
    def decorated(*args, **kwargs):
        token = _extract_bearer_token()
        if token:
            payload = decode_token(token)
            if payload:
                g.user_id = payload['sub']
                g.email   = payload.get('email')
                g.role    = payload.get('role', 'user')
            else:
                g.user_id = None
                g.email   = None
                g.role    = None
        else:
            g.user_id = None
            g.email   = None
            g.role    = None
        return f(*args, **kwargs)
    return decorated
