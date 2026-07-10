"""
Notification Routes
"""

from flask import Blueprint, request, jsonify, g
from middleware.auth_middleware import require_auth
from services.notification_service import NotificationService
from utils.validators import paginate_params

notification_bp = Blueprint('notifications', __name__)


@notification_bp.route('/', methods=['GET'])
@require_auth
def get_notifications():
    unread_only = request.args.get('unread', 'false').lower() == 'true'
    limit, _    = paginate_params(request.args)
    notifs      = NotificationService.get_user_notifications(g.user_id, unread_only=unread_only, limit=limit)
    unread_count = NotificationService.get_user_notifications(g.user_id, unread_only=True, limit=1000)
    return jsonify({'notifications': notifs, 'unread_count': len(unread_count)}), 200


@notification_bp.route('/<notif_id>/read', methods=['PUT'])
@require_auth
def mark_read(notif_id):
    success = NotificationService.mark_read(notif_id, g.user_id)
    if not success:
        return jsonify({'error': 'Notification not found'}), 404
    return jsonify({'message': 'Marked as read'}), 200


@notification_bp.route('/read-all', methods=['PUT'])
@require_auth
def mark_all_read():
    count = NotificationService.mark_all_read(g.user_id)
    return jsonify({'message': f'{count} notifications marked as read'}), 200
