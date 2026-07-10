"""
Notification Service
Handles in-app notifications and email notifications via Resend API.
"""

import os
import json
import requests
from datetime import datetime, timezone
from typing import Dict, List, Optional

from services.db_service import DBService


class NotificationService:
    """Manages notification creation, delivery and retrieval"""

    RESEND_API_KEY = os.getenv('RESEND_API_KEY', '')
    FROM_EMAIL     = os.getenv('FROM_EMAIL', 'noreply@BookEase.com')

    # ─── Notification Types ──────────────────────────────────────────
    TYPES = {
        'confirmation':  '✅ Appointment Confirmed',
        'reminder':      '🔔 Appointment Reminder',
        'cancellation':  '❌ Appointment Cancelled',
        'reschedule':    '📅 Appointment Rescheduled',
        'approval':      '✅ Appointment Approved',
        'rejection':     '❌ Appointment Rejected',
        'completed':     '✔️ Appointment Completed',
        'system':        'ℹ️ System Notification',
    }

    # ─── Create ──────────────────────────────────────────────────────

    @classmethod
    def create_notification(
        cls,
        user_id: str,
        notification_type: str,
        title: str,
        message: str,
        metadata: Optional[Dict] = None,
        send_email: bool = False,
        email: Optional[str] = None,
    ) -> Dict:
        """Persist a notification and optionally send email"""
        doc = {
            'user_id':           user_id,
            'type':              notification_type,
            'title':             title,
            'message':           message,
            'read':              False,
            'metadata':          metadata or {},
            'created_at':        datetime.now(timezone.utc).isoformat(),
        }
        saved = DBService.insert_document('notifications', doc)

        if send_email and email and cls.RESEND_API_KEY:
            cls._send_email(email, title, message)

        return saved

    # ─── Appointment Notifications ───────────────────────────────────

    @classmethod
    def notify_confirmation(cls, appointment: Dict, user_email: Optional[str] = None):
        cls.create_notification(
            user_id=appointment['user_id'],
            notification_type='confirmation',
            title='Appointment Confirmed',
            message=(
                f"Your appointment with {appointment.get('provider_name', 'the provider')} "
                f"on {appointment.get('date')} at {appointment.get('time')} has been confirmed."
            ),
            metadata={'appointment_id': appointment.get('_id')},
            send_email=bool(user_email),
            email=user_email,
        )

    @classmethod
    def notify_cancellation(cls, appointment: Dict, reason: str = '', user_email: Optional[str] = None):
        reason_text = f" Reason: {reason}" if reason else ""
        cls.create_notification(
            user_id=appointment['user_id'],
            notification_type='cancellation',
            title='Appointment Cancelled',
            message=(
                f"Your appointment on {appointment.get('date')} at {appointment.get('time')} "
                f"has been cancelled.{reason_text}"
            ),
            metadata={'appointment_id': appointment.get('_id'), 'reason': reason},
            send_email=bool(user_email),
            email=user_email,
        )

    @classmethod
    def notify_reschedule(cls, appointment: Dict, old_date: str, old_time: str, user_email: Optional[str] = None):
        cls.create_notification(
            user_id=appointment['user_id'],
            notification_type='reschedule',
            title='Appointment Rescheduled',
            message=(
                f"Your appointment has been rescheduled from {old_date} {old_time} "
                f"to {appointment.get('date')} at {appointment.get('time')}."
            ),
            metadata={'appointment_id': appointment.get('_id')},
            send_email=bool(user_email),
            email=user_email,
        )

    @classmethod
    def notify_provider_appointment(cls, provider_user_id: str, appointment: Dict):
        cls.create_notification(
            user_id=provider_user_id,
            notification_type='confirmation',
            title='New Appointment Booked',
            message=(
                f"A new appointment has been booked for {appointment.get('date')} "
                f"at {appointment.get('time')} by {appointment.get('user_name', 'a patient')}."
            ),
            metadata={'appointment_id': appointment.get('_id')},
        )

    # ─── Retrieval ───────────────────────────────────────────────────

    @classmethod
    def get_user_notifications(cls, user_id: str, unread_only: bool = False, limit: int = 50) -> List[Dict]:
        selector: Dict = {'user_id': user_id}
        if unread_only:
            selector['read'] = False
        return DBService.query_documents(
            'notifications', selector, limit=limit,
            sort=[{'created_at': 'desc'}],
        )

    @classmethod
    def mark_read(cls, notification_id: str, user_id: str) -> bool:
        notif = DBService.get_document('notifications', notification_id)
        if notif and notif.get('user_id') == user_id:
            DBService.update_document('notifications', notification_id, {'read': True})
            return True
        return False

    @classmethod
    def mark_all_read(cls, user_id: str) -> int:
        notifs = cls.get_user_notifications(user_id, unread_only=True)
        count  = 0
        for n in notifs:
            DBService.update_document('notifications', n['_id'], {'read': True})
            count += 1
        return count

    # ─── Email ───────────────────────────────────────────────────────

    @classmethod
    def _send_email(cls, to: str, subject: str, body: str):
        """Send via Resend API"""
        try:
            requests.post(
                'https://api.resend.com/emails',
                headers={
                    'Authorization': f"Bearer {cls.RESEND_API_KEY}",
                    'Content-Type':  'application/json',
                },
                json={
                    'from':    cls.FROM_EMAIL,
                    'to':      [to],
                    'subject': subject,
                    'html':    f"<p>{body}</p>",
                },
                timeout=10,
            )
        except Exception as exc:
            print(f"[NotificationService] Email send error: {exc}")
