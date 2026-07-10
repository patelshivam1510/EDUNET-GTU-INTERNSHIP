"""
User Routes – Profile, Preferences
"""

from flask import Blueprint, request, jsonify, g
from middleware.auth_middleware import require_auth
from services.db_service import DBService
from utils.helpers import remove_sensitive
from utils.validators import paginate_params

user_bp = Blueprint('users', __name__)


@user_bp.route('/profile', methods=['GET'])
@require_auth
def get_profile():
    user = DBService.get_document('users', g.user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify({'user': remove_sensitive(user)}), 200


@user_bp.route('/profile', methods=['PUT'])
@require_auth
def update_profile():
    data    = request.get_json(silent=True) or {}
    allowed = ['name', 'phone', 'address', 'date_of_birth', 'avatar', 'preferences']
    updates = {k: v for k, v in data.items() if k in allowed}

    updated = DBService.update_document('users', g.user_id, updates)
    if not updated:
        return jsonify({'error': 'User not found'}), 404
    return jsonify({'message': 'Profile updated', 'user': remove_sensitive(updated)}), 200


@user_bp.route('/dashboard', methods=['GET'])
@require_auth
def user_dashboard():
    """Summary data for user dashboard"""
    from datetime import datetime, timezone
    today = datetime.now(timezone.utc).strftime('%Y-%m-%d')

    upcoming = DBService.query_documents('appointments', {
        'user_id': g.user_id,
        'date':    {'$gte': today},
        'status':  {'$in': ['confirmed', 'approved', 'pending']},
    }, limit=5)
    upcoming.sort(key=lambda x: (x.get('date', ''), x.get('time', '')))

    history_count = DBService.count_documents('appointments', {
        'user_id': g.user_id,
        'status':  'completed',
    })
    cancelled_count = DBService.count_documents('appointments', {
        'user_id': g.user_id,
        'status':  'cancelled',
    })
    total = DBService.count_documents('appointments', {'user_id': g.user_id})

    unread_notifs = DBService.count_documents('notifications', {
        'user_id': g.user_id,
        'read':    False,
    })

    return jsonify({
        'upcoming_appointments': upcoming,
        'stats': {
            'total':              total,
            'completed':          history_count,
            'cancelled':          cancelled_count,
            'unread_notifications': unread_notifs,
        }
    }), 200


@user_bp.route('/appointment-history', methods=['GET'])
@require_auth
def appointment_history():
    limit, skip = paginate_params(request.args)
    apts  = DBService.query_documents('appointments', {
        'user_id': g.user_id,
        'status':  'completed',
    }, limit=limit, skip=skip)
    total = DBService.count_documents('appointments', {'user_id': g.user_id, 'status': 'completed'})
    return jsonify({'history': apts, 'total': total}), 200
