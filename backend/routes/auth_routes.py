"""
Authentication Routes – Register, Login, Profile
"""

from flask import Blueprint, request, jsonify, g
from utils.helpers import hash_password, verify_password, remove_sensitive
from utils.validators import validate_email, validate_password, validate_required_fields
from middleware.auth_middleware import generate_token, require_auth
from services.db_service import DBService
from services.notification_service import NotificationService
import uuid
from datetime import datetime, timezone

auth_bp = Blueprint('auth', __name__)


@auth_bp.route('/register', methods=['POST'])
def register():
    """Register a new user (role: user)"""
    data = request.get_json(silent=True) or {}

    ok, msg = validate_required_fields(data, ['name', 'email', 'password'])
    if not ok:
        return jsonify({'error': msg}), 400

    if not validate_email(data['email']):
        return jsonify({'error': 'Invalid email address'}), 400

    pw_ok, pw_msg = validate_password(data['password'])
    if not pw_ok:
        return jsonify({'error': pw_msg}), 400

    # Check duplicate email
    existing = DBService.find_one('users', {'email': data['email'].lower()})
    if existing:
        return jsonify({'error': 'An account with this email already exists'}), 409

    user = {
        '_id':           str(uuid.uuid4()),
        'name':          data['name'].strip(),
        'email':         data['email'].lower().strip(),
        'password':      hash_password(data['password']),
        'role':          'user',
        'phone':         data.get('phone', ''),
        'avatar':        data.get('avatar', ''),
        'date_of_birth': data.get('date_of_birth', ''),
        'address':       data.get('address', ''),
        'preferences':   data.get('preferences', {}),
        'active':        True,
        'email_verified': False,
        'created_at':    datetime.now(timezone.utc).isoformat(),
    }
    saved = DBService.insert_document('users', user)

    # Welcome notification
    NotificationService.create_notification(
        user_id=saved['_id'],
        notification_type='system',
        title='Welcome to BookEase!',
        message='Your account has been created. Start booking appointments now.',
    )

    token = generate_token(saved['_id'], saved['email'], saved['role'])
    return jsonify({
        'message': 'Account created successfully',
        'token':   token,
        'user':    remove_sensitive(saved),
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    """Authenticate a user and return JWT"""
    data = request.get_json(silent=True) or {}

    ok, msg = validate_required_fields(data, ['email', 'password'])
    if not ok:
        return jsonify({'error': msg}), 400

    user = DBService.find_one('users', {'email': data['email'].lower()})
    if not user:
        return jsonify({'error': 'Invalid email or password'}), 401

    if not user.get('active', True):
        return jsonify({'error': 'Account is deactivated. Contact support.'}), 403

    if not verify_password(data['password'], user.get('password', '')):
        return jsonify({'error': 'Invalid email or password'}), 401

    # Update last login
    DBService.update_document('users', user['_id'], {
        'last_login': datetime.now(timezone.utc).isoformat()
    })

    token = generate_token(user['_id'], user['email'], user['role'])
    return jsonify({
        'message': 'Login successful',
        'token':   token,
        'user':    remove_sensitive(user),
    }), 200


@auth_bp.route('/me', methods=['GET'])
@require_auth
def me():
    """Get the current user's profile"""
    user = DBService.get_document('users', g.user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify({'user': remove_sensitive(user)}), 200


@auth_bp.route('/profile', methods=['PUT'])
@require_auth
def update_profile():
    """Update the current user's profile"""
    data = request.get_json(silent=True) or {}
    allowed = ['name', 'phone', 'address', 'date_of_birth', 'avatar', 'preferences']
    updates = {k: v for k, v in data.items() if k in allowed}

    updated = DBService.update_document('users', g.user_id, updates)
    if not updated:
        return jsonify({'error': 'User not found'}), 404

    return jsonify({'message': 'Profile updated', 'user': remove_sensitive(updated)}), 200


@auth_bp.route('/change-password', methods=['PUT'])
@require_auth
def change_password():
    """Change the current user's password"""
    data = request.get_json(silent=True) or {}

    ok, msg = validate_required_fields(data, ['current_password', 'new_password'])
    if not ok:
        return jsonify({'error': msg}), 400

    user = DBService.get_document('users', g.user_id)
    if not verify_password(data['current_password'], user.get('password', '')):
        return jsonify({'error': 'Current password is incorrect'}), 400

    pw_ok, pw_msg = validate_password(data['new_password'])
    if not pw_ok:
        return jsonify({'error': pw_msg}), 400

    DBService.update_document('users', g.user_id, {
        'password': hash_password(data['new_password'])
    })
    return jsonify({'message': 'Password changed successfully'}), 200


@auth_bp.route('/register/provider', methods=['POST'])
def register_provider():
    """Register a new service provider account"""
    data = request.get_json(silent=True) or {}

    ok, msg = validate_required_fields(data, ['name', 'email', 'password', 'category_id', 'specialty'])
    if not ok:
        return jsonify({'error': msg}), 400

    if not validate_email(data['email']):
        return jsonify({'error': 'Invalid email address'}), 400

    pw_ok, pw_msg = validate_password(data['password'])
    if not pw_ok:
        return jsonify({'error': pw_msg}), 400

    existing = DBService.find_one('users', {'email': data['email'].lower()})
    if existing:
        return jsonify({'error': 'An account with this email already exists'}), 409

    user = {
        '_id':       str(uuid.uuid4()),
        'name':      data['name'].strip(),
        'email':     data['email'].lower().strip(),
        'password':  hash_password(data['password']),
        'role':      'provider',
        'phone':     data.get('phone', ''),
        'active':    True,
        'approved':  False,  # Admin must approve
        'created_at': datetime.now(timezone.utc).isoformat(),
    }
    saved_user = DBService.insert_document('users', user)

    # Create provider profile
    provider = {
        '_id':             str(uuid.uuid4()),
        'user_id':         saved_user['_id'],
        'name':            data['name'].strip(),
        'email':           data['email'].lower().strip(),
        'category_id':     data['category_id'],
        'specialty':       data.get('specialty', ''),
        'qualifications':  data.get('qualifications', ''),
        'experience_years': data.get('experience_years', 0),
        'bio':             data.get('bio', ''),
        'phone':           data.get('phone', ''),
        'address':         data.get('address', ''),
        'location':        data.get('location', ''),
        'rating':          0.0,
        'total_ratings':   0,
        'consultation_fee': data.get('consultation_fee', 0),
        'avg_duration_minutes': data.get('avg_duration_minutes', 30),
        'working_hours':   data.get('working_hours', {'start': '09:00', 'end': '17:00'}),
        'break_time':      data.get('break_time', {'start': '13:00', 'end': '14:00'}),
        'working_days':    data.get('working_days', ['Monday','Tuesday','Wednesday','Thursday','Friday']),
        'max_daily_appointments': data.get('max_daily_appointments', 20),
        'approval_required': data.get('approval_required', False),
        'active':          True,
        'approved':        False,
    }
    DBService.insert_document('providers', provider)

    token = generate_token(saved_user['_id'], saved_user['email'], saved_user['role'])
    return jsonify({
        'message': 'Provider account created. Awaiting admin approval.',
        'token':   token,
        'user':    remove_sensitive(saved_user),
    }), 201
