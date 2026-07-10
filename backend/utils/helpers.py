"""
General Utility Helpers
"""

import hashlib
import os
import secrets
import string
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional


# ─── Password Hashing ────────────────────────────────────────────────────────

def hash_password(password: str) -> str:
    """Hash a password with a random salt using SHA-256"""
    salt = secrets.token_hex(16)
    hashed = hashlib.sha256(f"{salt}{password}".encode()).hexdigest()
    return f"{salt}:{hashed}"


def verify_password(password: str, stored_hash: str) -> bool:
    """Verify a password against its stored hash"""
    try:
        salt, hashed = stored_hash.split(':', 1)
        return hashlib.sha256(f"{salt}{password}".encode()).hexdigest() == hashed
    except Exception:
        return False


# ─── Date/Time Helpers ───────────────────────────────────────────────────────

def now_utc() -> datetime:
    return datetime.now(timezone.utc)


def now_iso() -> str:
    return now_utc().isoformat()


def format_date(date_str: str, fmt_in: str = "%Y-%m-%d", fmt_out: str = "%B %d, %Y") -> str:
    try:
        return datetime.strptime(date_str, fmt_in).strftime(fmt_out)
    except ValueError:
        return date_str


def time_slots_for_day(
    start_time: str,
    end_time: str,
    duration_minutes: int = 30,
    break_start: Optional[str] = None,
    break_end: Optional[str] = None,
) -> List[str]:
    """Generate list of time slot strings (HH:MM) for a working day"""
    slots = []
    fmt   = "%H:%M"

    try:
        current  = datetime.strptime(start_time, fmt)
        end      = datetime.strptime(end_time, fmt)
        brk_s    = datetime.strptime(break_start, fmt) if break_start else None
        brk_e    = datetime.strptime(break_end, fmt)   if break_end   else None
        delta    = timedelta(minutes=duration_minutes)

        while current + delta <= end:
            # Skip break time
            if brk_s and brk_e:
                if not (current >= brk_e or current + delta <= brk_s):
                    current = brk_e
                    continue
            slots.append(current.strftime(fmt))
            current += delta
    except ValueError:
        pass

    return slots


def get_week_dates(from_date: Optional[str] = None) -> List[str]:
    """Return the 7 dates of the week containing from_date"""
    base = datetime.strptime(from_date, "%Y-%m-%d") if from_date else datetime.now(timezone.utc)
    monday = base - timedelta(days=base.weekday())
    return [(monday + timedelta(days=i)).strftime("%Y-%m-%d") for i in range(7)]


# ─── Pagination Response ─────────────────────────────────────────────────────

def paginate_response(items: List[Any], total: int, limit: int, skip: int) -> Dict:
    page     = (skip // limit) + 1 if limit else 1
    total_pages = -(-total // limit) if limit else 1  # ceiling division
    return {
        "data":        items,
        "pagination": {
            "page":       page,
            "per_page":   limit,
            "total":      total,
            "total_pages": total_pages,
            "has_next":   skip + limit < total,
            "has_prev":   skip > 0,
        },
    }


# ─── Random Token ────────────────────────────────────────────────────────────

def generate_token_string(length: int = 32) -> str:
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))


# ─── Safe Dict ───────────────────────────────────────────────────────────────

def remove_sensitive(doc: Dict, fields: Optional[List[str]] = None) -> Dict:
    """Remove sensitive fields from a dict before returning to client"""
    sensitive = fields or ['password', 'password_hash', '_rev', '__v']
    return {k: v for k, v in doc.items() if k not in sensitive}
