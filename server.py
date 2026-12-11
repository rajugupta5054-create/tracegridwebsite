"""
TraceGrid Solutions — Production-Hardened Web & Customer API Server
Serves the public website while protecting internal files/data, and handles
customer consultation & support inquiries with reference-ID status tracking.

Run locally:   python server.py
Run publicly:  HOST=0.0.0.0 PORT=8080 python server.py
"""

from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse
import json
import mimetypes
import os
import re
import sys
import threading

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
CONSULTATIONS_FILE = DATA_DIR / "consultations.json"
DEFAULT_HOST = os.environ.get("HOST", "0.0.0.0" if os.environ.get("RENDER") else "127.0.0.1")
DEFAULT_PORT = int(os.environ.get("PORT", 8080))
ADMIN_TOKEN = os.environ.get("ADMIN_TOKEN", "").strip()
MAX_BODY_BYTES = 32_768
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

_DATA_LOCK = threading.Lock()
_ALLOWED_PUBLIC_PREFIXES = ("/assets/",)
_ALLOWED_PUBLIC_FILES = {"/", "/index.html", "/styles.css", "/script.js"}


def _load_records() -> list:
    if not CONSULTATIONS_FILE.exists():
        return []
    try:
        data = json.loads(CONSULTATIONS_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except (json.JSONDecodeError, OSError):
        return []


def save_inquiry(payload: dict) -> dict:
    """Thread-safely persist a customer consultation or support inquiry."""
    with _DATA_LOCK:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        records = _load_records()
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
        for item in _load_records():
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


def resolve_public_file(clean_path: str) -> Path | None:
    """Return the safe file Path for allowed public routes/assets, or None."""
    if clean_path in _ALLOWED_PUBLIC_FILES:
        rel = "index.html" if clean_path == "/" else clean_path.lstrip("/")
        target = (BASE_DIR / rel).resolve()
        return target if target.is_file() else None

    if any(clean_path.startswith(prefix) for prefix in _ALLOWED_PUBLIC_PREFIXES):
        rel = clean_path.lstrip("/")
        if ".." in rel or rel.endswith("/") or "/." in clean_path:
            return None
        target = (BASE_DIR / rel).resolve()
        assets_root = (BASE_DIR / "assets").resolve()
        if target.is_file() and str(target).startswith(str(assets_root)):
            return target
    return None


class TraceGridHandler(SimpleHTTPRequestHandler):
    """HTTP handler serving allowed static files and customer API endpoints."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(BASE_DIR), **kwargs)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        super().end_headers()

    def _send_json(self, status_code: int, data: dict | list):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _is_public_asset(self, path: str) -> bool:
        return resolve_public_file(path) is not None

    def do_GET(self):
        parsed = urlparse(self.path)
        clean_path = parsed.path

        if clean_path == "/api/health":
            self._send_json(200, {"status": "ok", "service": "tracegrid-solutions"})
            return

        if clean_path == "/api/inquiry/status":
            qs = parse_qs(parsed.query)
            ref_id = qs.get("ref", [""])[0]
            email = qs.get("email", [""])[0]
            record = lookup_inquiry(ref_id, email)
            if not record:
                self._send_json(404, {"error": "No matching inquiry found for that Reference ID and email."})
                return
            self._send_json(200, record)
            return

        if clean_path == "/api/admin/inquiries":
            auth = self.headers.get("Authorization", "")
            if not ADMIN_TOKEN or auth != f"Bearer {ADMIN_TOKEN}":
                self._send_json(403, {"error": "Unauthorized"})
                return
            with _DATA_LOCK:
                self._send_json(200, {"inquiries": _load_records()})
            return

        if not self._is_public_asset(clean_path):
            self._send_json(404, {"error": "Not found"})
            return

        self.path = "/index.html" if clean_path == "/" else clean_path
        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api/consultation":
            self._send_json(404, {"error": "Endpoint not found"})
            return

        try:
            content_length = int(self.headers.get("Content-Length", 0))
        except ValueError:
            self._send_json(400, {"error": "Invalid Content-Length header"})
            return

        if content_length <= 0 or content_length > MAX_BODY_BYTES:
            self._send_json(413, {"error": "Request payload size out of bounds."})
            return

        try:
            raw_body = self.rfile.read(content_length)
            payload = json.loads(raw_body.decode("utf-8"))
            if not isinstance(payload, dict):
                raise ValueError("Payload must be a JSON object")
        except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
            self._send_json(400, {"error": "Invalid JSON payload."})
            return

        name = str(payload.get("name", "")).strip()
        email = str(payload.get("email", "")).strip()
        if len(name) < 2:
            self._send_json(400, {"error": "Please enter your full name."})
            return
        if not EMAIL_REGEX.match(email):
            self._send_json(400, {"error": "Please enter a valid email address."})
            return

        entry = save_inquiry(payload)
        self._send_json(
            201,
            {
                "message": "Your request has been received.",
                "id": entry["id"],
                "ref_id": entry["ref_id"],
                "status": entry["status"],
            },
        )


class ExclusiveHTTPServer(ThreadingHTTPServer):
    """Prevent duplicate port binding on Windows while allowing fast restarts on Linux/Render."""

    allow_reuse_address = os.name != "nt"


def main():
    host = DEFAULT_HOST
    port = DEFAULT_PORT
    for arg in sys.argv[1:]:
        if arg.isdigit():
            port = int(arg)
        elif arg == "--public":
            host = "0.0.0.0"

    server = ExclusiveHTTPServer((host, port), TraceGridHandler)
    print(f"TraceGrid Solutions server running at http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down TraceGrid Solutions server...")
        server.server_close()


if __name__ == "__main__":
    main()
