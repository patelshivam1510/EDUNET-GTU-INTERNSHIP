"""
AI Routes – Direct access to watsonx AI features
"""

from flask import Blueprint, request, jsonify, g
from middleware.auth_middleware import require_auth, require_admin
from services.watsonx_service import WatsonxService, AI_AGENT_INSTRUCTIONS, load_ai_instructions
from services.db_service import DBService
from utils.validators import validate_required_fields

ai_bp = Blueprint('ai', __name__)


@ai_bp.route('/recommend-slot', methods=['POST'])
@require_auth
def recommend_slot():
    data = request.get_json(silent=True) or {}
    ok, msg = validate_required_fields(data, ['provider_id', 'date'])
    if not ok:
        return jsonify({'error': msg}), 400

    provider = DBService.get_document('providers', data['provider_id'])
    if not provider:
        return jsonify({'error': 'Provider not found'}), 404

    existing = DBService.query_documents('appointments', {
        'provider_id': data['provider_id'],
        'date':        data['date'],
    })

    from routes.appointment_routes import _build_available_slots
    slots = _build_available_slots(provider, data['date'])

    result = WatsonxService.recommend_slot(
        provider_info=provider,
        existing_appointments=existing,
        available_slots=slots,
        user_preferences=data.get('preferences', {}),
        instructions=load_ai_instructions(),
    )
    return jsonify({'recommendation': result, 'available_slots': slots}), 200


@ai_bp.route('/predict-wait-time', methods=['POST'])
@require_auth
def predict_wait():
    data = request.get_json(silent=True) or {}
    ok, msg = validate_required_fields(data, ['provider_id', 'date', 'time'])
    if not ok:
        return jsonify({'error': msg}), 400

    provider = DBService.get_document('providers', data['provider_id'])
    previous_appointments = DBService.query_documents('appointments', {
        'provider_id': data['provider_id'],
        'date':        data['date'],
        'time':        {'$lt': data['time']},
        'status':      {'$in': ['confirmed', 'approved']},
    })
    prediction = WatsonxService.predict_waiting_time(
        provider_id=data['provider_id'],
        appointment_time=data['time'],
        appointment_date=data['date'],
        previous_appointments=previous_appointments,
        avg_duration_minutes=provider.get('avg_duration_minutes', 30) if provider else 30,
    )
    return jsonify({'prediction': prediction}), 200


@ai_bp.route('/check-conflict', methods=['POST'])
@require_auth
def check_conflict():
    data = request.get_json(silent=True) or {}
    ok, msg = validate_required_fields(data, ['provider_id', 'date', 'time'])
    if not ok:
        return jsonify({'error': msg}), 400

    existing = DBService.query_documents('appointments', {
        'provider_id': data['provider_id'],
        'date':        data['date'],
        'status':      {'$in': ['pending', 'confirmed', 'approved']},
    })
    conflict = WatsonxService.detect_conflicts(data, existing)
    return jsonify({'conflict': conflict}), 200


@ai_bp.route('/instructions', methods=['GET'])
@require_auth
def get_instructions():
    return jsonify({'instructions': load_ai_instructions()}), 200


@ai_bp.route('/instructions', methods=['PUT'])
@require_admin
def update_instructions():
    data = request.get_json(silent=True) or {}
    existing = DBService.find_one('settings', {'type': 'ai_instructions'})
    if existing:
        DBService.update_document('settings', existing['_id'], {'instructions': data})
    else:
        DBService.insert_document('settings', {'type': 'ai_instructions', 'instructions': data})
    return jsonify({'message': 'AI instructions updated'}), 200
