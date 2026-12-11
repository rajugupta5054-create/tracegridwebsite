"""
TraceGrid Solutions — WSGI Entrypoint for Gunicorn / Render
Supports Render's default `gunicorn app:app` while reusing all logic from server.py.
"""

from http import HTTPStatus
from urllib.parse import parse_qs
import json
import mimetypes

from server import (
    ADMIN_TOKEN,
    EMAIL_REGEX,
    MAX_BODY_BYTES,
    _DATA_LOCK,
    _load_records,
    lookup_inquiry,
    resolve_public_file,
    save_inquiry,
)

_MIME_FALLBACKS = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
}

_SECURITY_HEADERS = [
    ("X-Content-Type-Options", "nosniff"),
    ("X-Frame-Options", "SAMEORIGIN"),
    ("Referrer-Policy", "strict-origin-when-cross-origin"),
]


def _json_response(start_response, status_code: int, payload: dict):
    body = json.dumps(payload).encode("utf-8")
    status_phrase = HTTPStatus(status_code).phrase
    headers = [
        ("Content-Type", "application/json; charset=utf-8"),
        ("Content-Length", str(len(body))),
        ("Cache-Control", "no-store"),
        *_SECURITY_HEADERS,
    ]
    start_response(f"{status_code} {status_phrase}", headers)
    return [body]


def _handle_get(environ, start_response, method: str):
    clean_path = environ.get("PATH_INFO", "/") or "/"

    if clean_path == "/api/health":
        return _json_response(start_response, 200, {"status": "ok", "service": "tracegrid-solutions"})

    if clean_path == "/api/inquiry/status":
        qs = parse_qs(environ.get("QUERY_STRING", ""))
        ref_id = qs.get("ref", [""])[0]
        email = qs.get("email", [""])[0]
        record = lookup_inquiry(ref_id, email)
        if not record:
            return _json_response(start_response, 404, {"error": "No matching inquiry found for that Reference ID and email."})
        return _json_response(start_response, 200, record)

    if clean_path == "/api/admin/inquiries":
        auth = environ.get("HTTP_AUTHORIZATION", "")
        if not ADMIN_TOKEN or auth != f"Bearer {ADMIN_TOKEN}":
            return _json_response(start_response, 403, {"error": "Unauthorized"})
        with _DATA_LOCK:
            return _json_response(start_response, 200, {"inquiries": _load_records()})

    target = resolve_public_file(clean_path)
    if not target:
        return _json_response(start_response, 404, {"error": "Not found"})

    data = target.read_bytes()
    content_type = _MIME_FALLBACKS.get(target.suffix.lower())
    if not content_type:
        guessed, _ = mimetypes.guess_type(str(target))
        content_type = guessed or "application/octet-stream"

    headers = [
        ("Content-Type", content_type),
        ("Content-Length", str(len(data))),
        *_SECURITY_HEADERS,
    ]
    start_response("200 OK", headers)
    return [b""] if method == "HEAD" else [data]


def _handle_post(environ, start_response):
    clean_path = environ.get("PATH_INFO", "/") or "/"
    if clean_path != "/api/consultation":
        return _json_response(start_response, 404, {"error": "Endpoint not found"})

    try:
        content_length = int(environ.get("CONTENT_LENGTH") or 0)
    except ValueError:
        return _json_response(start_response, 400, {"error": "Invalid Content-Length header"})

    if content_length <= 0 or content_length > MAX_BODY_BYTES:
        return _json_response(start_response, 413, {"error": "Request payload size out of bounds."})

    try:
        raw_body = environ["wsgi.input"].read(content_length)
        payload = json.loads(raw_body.decode("utf-8"))
        if not isinstance(payload, dict):
            raise ValueError("Payload must be a JSON object")
    except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
        return _json_response(start_response, 400, {"error": "Invalid JSON payload."})

    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip()
    if len(name) < 2:
        return _json_response(start_response, 400, {"error": "Please enter your full name."})
    if not EMAIL_REGEX.match(email):
        return _json_response(start_response, 400, {"error": "Please enter a valid email address."})

    entry = save_inquiry(payload)
    return _json_response(
        start_response,
        201,
        {
            "message": "Your request has been received.",
            "id": entry["id"],
            "ref_id": entry["ref_id"],
            "status": entry["status"],
        },
    )


def app(environ, start_response):
    """PEP 3333 WSGI application callable for Gunicorn (`gunicorn app:app`)."""
    method = environ.get("REQUEST_METHOD", "GET").upper()
    if method in ("GET", "HEAD"):
        return _handle_get(environ, start_response, method)
    if method == "POST":
        return _handle_post(environ, start_response)
    return _json_response(start_response, 405, {"error": "Method not allowed"})
