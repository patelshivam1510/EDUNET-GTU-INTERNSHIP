"""
Appointment Routes
Full CRUD + AI recommendations + conflict detection + wait time
"""

from flask import Blueprint, request, jsonify, g
from datetime import datetime, timezone
import uuid

from middleware.auth_middleware import require_auth, require_provider
from services.db_service import DBService
from services.watsonx_service import WatsonxService
from services.notification_service import NotificationService
from utils.validators import validate_required_fields, validate_date_format, validate_time_format, paginate_params
from utils.helpers import remove_sensitive, now_iso

appointment_bp = Blueprint('appointments', __name__)


# ─── Helper: Build available slots ───────────────────────────────────────────

def _build_available_slots(provider: dict, date: str) -> list:
    """Generate slots not already booked for a provider on a given date"""
    from utils.helpers import time_slots_for_day
    wh        = provider.get('working_hours', {'start': '09:00', 'end': '17:00'})
    bt        = provider.get('break_time',    {'start': '13:00', 'end': '14:00'})
    duration  = provider.get('avg_duration_minutes', 30)

    all_slots = time_slots_for_day(
        wh.get('start', '09:00'), wh.get('end', '17:00'),
        duration,
        bt.get('start'), bt.get('end')
    )

    # Fetch existing booked slots for this date
    booked = DBService.query_documents('appointments', {
        'provider_id': provider['_id'],
        'date': date,
        'status': {'$in': ['pending', 'confirmed', 'approved']},
    }, fields=['time'])
    booked_times = {a['time'] for a in booked}

    result = []
    for s in all_slots:
        slot_id = str(uuid.uuid4())[:8]
        result.append({
            'slot_id': f"{date}-{s.replace(':','')}",
            'time':    s,
            'date':    date,
            'available': s not in booked_times,
        })

    return [s for s in result if s['available']]


# ─── Book Appointment ────────────────────────────────────────────────────────

@appointment_bp.route('/', methods=['POST'])
@require_auth
def book_appointment():
    data = request.get_json(silent=True) or {}

    ok, msg = validate_required_fields(data, ['provider_id', 'date', 'time', 'service_type'])
    if not ok:
        return jsonify({'error': msg}), 400

    if not validate_date_format(data['date']):
        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
    if not validate_time_format(data['time']):
        return jsonify({'error': 'Invalid time format. Use HH:MM'}), 400

    # Validate future date
    if data['date'] < datetime.now(timezone.utc).strftime('%Y-%m-%d'):
        return jsonify({'error': 'Cannot book appointments in the past'}), 400

    provider = DBService.get_document('providers', data['provider_id'])
    if not provider or not provider.get('active'):
        return jsonify({'error': 'Provider not found or inactive'}), 404

    # Check working days
    try:
        day_name = datetime.strptime(data['date'], '%Y-%m-%d').strftime('%A')
        if day_name not in provider.get('working_days', []):
            return jsonify({'error': f'Provider is not available on {day_name}'}), 409
    except ValueError:
        pass

    # Get existing appointments for conflict check
    existing = DBService.query_documents('appointments', {
        'provider_id': data['provider_id'],
        'date':        data['date'],
        'status':      {'$in': ['pending', 'confirmed', 'approved']},
    })

    # AI conflict detection
    new_apt_data = {
        'date':             data['date'],
        'time':             data['time'],
        'duration_minutes': provider.get('avg_duration_minutes', 30),
        'provider_id':      data['provider_id'],
    }
    conflict = WatsonxService.detect_conflicts(new_apt_data, existing)
    if conflict.get('has_conflict'):
        return jsonify({
            'error':              'Scheduling conflict detected',
            'conflict_type':      conflict.get('conflict_type'),
            'message':            conflict.get('resolution_message'),
            'alternatives':       conflict.get('suggested_alternatives', []),
        }), 409

    # Check max daily bookings
    if len(existing) >= provider.get('max_daily_appointments', 20):
        return jsonify({'error': 'Provider has reached maximum daily appointments'}), 409

    # Get user info for confirmation
    user = DBService.get_document('users', g.user_id)
    user_name = user.get('name', 'Unknown') if user else 'Unknown'

    # Fetch previous appointments today for this provider to track real delays
    previous_appointments = DBService.query_documents('appointments', {
        'provider_id': data['provider_id'],
        'date':        data['date'],
        'time':        {'$lt': data['time']},
        'status':      {'$in': ['confirmed', 'approved']},
    })

    # Wait time prediction based on real previous bookings
    wait_prediction = WatsonxService.predict_waiting_time(
        provider_id=provider['_id'],
        appointment_time=data['time'],
        appointment_date=data['date'],
        previous_appointments=previous_appointments,
        avg_duration_minutes=provider.get('avg_duration_minutes', 30),
    )

    status = 'pending' if provider.get('approval_required') else 'confirmed'

    appointment = {
        '_id':               str(uuid.uuid4()),
        'user_id':           g.user_id,
        'user_name':         user_name,
        'provider_id':       data['provider_id'],
        'provider_name':     provider.get('name', ''),
        'category_id':       provider.get('category_id', ''),
        'date':              data['date'],
        'time':              data['time'],
        'service_type':      data['service_type'],
        'notes':             data.get('notes', ''),
        'status':            status,
        'duration_minutes':  provider.get('avg_duration_minutes', 30),
        'consultation_fee':  provider.get('consultation_fee', 0),
        'wait_time_estimate': wait_prediction,
        'qr_code':           '',
        'is_recurring':      data.get('is_recurring', False),
        'recurrence_pattern': data.get('recurrence_pattern', ''),
        'priority':          data.get('priority', 'regular'),
        'reminder_sent':     False,
    }

    saved = DBService.insert_document('appointments', appointment)

    # History log
    DBService.insert_document('appointment_history', {
        'appointment_id': saved['_id'],
        'user_id':        g.user_id,
        'action':         'booked',
        'details':        f"Appointment booked for {data['date']} at {data['time']}",
        'performed_by':   g.user_id,
        'timestamp':      now_iso(),
    })

    # Notifications
    user_obj = DBService.get_document('users', g.user_id)
    NotificationService.notify_confirmation(saved, user_obj.get('email') if user_obj else None)
    NotificationService.notify_provider_appointment(provider.get('user_id', provider['_id']), saved)

    # AI summary message
    summary = WatsonxService.generate_appointment_summary(saved)

    return jsonify({
        'message':         'Appointment booked successfully',
        'appointment':     saved,
        'ai_summary':      summary,
        'wait_prediction': wait_prediction,
        'status':          status,
    }), 201


# ─── Get My Appointments ─────────────────────────────────────────────────────

@appointment_bp.route('/my', methods=['GET'])
@require_auth
def my_appointments():
    limit, skip = paginate_params(request.args)
    status = request.args.get('status')
    selector = {'user_id': g.user_id}
    if status:
        selector['status'] = status

    appointments = DBService.query_documents('appointments', selector, limit=limit, skip=skip)
    total        = DBService.count_documents('appointments', {'user_id': g.user_id})

    return jsonify({'appointments': appointments, 'total': total}), 200


# ─── Get Single Appointment ──────────────────────────────────────────────────

@appointment_bp.route('/<apt_id>', methods=['GET'])
@require_auth
def get_appointment(apt_id):
    apt = DBService.get_document('appointments', apt_id)
    if not apt:
        return jsonify({'error': 'Appointment not found'}), 404
    if apt.get('user_id') != g.user_id and g.role not in ('admin', 'provider'):
        return jsonify({'error': 'Access denied'}), 403
    return jsonify({'appointment': apt}), 200


# ─── Cancel Appointment ──────────────────────────────────────────────────────

@appointment_bp.route('/<apt_id>/cancel', methods=['PUT'])
@require_auth
def cancel_appointment(apt_id):
    apt = DBService.get_document('appointments', apt_id)
    if not apt:
        return jsonify({'error': 'Appointment not found'}), 404

    if apt.get('user_id') != g.user_id and g.role not in ('admin', 'provider'):
        return jsonify({'error': 'Access denied'}), 403

    if apt.get('status') in ('cancelled', 'completed'):
        return jsonify({'error': f"Cannot cancel a {apt['status']} appointment"}), 400

    data   = request.get_json(silent=True) or {}
    reason = data.get('reason', '')

    DBService.update_document('appointments', apt_id, {
        'status':            'cancelled',
        'cancellation_reason': reason,
        'cancelled_at':      now_iso(),
        'cancelled_by':      g.user_id,
    })

    DBService.insert_document('appointment_history', {
        'appointment_id': apt_id,
        'user_id':        apt['user_id'],
        'action':         'cancelled',
        'details':        f"Cancelled. Reason: {reason}",
        'performed_by':   g.user_id,
        'timestamp':      now_iso(),
    })

    user_obj = DBService.get_document('users', apt['user_id'])
    NotificationService.notify_cancellation(apt, reason, user_obj.get('email') if user_obj else None)

    return jsonify({'message': 'Appointment cancelled successfully'}), 200


# ─── Reschedule Appointment ──────────────────────────────────────────────────

@appointment_bp.route('/<apt_id>/reschedule', methods=['PUT'])
@require_auth
def reschedule_appointment(apt_id):
    apt = DBService.get_document('appointments', apt_id)
    if not apt:
        return jsonify({'error': 'Appointment not found'}), 404

    if apt.get('user_id') != g.user_id and g.role not in ('admin', 'provider'):
        return jsonify({'error': 'Access denied'}), 403

    data = request.get_json(silent=True) or {}
    ok, msg = validate_required_fields(data, ['new_date', 'new_time'])
    if not ok:
        return jsonify({'error': msg}), 400

    old_date = apt['date']
    old_time = apt['time']

    updated = DBService.update_document('appointments', apt_id, {
        'date':        data['new_date'],
        'time':        data['new_time'],
        'status':      'confirmed',
        'rescheduled': True,
        'old_date':    old_date,
        'old_time':    old_time,
    })

    DBService.insert_document('appointment_history', {
        'appointment_id': apt_id,
        'user_id':        apt['user_id'],
        'action':         'rescheduled',
        'details':        f"From {old_date} {old_time} to {data['new_date']} {data['new_time']}",
        'performed_by':   g.user_id,
        'timestamp':      now_iso(),
    })

    user_obj = DBService.get_document('users', apt['user_id'])
    NotificationService.notify_reschedule(updated, old_date, old_time, user_obj.get('email') if user_obj else None)

    return jsonify({'message': 'Appointment rescheduled', 'appointment': updated}), 200


# ─── AI Slot Recommendation ──────────────────────────────────────────────────

@appointment_bp.route('/recommend', methods=['POST'])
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
        'status':      {'$in': ['pending', 'confirmed', 'approved']},
    })

    available_slots = _build_available_slots(provider, data['date'])

    recommendation = WatsonxService.recommend_slot(
        provider_info=provider,
        existing_appointments=existing,
        available_slots=available_slots,
        user_preferences={
            'preferred_time': data.get('preferred_time', ''),
            'urgency':        data.get('urgency', 'normal'),
            'notes':          data.get('notes', ''),
        },
    )

    return jsonify({
        'recommendation':  recommendation,
        'available_slots': available_slots,
        'total_available': len(available_slots),
    }), 200


# ─── Available Slots for a Date ───────────────────────────────────────────────

@appointment_bp.route('/slots/<provider_id>/<date>', methods=['GET'])
@require_auth
def get_slots(provider_id, date):
    provider = DBService.get_document('providers', provider_id)
    if not provider:
        return jsonify({'error': 'Provider not found'}), 404

    slots = _build_available_slots(provider, date)
    return jsonify({'slots': slots, 'date': date, 'provider_id': provider_id}), 200


# ─── Provider: View Daily Schedule ───────────────────────────────────────────

@appointment_bp.route('/provider/schedule', methods=['GET'])
@require_provider
def provider_schedule():
    date = request.args.get('date', datetime.now(timezone.utc).strftime('%Y-%m-%d'))
    provider = DBService.find_one('providers', {'user_id': g.user_id})
    if not provider:
        return jsonify({'error': 'Provider profile not found'}), 404

    appointments = DBService.query_documents('appointments', {
        'provider_id': provider['_id'],
        'date':        date,
    })
    appointments.sort(key=lambda x: x.get('time', ''))

    return jsonify({'appointments': appointments, 'date': date}), 200


# ─── Provider: Approve/Reject ─────────────────────────────────────────────────

@appointment_bp.route('/<apt_id>/approve', methods=['PUT'])
@require_provider
def approve_appointment(apt_id):
    apt = DBService.get_document('appointments', apt_id)
    if not apt:
        return jsonify({'error': 'Appointment not found'}), 404

    provider = DBService.find_one('providers', {'user_id': g.user_id})
    if not provider or provider['_id'] != apt.get('provider_id'):
        return jsonify({'error': 'Access denied'}), 403

    DBService.update_document('appointments', apt_id, {
        'status':      'approved',
        'approved_at': now_iso(),
    })

    user_obj = DBService.get_document('users', apt['user_id'])
    NotificationService.create_notification(
        user_id=apt['user_id'],
        notification_type='approval',
        title='Appointment Approved',
        message=f"Your appointment on {apt['date']} at {apt['time']} has been approved!",
        metadata={'appointment_id': apt_id},
        send_email=True,
        email=user_obj.get('email') if user_obj else None,
    )
    return jsonify({'message': 'Appointment approved'}), 200


@appointment_bp.route('/<apt_id>/reject', methods=['PUT'])
@require_provider
def reject_appointment(apt_id):
    apt = DBService.get_document('appointments', apt_id)
    if not apt:
        return jsonify({'error': 'Appointment not found'}), 404

    provider = DBService.find_one('providers', {'user_id': g.user_id})
    if not provider or provider['_id'] != apt.get('provider_id'):
        return jsonify({'error': 'Access denied'}), 403

    data   = request.get_json(silent=True) or {}
    reason = data.get('reason', 'Provider unavailable')

    DBService.update_document('appointments', apt_id, {
        'status':     'rejected',
        'reject_reason': reason,
        'rejected_at': now_iso(),
    })

    user_obj = DBService.get_document('users', apt['user_id'])
    NotificationService.create_notification(
        user_id=apt['user_id'],
        notification_type='rejection',
        title='Appointment Rejected',
        message=f"Your appointment on {apt['date']} at {apt['time']} was not approved. Reason: {reason}",
        metadata={'appointment_id': apt_id},
        send_email=True,
        email=user_obj.get('email') if user_obj else None,
    )
    return jsonify({'message': 'Appointment rejected'}), 200


# ─── Provider: Mark Complete ──────────────────────────────────────────────────

@appointment_bp.route('/<apt_id>/complete', methods=['PUT'])
@require_provider
def complete_appointment(apt_id):
    apt = DBService.get_document('appointments', apt_id)
    if not apt:
        return jsonify({'error': 'Appointment not found'}), 404

    data = request.get_json(silent=True) or {}
    DBService.update_document('appointments', apt_id, {
        'status':       'completed',
        'completed_at': now_iso(),
        'doctor_notes': data.get('notes', ''),
    })

    DBService.insert_document('appointment_history', {
        'appointment_id': apt_id,
        'user_id':        apt['user_id'],
        'action':         'completed',
        'details':        'Appointment marked as completed',
        'performed_by':   g.user_id,
        'timestamp':      now_iso(),
    })

    NotificationService.create_notification(
        user_id=apt['user_id'],
        notification_type='completed',
        title='Appointment Completed',
        message=f"Your appointment on {apt['date']} has been marked complete.",
        metadata={'appointment_id': apt_id},
    )
    return jsonify({'message': 'Appointment marked complete'}), 200


# ─── Appointment History ──────────────────────────────────────────────────────

@appointment_bp.route('/history', methods=['GET'])
@require_auth
def appointment_history():
    limit, skip = paginate_params(request.args)
    docs = DBService.query_documents(
        'appointment_history',
        {'user_id': g.user_id},
        limit=limit, skip=skip,
        sort=[{'timestamp': 'desc'}],
    )
    return jsonify({'history': docs}), 200


# ─── Wait Time for an Appointment ────────────────────────────────────────────

@appointment_bp.route('/<apt_id>/wait-time', methods=['GET'])
@require_auth
def get_wait_time(apt_id):
    apt = DBService.get_document('appointments', apt_id)
    if not apt:
        return jsonify({'error': 'Appointment not found'}), 404

    provider = DBService.get_document('providers', apt.get('provider_id', ''))
    
    # Fetch actual previous appointments for real-time delay calculation
    previous_appointments = DBService.query_documents('appointments', {
        'provider_id': apt['provider_id'],
        'date':        apt['date'],
        'time':        {'$lt': apt['time']},
        'status':      {'$in': ['confirmed', 'approved']},
    })

    prediction = WatsonxService.predict_waiting_time(
        provider_id=apt['provider_id'],
        appointment_time=apt['time'],
        appointment_date=apt['date'],
        previous_appointments=previous_appointments,
        avg_duration_minutes=provider.get('avg_duration_minutes', 30) if provider else 30,
    )
    return jsonify({'wait_time': prediction}), 200
