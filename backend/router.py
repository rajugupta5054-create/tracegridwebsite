"""
Shared route resolution, asset allowlisting, MIME detection, and API handlers
used by both server.py (local/HTTPServer) and app.py (Gunicorn/Render).
"""

from pathlib import Path
from urllib.parse import parse_qs
import json
import mimetypes

from backend.storage import (
    ADMIN_TOKEN,
    BASE_DIR,
    EMAIL_REGEX,
    MAX_BODY_BYTES,
    get_all_inquiries,
    lookup_inquiry,
    save_inquiry,
)

PAGE_ROUTES = {
    "/": "pages/home.html",
    "/index.html": "pages/home.html",
    "/pages/home.html": "pages/home.html",
    "/services": "pages/services.html",
    "/services.html": "pages/services.html",
    "/pages/services.html": "pages/services.html",
    "/work": "pages/work.html",
    "/work.html": "pages/work.html",
    "/our-work": "pages/work.html",
    "/pages/work.html": "pages/work.html",
    "/work/traceforge": "pages/projects/traceforge.html",
    "/work/project-sanket": "pages/projects/project-sanket.html",
    "/work/sanket": "pages/projects/project-sanket.html",
    "/work/geotrace": "pages/projects/geotrace.html",
    "/about": "pages/about.html",
    "/about.html": "pages/about.html",
    "/pages/about.html": "pages/about.html",
    "/contact": "pages/contact.html",
    "/contact.html": "pages/contact.html",
    "/pages/contact.html": "pages/contact.html",
    "/favicon.ico": "assets/tracegrid-logo-light.png",
}

REDIRECT_ROUTES = {
    "/solutions": "/work",
    "/solutions.html": "/work",
    "/pages/solutions.html": "/work",
}

NOT_FOUND_PAGE = "pages/404.html"

ALLOWED_ASSET_DIRS = ("assets", "static")

MIME_FALLBACKS = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".ico": "image/x-icon",
}

SECURITY_HEADERS = [
    ("X-Content-Type-Options", "nosniff"),
    ("X-Frame-Options", "SAMEORIGIN"),
    ("Referrer-Policy", "strict-origin-when-cross-origin"),
]


def resolve_redirect(clean_path: str) -> str | None:
    """Return canonical destination path if clean_path is a legacy redirect."""
    normalized = clean_path.rstrip("/") or "/"
    return REDIRECT_ROUTES.get(normalized)


def resolve_404_page() -> Path | None:
    """Resolve the HTML 404 error page if present."""
    target = (BASE_DIR / NOT_FOUND_PAGE).resolve()
    return target if target.is_file() else None


def resolve_public_file(clean_path: str) -> Path | None:
    """Resolve allowed HTML pages and public static/asset files safely."""
    normalized = clean_path.rstrip("/") or "/"
    if normalized in PAGE_ROUTES:
        target = (BASE_DIR / PAGE_ROUTES[normalized]).resolve()
        return target if target.is_file() else None

    rel = clean_path.lstrip("/")
    if not rel or ".." in rel or rel.endswith("/") or "/." in clean_path:
        return None

    top_dir = rel.split("/", 1)[0]
    if top_dir not in ALLOWED_ASSET_DIRS:
        return None

    allowed_root = (BASE_DIR / top_dir).resolve()
    target = (BASE_DIR / rel).resolve()
    if target.is_file() and str(target).startswith(str(allowed_root)):
        return target
    return None


def get_content_type(file_path: Path) -> str:
    """Return MIME type with explicit fallback for common web asset types."""
    ext = file_path.suffix.lower()
    if ext in MIME_FALLBACKS:
        return MIME_FALLBACKS[ext]
    guessed, _ = mimetypes.guess_type(str(file_path))
    return guessed or "application/octet-stream"


def handle_api_get(clean_path: str, query_string: str, auth_header: str) -> tuple[int, dict] | None:
    """Handle JSON GET endpoints. Returns (status, payload) or None if not an API route."""
    if clean_path == "/api/health":
        return 200, {"status": "ok", "service": "tracegrid-solutions"}

    if clean_path == "/api/inquiry/status":
        qs = parse_qs(query_string)
        ref_id = qs.get("ref", [""])[0]
        email = qs.get("email", [""])[0]
        record = lookup_inquiry(ref_id, email)
        if not record:
            return 404, {"error": "No matching inquiry found for that Reference ID and email."}
        return 200, record

    if clean_path == "/api/admin/inquiries":
        if not ADMIN_TOKEN or auth_header != f"Bearer {ADMIN_TOKEN}":
            return 403, {"error": "Unauthorized"}
        return 200, {"inquiries": get_all_inquiries()}

    return None


def handle_consultation_post(raw_body: bytes) -> tuple[int, dict]:
    """Validate and store a POST /api/consultation payload."""
    try:
        payload = json.loads(raw_body.decode("utf-8"))
        if not isinstance(payload, dict):
            raise ValueError("Payload must be a JSON object")
    except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
        return 400, {"error": "Invalid JSON payload."}

    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip()
    if len(name) < 2:
        return 400, {"error": "Please enter your full name."}
    if not EMAIL_REGEX.match(email):
        return 400, {"error": "Please enter a valid email address."}

    entry = save_inquiry(payload)
    return 201, {
        "message": "Your request has been received.",
        "id": entry["id"],
        "ref_id": entry["ref_id"],
        "status": entry["status"],
    }
