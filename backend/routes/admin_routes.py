"""
Admin Routes – User Management, Provider Management, Analytics, Settings
"""

from flask import Blueprint, request, jsonify, g
from datetime import datetime, timezone
from collections import defaultdict

from middleware.auth_middleware import require_admin
from services.db_service import DBService
from services.watsonx_service import WatsonxService
from utils.validators import validate_required_fields, paginate_params
from utils.helpers import remove_sensitive, hash_password, now_iso
import uuid

admin_bp = Blueprint('admin', __name__)


# ─── Dashboard Analytics ─────────────────────────────────────────────────────

@admin_bp.route('/dashboard', methods=['GET'])
@require_admin
def dashboard():
    today = datetime.now(timezone.utc).strftime('%Y-%m-%d')

    total_users     = DBService.count_documents('users',        {'role': 'user'})
    total_providers = DBService.count_documents('providers',    {'active': True})
    total_apts      = DBService.count_documents('appointments', {})
    today_apts      = DBService.count_documents('appointments', {'date': today})
    completed       = DBService.count_documents('appointments', {'status': 'completed'})
    cancelled       = DBService.count_documents('appointments', {'status': 'cancelled'})
    pending         = DBService.count_documents('appointments', {'status': {'$in': ['pending', 'confirmed', 'approved']}})

    # Appointment trends (last 30 days)
    all_recent = DBService.query_documents('appointments', {}, fields=['date', 'status'], limit=10000)
    trends: dict = defaultdict(int)
    for a in all_recent:
        date = a.get('date', '')[:10]
        trends[date] += 1

    # Peak hours
    hour_dist: dict = defaultdict(int)
    for a in all_recent:
        h = a.get('time', '00:00')[:2]
        if h:
            hour_dist[h] += 1

    # Category distribution
    cat_dist: dict = defaultdict(int)
    for a in all_recent:
        cat_dist[a.get('category_id', 'unknown')] += 1

    # New users this month
    this_month = datetime.now(timezone.utc).strftime('%Y-%m')
    new_users_this_month = DBService.count_documents('users', {
        'role':       'user',
        'created_at': {'$gte': f"{this_month}-01"},
    })

    data = {
        'total_users':            total_users,
        'total_providers':        total_providers,
        'total_appointments':     total_apts,
        'today_appointments':     today_apts,
        'completed':              completed,
        'cancelled':              cancelled,
        'pending':                pending,
        'appointment_trends':     dict(trends),
        'peak_hours':             dict(hour_dist),
        'category_distribution':  dict(cat_dist),
        'new_users_this_month':   new_users_this_month,
        'completion_rate':        round(completed / total_apts * 100, 2) if total_apts else 0,
    }

    data['ai_insight'] = WatsonxService.generate_analytics_insight(data)
    return jsonify({'dashboard': data}), 200


# ─── User Management ─────────────────────────────────────────────────────────

@admin_bp.route('/users', methods=['GET'])
@require_admin
def list_users():
    limit, skip = paginate_params(request.args)
    role   = request.args.get('role')
    selector: dict = {}
    if role:
        selector['role'] = role

    users = DBService.query_documents('users', selector, limit=limit, skip=skip)
    total = DBService.count_documents('users', selector)
    return jsonify({
        'users': [remove_sensitive(u) for u in users],
        'total': total,
    }), 200


@admin_bp.route('/users/<user_id>', methods=['GET'])
@require_admin
def get_user(user_id):
    user = DBService.get_document('users', user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    return jsonify({'user': remove_sensitive(user)}), 200


@admin_bp.route('/users/<user_id>/status', methods=['PUT'])
@require_admin
def toggle_user_status(user_id):
    user = DBService.get_document('users', user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    new_status = not user.get('active', True)
    DBService.update_document('users', user_id, {'active': new_status})
    action = 'activated' if new_status else 'deactivated'
    return jsonify({'message': f'User {action}', 'active': new_status}), 200


@admin_bp.route('/users/<user_id>', methods=['DELETE'])
@require_admin
def delete_user(user_id):
    if DBService.delete_document('users', user_id):
        return jsonify({'message': 'User deleted'}), 200
    return jsonify({'error': 'User not found'}), 404


# ─── Provider Management ─────────────────────────────────────────────────────

@admin_bp.route('/providers', methods=['GET'])
@require_admin
def list_providers():
    limit, skip   = paginate_params(request.args)
    approved_only = request.args.get('approved', 'all')
    selector: dict = {}
    if approved_only == 'true':
        selector['approved'] = True
    elif approved_only == 'false':
        selector['approved'] = False

    providers = DBService.query_documents('providers', selector, limit=limit, skip=skip)
    total     = DBService.count_documents('providers', selector)
    return jsonify({'providers': providers, 'total': total}), 200


@admin_bp.route('/providers/<provider_id>/approve', methods=['PUT'])
@require_admin
def approve_provider(provider_id):
    provider = DBService.get_document('providers', provider_id)
    if not provider:
        return jsonify({'error': 'Provider not found'}), 404

    DBService.update_document('providers', provider_id, {'approved': True})
    DBService.update_document('users', provider.get('user_id', provider_id), {'approved': True})

    from services.notification_service import NotificationService
    NotificationService.create_notification(
        user_id=provider.get('user_id', provider_id),
        notification_type='approval',
        title='Provider Account Approved',
        message='Your provider account has been approved. You can now receive appointments.',
    )
    return jsonify({'message': 'Provider approved'}), 200


@admin_bp.route('/providers/<provider_id>/reject', methods=['PUT'])
@require_admin
def reject_provider(provider_id):
    provider = DBService.get_document('providers', provider_id)
    if not provider:
        return jsonify({'error': 'Provider not found'}), 404

    data = request.get_json(silent=True) or {}
    DBService.update_document('providers', provider_id, {'approved': False, 'active': False, 'reject_reason': data.get('reason', '')})
    DBService.update_document('users', provider.get('user_id', provider_id), {'active': False})
    return jsonify({'message': 'Provider rejected'}), 200


@admin_bp.route('/providers/<provider_id>', methods=['DELETE'])
@require_admin
def delete_provider(provider_id):
    DBService.delete_document('providers', provider_id)
    return jsonify({'message': 'Provider deleted'}), 200


# ─── Category Management ─────────────────────────────────────────────────────

@admin_bp.route('/categories', methods=['GET'])
@require_admin
def list_categories():
    cats = DBService.query_documents('categories', {})
    return jsonify({'categories': cats}), 200


@admin_bp.route('/categories', methods=['POST'])
@require_admin
def create_category():
    data = request.get_json(silent=True) or {}
    ok, msg = validate_required_fields(data, ['name'])
    if not ok:
        return jsonify({'error': msg}), 400

    cat = {
        '_id':         str(uuid.uuid4()),
        'name':        data['name'].strip(),
        'description': data.get('description', ''),
        'icon':        data.get('icon', '🏢'),
        'color':       data.get('color', '#3b82f6'),
        'active':      True,
    }
    saved = DBService.insert_document('categories', cat)
    return jsonify({'message': 'Category created', 'category': saved}), 201


@admin_bp.route('/categories/<cat_id>', methods=['PUT'])
@require_admin
def update_category(cat_id):
    data    = request.get_json(silent=True) or {}
    updated = DBService.update_document('categories', cat_id, data)
    if not updated:
        return jsonify({'error': 'Category not found'}), 404
    return jsonify({'message': 'Category updated', 'category': updated}), 200


@admin_bp.route('/categories/<cat_id>', methods=['DELETE'])
@require_admin
def delete_category(cat_id):
    if DBService.delete_document('categories', cat_id):
        return jsonify({'message': 'Category deleted'}), 200
    return jsonify({'error': 'Category not found'}), 404


# ─── All Appointments ─────────────────────────────────────────────────────────

@admin_bp.route('/appointments', methods=['GET'])
@require_admin
def all_appointments():
    limit, skip = paginate_params(request.args)
    status   = request.args.get('status')
    date     = request.args.get('date')
    selector: dict = {}
    if status:
        selector['status'] = status
    if date:
        selector['date'] = date

    apts  = DBService.query_documents('appointments', selector, limit=limit, skip=skip)
    total = DBService.count_documents('appointments', selector)
    return jsonify({'appointments': apts, 'total': total}), 200


# ─── System Settings ─────────────────────────────────────────────────────────

@admin_bp.route('/settings', methods=['GET'])
@require_admin
def get_settings():
    settings = DBService.find_one('settings', {'type': 'system'})
    if not settings:
        from services.watsonx_service import AI_AGENT_INSTRUCTIONS
        settings = {
            'type':           'system',
            'ai_instructions': AI_AGENT_INSTRUCTIONS,
            'site_name':      'BookEase',
            'support_email':  'support@BookEase.com',
            'max_advance_booking_days': 60,
        }
    return jsonify({'settings': settings}), 200


@admin_bp.route('/settings', methods=['PUT'])
@require_admin
def update_settings():
    data     = request.get_json(silent=True) or {}
    existing = DBService.find_one('settings', {'type': 'system'})

    if existing:
        updated = DBService.update_document('settings', existing['_id'], data)
    else:
        data['type'] = 'system'
        updated = DBService.insert_document('settings', data)

    return jsonify({'message': 'Settings updated', 'settings': updated}), 200


@admin_bp.route('/settings/ai-instructions', methods=['PUT'])
@require_admin
def update_ai_instructions():
    data        = request.get_json(silent=True) or {}
    instructions = data.get('instructions', {})

    existing = DBService.find_one('settings', {'type': 'ai_instructions'})
    if existing:
        DBService.update_document('settings', existing['_id'], {'instructions': instructions})
    else:
        DBService.insert_document('settings', {
            'type': 'ai_instructions', 'instructions': instructions
        })

    return jsonify({'message': 'AI instructions updated'}), 200


# ─── Seed Default Categories ──────────────────────────────────────────────────

@admin_bp.route('/seed', methods=['POST'])
@require_admin
def seed_data():
    """Seed default categories and admin user"""
    default_categories = [
        {'name': 'Hospital',         'icon': '🏥', 'color': '#ef4444'},
        {'name': 'Clinic',           'icon': '⚕️',  'color': '#3b82f6'},
        {'name': 'Salon',            'icon': '💇',  'color': '#ec4899'},
        {'name': 'Government Office','icon': '🏛️',  'color': '#6b7280'},
        {'name': 'College',          'icon': '🎓',  'color': '#8b5cf6'},
        {'name': 'University',       'icon': '🏫',  'color': '#7c3aed'},
        {'name': 'Bank',             'icon': '🏦',  'color': '#10b981'},
        {'name': 'Passport Office',  'icon': '🛂',  'color': '#f59e0b'},
        {'name': 'Municipal Office', 'icon': '🏢',  'color': '#64748b'},
    ]
    created = 0
    for cat in default_categories:
        existing = DBService.find_one('categories', {'name': cat['name']})
        if not existing:
            cat['_id']         = str(uuid.uuid4())
            cat['active']      = True
            cat['description'] = f"Book appointments for {cat['name']}"
            DBService.insert_document('categories', cat)
            created += 1

    return jsonify({'message': f'Seeded {created} categories'}), 200
