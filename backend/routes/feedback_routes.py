"""
Feedback & Rating Routes
"""

from flask import Blueprint, request, jsonify, g
from middleware.auth_middleware import require_auth
from services.db_service import DBService
from utils.validators import validate_required_fields, paginate_params
from utils.helpers import now_iso
import uuid

feedback_bp = Blueprint('feedback', __name__)


@feedback_bp.route('/', methods=['POST'])
@require_auth
def submit_feedback():
    data = request.get_json(silent=True) or {}
    ok, msg = validate_required_fields(data, ['appointment_id', 'provider_id', 'rating'])
    if not ok:
        return jsonify({'error': msg}), 400

    rating = float(data['rating'])
    if not (1 <= rating <= 5):
        return jsonify({'error': 'Rating must be between 1 and 5'}), 400

    # Verify appointment belongs to user
    apt = DBService.get_document('appointments', data['appointment_id'])
    if not apt or apt.get('user_id') != g.user_id:
        return jsonify({'error': 'Appointment not found or access denied'}), 403
    if apt.get('status') != 'completed':
        return jsonify({'error': 'Can only review completed appointments'}), 400

    # Check if already reviewed
    existing = DBService.find_one('feedback', {'appointment_id': data['appointment_id']})
    if existing:
        return jsonify({'error': 'You have already reviewed this appointment'}), 409

    user = DBService.get_document('users', g.user_id)
    feedback = {
        '_id':            str(uuid.uuid4()),
        'appointment_id': data['appointment_id'],
        'provider_id':    data['provider_id'],
        'user_id':        g.user_id,
        'user_name':      user.get('name', 'Anonymous') if user else 'Anonymous',
        'rating':         rating,
        'comment':        data.get('comment', ''),
        'created_at':     now_iso(),
    }
    saved = DBService.insert_document('feedback', feedback)

    # Update provider rating
    all_feedback = DBService.query_documents('feedback', {'provider_id': data['provider_id']}, fields=['rating'], limit=10000)
    avg = sum(f.get('rating', 0) for f in all_feedback) / len(all_feedback)
    DBService.update_document('providers', data['provider_id'], {
        'rating':       round(avg, 2),
        'total_ratings': len(all_feedback),
    })

    return jsonify({'message': 'Feedback submitted', 'feedback': saved}), 201


@feedback_bp.route('/provider/<provider_id>', methods=['GET'])
def provider_feedback(provider_id):
    limit, skip = paginate_params(request.args)
    feedback    = DBService.query_documents('feedback', {'provider_id': provider_id}, limit=limit, skip=skip)
    total       = DBService.count_documents('feedback', {'provider_id': provider_id})
    avg         = sum(f.get('rating', 0) for f in feedback) / len(feedback) if feedback else 0
    return jsonify({'feedback': feedback, 'total': total, 'average_rating': round(avg, 2)}), 200
