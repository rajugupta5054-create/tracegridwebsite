"""
Thread-safe JSON persistence and inquiry lookup for TraceGrid Solutions.
"""

from datetime import datetime, timezone
from pathlib import Path
import json
import os
import re
import threading

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
CONSULTATIONS_FILE = DATA_DIR / "consultations.json"
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "").strip()
MAX_BODY_BYTES = 32_768
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

_DATA_LOCK = threading.Lock()


def load_records() -> list:
    """Load all inquiry records from disk."""
    if not CONSULTATIONS_FILE.exists():
        return []
    try:
        data = json.loads(CONSULTATIONS_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except (json.JSONDecodeError, OSError):
        return []


def get_all_inquiries() -> list:
    """Thread-safely return all inquiry records (admin endpoint)."""
    with _DATA_LOCK:
        return load_records()


def save_inquiry(payload: dict) -> dict:
    """Thread-safely persist a validated customer consultation or support inquiry."""
    with _DATA_LOCK:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        records = load_records()
        next_id = len(records) + 1
        year = datetime.now(timezone.utc).year
        ref_id = f"TG-{year}-{next_id:04d}"

        entry = {
            "id": next_id,
            "ref_id": ref_id,
            "request_type": str(payload.get("request_type", "Consultation"))[:40].strip(),
            "name": str(payload.get("name", ""))[:120].strip(),
            "email": str(payload.get("email", ""))[:160].strip().lower(),
            "phone": str(payload.get("phone", ""))[:40].strip(),
            "company": str(payload.get("company", ""))[:120].strip(),
            "focus": str(payload.get("focus", "General"))[:100].strip(),
            "details": str(payload.get("details", ""))[:3000].strip(),
            "status": "Received",
            "submitted_at": datetime.now(timezone.utc).isoformat(),
        }
        records.append(entry)
        CONSULTATIONS_FILE.write_text(json.dumps(records, indent=2), encoding="utf-8")
        return entry


def lookup_inquiry(ref_id: str, email: str) -> dict | None:
    """Look up a single customer inquiry by matching both Reference ID and Email."""
    ref_clean = ref_id.strip().upper()
    email_clean = email.strip().lower()
    if not ref_clean or not email_clean:
        return None

    with _DATA_LOCK:
        for item in load_records():
            if item.get("ref_id", "").upper() == ref_clean and item.get("email", "").lower() == email_clean:
                return {
                    "ref_id": item["ref_id"],
                    "request_type": item.get("request_type", "Consultation"),
                    "focus": item.get("focus", "General"),
                    "status": item.get("status", "Received"),
                    "submitted_at": item.get("submitted_at"),
                    "name": item.get("name"),
                }
    return None
