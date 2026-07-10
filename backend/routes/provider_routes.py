"""
Provider Routes – Profile, Availability, Schedule, Analytics, Leave
"""

from flask import Blueprint, request, jsonify, g
from datetime import datetime, timezone

from middleware.auth_middleware import require_auth, require_provider
from services.db_service import DBService
from services.watsonx_service import WatsonxService
from utils.validators import validate_required_fields, paginate_params
from utils.helpers import remove_sensitive, now_iso

provider_bp = Blueprint('providers', __name__)


# ─── Public: Search Providers ────────────────────────────────────────────────

@provider_bp.route('/', methods=['GET'])
def list_providers():
    """Public search/filter for providers"""
    category  = request.args.get('category')
    location  = request.args.get('location')
    name      = request.args.get('name')
    available_today = request.args.get('available_today', 'false').lower() == 'true'
    sort_by   = request.args.get('sort_by', 'name')  # name | rating | wait_time
    limit, skip = paginate_params(request.args)

    selector: dict = {'active': True, 'approved': True}
    if category:
        selector['category_id'] = category
    if location:
        selector['location'] = {'$regex': location, '$options': 'i'} if location else None

    providers = DBService.query_documents('providers', selector, limit=limit, skip=skip)

    # Filter by name (client-side substring match after DB fetch)
    if name:
        providers = [p for p in providers if name.lower() in p.get('name', '').lower()]

    # Sort
    if sort_by == 'rating':
        providers.sort(key=lambda x: x.get('rating', 0), reverse=True)

    return jsonify({'providers': providers, 'total': len(providers)}), 200


# ─── Public: Provider Detail ─────────────────────────────────────────────────

@provider_bp.route('/<provider_id>', methods=['GET'])
def get_provider(provider_id):
    provider = DBService.get_document('providers', provider_id)
    if not provider or not provider.get('active'):
        return jsonify({'error': 'Provider not found'}), 404

    # Attach average rating and recent feedback
    feedback = DBService.query_documents('feedback', {
        'provider_id': provider_id
    }, fields=['rating', 'comment', 'user_name', 'created_at'], limit=5)
    provider['recent_reviews'] = feedback
    return jsonify({'provider': provider}), 200


# ─── My Provider Profile ─────────────────────────────────────────────────────

@provider_bp.route('/me/profile', methods=['GET'])
@require_provider
def my_profile():
    provider = DBService.find_one('providers', {'user_id': g.user_id})
    if not provider:
        return jsonify({'error': 'Provider profile not found'}), 404
    return jsonify({'provider': provider}), 200


@provider_bp.route('/me/profile', methods=['PUT'])
@require_provider
def update_profile():
    data = request.get_json(silent=True) or {}
    allowed = [
        'name', 'specialty', 'qualifications', 'bio', 'phone', 'address',
        'location', 'consultation_fee', 'avg_duration_minutes', 'max_daily_appointments',
        'approval_required',
    ]
    updates = {k: v for k, v in data.items() if k in allowed}

    provider = DBService.find_one('providers', {'user_id': g.user_id})
    if not provider:
        return jsonify({'error': 'Provider profile not found'}), 404

    updated = DBService.update_document('providers', provider['_id'], updates)
    return jsonify({'message': 'Profile updated', 'provider': updated}), 200


# ─── Working Hours & Availability ────────────────────────────────────────────

@provider_bp.route('/me/working-hours', methods=['PUT'])
@require_provider
def set_working_hours():
    data = request.get_json(silent=True) or {}
    ok, msg = validate_required_fields(data, ['start', 'end', 'working_days'])
    if not ok:
        return jsonify({'error': msg}), 400

    provider = DBService.find_one('providers', {'user_id': g.user_id})
    if not provider:
        return jsonify({'error': 'Provider not found'}), 404

    DBService.update_document('providers', provider['_id'], {
        'working_hours': {'start': data['start'], 'end': data['end']},
        'working_days':  data['working_days'],
    })
    return jsonify({'message': 'Working hours updated'}), 200


@provider_bp.route('/me/break-time', methods=['PUT'])
@require_provider
def set_break_time():
    data = request.get_json(silent=True) or {}
    ok, msg = validate_required_fields(data, ['start', 'end'])
    if not ok:
        return jsonify({'error': msg}), 400

    provider = DBService.find_one('providers', {'user_id': g.user_id})
    if not provider:
        return jsonify({'error': 'Provider not found'}), 404

    DBService.update_document('providers', provider['_id'], {
        'break_time': {'start': data['start'], 'end': data['end']}
    })
    return jsonify({'message': 'Break time updated'}), 200


# ─── Provider Analytics Dashboard ────────────────────────────────────────────

@provider_bp.route('/me/analytics', methods=['GET'])
@require_provider
def provider_analytics():
    provider = DBService.find_one('providers', {'user_id': g.user_id})
    if not provider:
        return jsonify({'error': 'Provider not found'}), 404

    pid   = provider['_id']
    today = datetime.now(timezone.utc).strftime('%Y-%m-%d')

    all_apts     = DBService.query_documents('appointments', {'provider_id': pid}, limit=10000)
    today_apts   = [a for a in all_apts if a.get('date') == today]
    completed    = [a for a in all_apts if a.get('status') == 'completed']
    cancelled    = [a for a in all_apts if a.get('status') == 'cancelled']
    pending      = [a for a in all_apts if a.get('status') in ('pending', 'confirmed', 'approved')]

    # Most busy hours
    hour_counts: dict = {}
    for a in all_apts:
        h = a.get('time', '00:00')[:2]
        hour_counts[h] = hour_counts.get(h, 0) + 1
    busiest_hour = max(hour_counts, key=hour_counts.get, default='09')

    # Monthly stats (last 6 months)
    from collections import defaultdict
    monthly: dict = defaultdict(int)
    for a in all_apts:
        month = a.get('date', '')[:7]
        monthly[month] += 1

    avg_wait = provider.get('avg_duration_minutes', 30)

    # Average rating
    feedback = DBService.query_documents('feedback', {'provider_id': pid}, fields=['rating'], limit=10000)
    avg_rating = round(sum(f.get('rating', 0) for f in feedback) / len(feedback), 2) if feedback else 0

    analytics_data = {
        'today_appointments':    len(today_apts),
        'completed':             len(completed),
        'cancelled':             len(cancelled),
        'pending':               len(pending),
        'total':                 len(all_apts),
        'average_waiting_minutes': avg_wait,
        'busiest_hour':          f"{busiest_hour}:00",
        'monthly_stats':         dict(monthly),
        'average_rating':        avg_rating,
        'total_reviews':         len(feedback),
        'hour_distribution':     hour_counts,
    }

    # AI insight
    insight = WatsonxService.generate_analytics_insight(analytics_data)
    analytics_data['ai_insight'] = insight

    return jsonify({'analytics': analytics_data}), 200


# ─── Leave Management ────────────────────────────────────────────────────────

@provider_bp.route('/me/leave', methods=['POST'])
@require_provider
def add_leave():
    data = request.get_json(silent=True) or {}
    ok, msg = validate_required_fields(data, ['date', 'reason'])
    if not ok:
        return jsonify({'error': msg}), 400

    provider = DBService.find_one('providers', {'user_id': g.user_id})
    if not provider:
        return jsonify({'error': 'Provider not found'}), 404

    existing_leaves = provider.get('leaves', [])
    existing_leaves.append({'date': data['date'], 'reason': data['reason'], 'type': data.get('type', 'full')})
    DBService.update_document('providers', provider['_id'], {'leaves': existing_leaves})

    # Cancel all appointments on that date
    apts_on_leave = DBService.query_documents('appointments', {
        'provider_id': provider['_id'],
        'date':        data['date'],
        'status':      {'$in': ['pending', 'confirmed', 'approved']},
    })
    for a in apts_on_leave:
        DBService.update_document('appointments', a['_id'], {
            'status': 'cancelled', 'cancellation_reason': f"Provider on leave: {data['reason']}"
        })
        NotificationService_cls = None
        try:
            from services.notification_service import NotificationService
            NotificationService.notify_cancellation(a, f"Provider on leave: {data['reason']}")
        except Exception:
            pass

    return jsonify({'message': f'Leave added for {data["date"]}. {len(apts_on_leave)} appointments cancelled.'}), 200


@provider_bp.route('/me/leave', methods=['GET'])
@require_provider
def get_leaves():
    provider = DBService.find_one('providers', {'user_id': g.user_id})
    if not provider:
        return jsonify({'error': 'Provider not found'}), 404
    return jsonify({'leaves': provider.get('leaves', [])}), 200


# ─── Provider Schedule (calendar view) ───────────────────────────────────────

@provider_bp.route('/me/schedule', methods=['GET'])
@require_provider
def get_schedule():
    from utils.helpers import get_week_dates
    week_start = request.args.get('week_start')
    dates      = get_week_dates(week_start)
    provider   = DBService.find_one('providers', {'user_id': g.user_id})
    if not provider:
        return jsonify({'error': 'Provider not found'}), 404

    schedule = {}
    for date in dates:
        apts = DBService.query_documents('appointments', {
            'provider_id': provider['_id'],
            'date':        date,
        })
        apts.sort(key=lambda x: x.get('time', ''))
        schedule[date] = apts

    return jsonify({'schedule': schedule, 'dates': dates}), 200


# ─── Admin: Get Provider's Appointments ──────────────────────────────────────

@provider_bp.route('/<provider_id>/appointments', methods=['GET'])
@require_auth
def provider_appointments(provider_id):
    # Providers can see their own; admins see any
    provider = DBService.get_document('providers', provider_id)
    if not provider:
        return jsonify({'error': 'Provider not found'}), 404
    if g.role not in ('admin',) and provider.get('user_id') != g.user_id:
        return jsonify({'error': 'Access denied'}), 403

    limit, skip = paginate_params(request.args)
    date_filter = request.args.get('date')
    selector    = {'provider_id': provider_id}
    if date_filter:
        selector['date'] = date_filter

    appointments = DBService.query_documents('appointments', selector, limit=limit, skip=skip)
    return jsonify({'appointments': appointments}), 200
