"""
Input Validation Utilities
"""

import re
from typing import Any, Dict, List, Optional, Tuple


def validate_email(email: str) -> bool:
    pattern = r'^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$'
    return bool(re.match(pattern, email.strip()))


def validate_phone(phone: str) -> bool:
    digits = re.sub(r'\D', '', phone)
    return 7 <= len(digits) <= 15


def validate_password(password: str) -> Tuple[bool, str]:
    if len(password) < 8:
        return False, "Password must be at least 8 characters"
    if not re.search(r'[A-Z]', password):
        return False, "Password must contain at least one uppercase letter"
    if not re.search(r'[0-9]', password):
        return False, "Password must contain at least one number"
    return True, ""


def validate_required_fields(data: Dict, fields: List[str]) -> Tuple[bool, str]:
    for field in fields:
        if field not in data or data[field] is None or str(data[field]).strip() == '':
            return False, f"Field '{field}' is required"
    return True, ""


def validate_date_format(date_str: str) -> bool:
    """Validate YYYY-MM-DD"""
    from datetime import datetime
    try:
        datetime.strptime(date_str, "%Y-%m-%d")
        return True
    except ValueError:
        return False


def validate_time_format(time_str: str) -> bool:
    """Validate HH:MM (24h)"""
    from datetime import datetime
    try:
        datetime.strptime(time_str, "%H:%M")
        return True
    except ValueError:
        return False


def sanitize_string(value: Any) -> str:
    if value is None:
        return ""
    return str(value).strip()


def sanitize_int(value: Any, default: int = 0) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def sanitize_float(value: Any, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def paginate_params(args: Dict) -> Tuple[int, int]:
    """Extract page/per_page from query args"""
    page     = max(1, sanitize_int(args.get('page', 1), 1))
    per_page = min(100, max(1, sanitize_int(args.get('per_page', 20), 20)))
    skip     = (page - 1) * per_page
    return per_page, skip
