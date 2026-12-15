"""
Shared route resolution, admin session/CSRF enforcement, asset allowlisting,
MIME detection, and API handlers used identically by server.py and app.py.
"""

from pathlib import Path
from urllib.parse import parse_qs
import json
import mimetypes
import os

from backend.auth import (
    build_clear_cookie_header,
    build_session_cookie_header,
    check_credentials,
    check_rate_limit,
    clear_login_failures,
    create_session,
    destroy_session,
    generate_login_csrf_token,
    get_auth_config_status,
    get_configured_username,
    get_session,
    is_admin_configured,
    is_valid_password_hash_format,
    record_login_failure,
    verify_login_csrf_token,
    verify_session_csrf,
)
from backend.mailer import get_email_config_status, send_inquiry_emails
from backend.storage import (
    ALLOWED_STATUSES,
    BASE_DIR,
    EMAIL_REGEX,
    MAX_BODY_BYTES,
    add_internal_note,
    get_dashboard_stats,
    get_distinct_services,
    get_inquiry_detail,
    init_db,
    lookup_inquiry,
    query_inquiries,
    save_inquiry,
    update_inquiry_status,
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
ADMIN_LOGIN_PAGE = "pages/admin/login.html"
ADMIN_DASHBOARD_PAGE = "pages/admin/dashboard.html"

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
    """Resolve allowed public HTML pages and static/asset files safely."""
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


def _parse_json_object(raw_body: bytes) -> tuple[dict | None, str | None]:
    try:
        payload = json.loads(raw_body.decode("utf-8"))
        if not isinstance(payload, dict):
            return None, "Payload must be a JSON object."
        return payload, None
    except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
        return None, "Invalid JSON payload."


def _is_authenticated_admin(cookie_header: str, auth_header: str) -> tuple[dict | None, bool]:
    """Check server-side session cookie first, then optional ADMIN_TOKEN bearer header."""
    session = get_session(cookie_header)
    if session:
        return session, True

    env_token = os.environ.get("ADMIN_TOKEN", "").strip()
    if env_token and auth_header == f"Bearer {env_token}":
        return {"username": "token-admin", "csrf_token": "", "via_token": True}, True

    return None, False


def _admin_unauthorized_response() -> tuple[int, dict, list[tuple[str, str]]]:
    return 401, {"error": "Administrator authentication required."}, [("Cache-Control", "no-store, private")]


def _check_csrf_or_token(session: dict, payload: dict, csrf_header: str) -> bool:
    if session.get("via_token"):
        return True
    provided = csrf_header or str(payload.get("csrf_token", "")).strip()
    return verify_session_csrf(session, provided)


def handle_request(
    method: str,
    clean_path: str,
    query_string: str = "",
    raw_body: bytes = b"",
    cookie_header: str = "",
    auth_header: str = "",
    csrf_header: str = "",
    client_ip: str = "127.0.0.1",
    is_secure: bool = False,
) -> tuple[int, list[tuple[str, str]], bytes]:
    """Unified request dispatcher returning (status_code, extra_headers, body_bytes)."""
    norm_path = clean_path.rstrip("/") or "/"
    method = method.upper()

    def json_resp(status: int, payload: dict, extra: list[tuple[str, str]] | None = None):
        body = json.dumps(payload).encode("utf-8")
        headers = [
            ("Content-Type", "application/json; charset=utf-8"),
            ("Content-Length", str(len(body))),
            ("Cache-Control", "no-store"),
            *(extra or []),
        ]
        return status, headers, b"" if method == "HEAD" else body

    def file_resp(status: int, path_obj: Path, extra: list[tuple[str, str]] | None = None):
        data = path_obj.read_bytes()
        headers = [
            ("Content-Type", get_content_type(path_obj)),
            ("Content-Length", str(len(data))),
            *(extra or []),
        ]
        return status, headers, b"" if method == "HEAD" else data

    def redirect_resp(location: str, extra: list[tuple[str, str]] | None = None):
        headers = [
            ("Location", location),
            ("Cache-Control", "no-store, private"),
            *(extra or []),
        ]
        return 302, headers, b""

    # 1. Public JSON GET endpoints
    if method in ("GET", "HEAD"):
        if norm_path == "/api/health":
            init_db()
            return json_resp(200, {"status": "ok", "service": "tracegrid-solutions"})

        if norm_path == "/api/inquiry/status":
            qs = parse_qs(query_string)
            ref_id = qs.get("ref", [""])[0]
            email = qs.get("email", [""])[0]
            record = lookup_inquiry(ref_id, email)
            if not record:
                return json_resp(404, {"error": "No matching inquiry found for that Reference ID and email."})
            return json_resp(200, record)

        # Admin Auth Bootstrap (never returns inquiry data)
        if norm_path == "/api/admin/auth/status":
            session = get_session(cookie_header)
            if session:
                return json_resp(
                    200,
                    {
                        "authenticated": True,
                        "username": session["username"],
                        "csrf_token": session["csrf_token"],
                        "auth_config": get_auth_config_status(include_username=True),
                        "email_config": get_email_config_status(),
                    },
                    [("Cache-Control", "no-store, private")],
                )
            return json_resp(
                200,
                {
                    "authenticated": False,
                    "login_csrf_token": generate_login_csrf_token(),
                    "auth_config": get_auth_config_status(include_username=False),
                },
                [("Cache-Control", "no-store, private")],
            )

        # Protected Admin API GET routes
        if norm_path.startswith("/api/admin"):
            session, ok = _is_authenticated_admin(cookie_header, auth_header)
            if not ok or not session:
                st, pl, ex = _admin_unauthorized_response()
                return json_resp(st, pl, ex)

            if norm_path == "/api/admin/inquiries":
                qs = parse_qs(query_string)
                search = qs.get("search", [""])[0]
                status_filter = qs.get("status", [""])[0]
                service_filter = qs.get("service", [""])[0]
                sort_dir = qs.get("sort", ["newest"])[0]
                return json_resp(
                    200,
                    {
                        "stats": get_dashboard_stats(),
                        "inquiries": query_inquiries(search, status_filter, service_filter, sort_dir),
                        "services": get_distinct_services(),
                        "statuses": list(ALLOWED_STATUSES),
                        "email_config": get_email_config_status(),
                        "auth_config": get_auth_config_status(include_username=True),
                    },
                    [("Cache-Control", "no-store, private")],
                )

            if norm_path.startswith("/api/admin/inquiries/"):
                identifier = norm_path[len("/api/admin/inquiries/"):].strip("/")
                if not identifier or "/" in identifier:
                    return json_resp(404, {"error": "Inquiry not found."})
                detail = get_inquiry_detail(identifier)
                if not detail:
                    return json_resp(404, {"error": "Inquiry not found."})
                return json_resp(200, {"inquiry": detail}, [("Cache-Control", "no-store, private")])

            return json_resp(404, {"error": "Admin endpoint not found."})

        # Protected Admin Page Routes
        if norm_path == "/admin/login":
            if get_session(cookie_header):
                return redirect_resp("/admin")
            login_file = (BASE_DIR / ADMIN_LOGIN_PAGE).resolve()
            if login_file.is_file():
                return file_resp(200, login_file, [("Cache-Control", "no-store, private")])

        if norm_path == "/admin" or norm_path == "/admin/inquiries" or (
            norm_path.startswith("/admin/inquiries/") and "/" not in norm_path[len("/admin/inquiries/"):]
        ):
            session = get_session(cookie_header)
            if not session:
                return redirect_resp("/admin/login")
            dash_file = (BASE_DIR / ADMIN_DASHBOARD_PAGE).resolve()
            if dash_file.is_file():
                return file_resp(200, dash_file, [("Cache-Control", "no-store, private")])

        if norm_path.startswith("/admin/"):
            # No unauthenticated page leakage and no /admin/register endpoint
            if not get_session(cookie_header):
                return redirect_resp("/admin/login")

        # Legacy redirects (/solutions -> /work)
        redirect_to = resolve_redirect(clean_path)
        if redirect_to:
            return redirect_resp(redirect_to)

        # Public HTML pages & static/asset files
        target = resolve_public_file(clean_path)
        if target:
            return file_resp(200, target)

        if norm_path.startswith("/api/"):
            return json_resp(404, {"error": "Not found"})

        not_found_page = resolve_404_page()
        if not_found_page:
            return file_resp(404, not_found_page)
        return json_resp(404, {"error": "Not found"})

    # 2. State-changing POST / PATCH endpoints
    if method in ("POST", "PATCH"):
        # Public inquiry submission
        if norm_path == "/api/consultation" and method == "POST":
            payload, err = _parse_json_object(raw_body)
            if err or payload is None:
                return json_resp(400, {"error": err or "Invalid JSON payload."})

            name = str(payload.get("name", "")).strip()
            email = str(payload.get("email", "")).strip()
            if len(name) < 2:
                return json_resp(400, {"error": "Please enter your full name."})
            if not EMAIL_REGEX.match(email):
                return json_resp(400, {"error": "Please enter a valid email address."})

            entry = save_inquiry(payload)
            email_result = send_inquiry_emails(entry)
            return json_resp(
                201,
                {
                    "message": "Your request has been received.",
                    "id": entry["id"],
                    "ref_id": entry["ref_id"],
                    "status": entry["status"],
                    "email_notification": email_result["reason"],
                },
            )

        # Admin Login
        if norm_path == "/api/admin/login" and method == "POST":
            if not is_admin_configured():
                return json_resp(
                    503,
                    {
                        "error": "Administrator credentials are not configured on the server. Set ADMIN_PASSWORD or ADMIN_PASSWORD_HASH in environment variables."
                    },
                    [("Cache-Control", "no-store, private")],
                )

            env_hash = os.environ.get("ADMIN_PASSWORD_HASH", "").strip()
            if env_hash and not is_valid_password_hash_format(env_hash):
                return json_resp(
                    503,
                    {
                        "error": "ADMIN_PASSWORD_HASH is not a valid pbkdf2_sha256 hash. Remove ADMIN_PASSWORD_HASH and set ADMIN_PASSWORD instead, or generate a valid hash with `python -m backend.auth --hash-password`."
                    },
                    [("Cache-Control", "no-store, private")],
                )

            payload, err = _parse_json_object(raw_body)
            if err or payload is None:
                return json_resp(400, {"error": err or "Invalid login request."})

            csrf_ok = verify_login_csrf_token(str(payload.get("csrf_token", "")))
            if not csrf_ok:
                return json_resp(
                    403,
                    {"error": "Security token invalid or expired. Please refresh and try again."},
                    [("Cache-Control", "no-store, private")],
                )

            username = str(payload.get("username", "")).strip()
            password = str(payload.get("password", ""))
            attempt_key = f"{client_ip}:{username or get_configured_username()}"

            allowed, retry_after = check_rate_limit(attempt_key)
            if not allowed:
                return json_resp(
                    429,
                    {"error": f"Too many failed login attempts. Try again in {retry_after} seconds."},
                    [("Retry-After", str(retry_after)), ("Cache-Control", "no-store, private")],
                )

            if not check_credentials(username, password):
                remaining = record_login_failure(attempt_key)
                if remaining <= 0:
                    return json_resp(
                        429,
                        {"error": "Too many failed login attempts. Account temporarily locked for 15 minutes."},
                        [("Retry-After", "900"), ("Cache-Control", "no-store, private")],
                    )
                return json_resp(
                    401,
                    {"error": f"Invalid username or password. {remaining} attempt(s) remaining."},
                    [("Cache-Control", "no-store, private")],
                )

            clear_login_failures(attempt_key)
            session = create_session(username)
            cookie_val = build_session_cookie_header(session["raw_token"], is_secure=is_secure)
            return json_resp(
                200,
                {
                    "authenticated": True,
                    "username": session["username"],
                    "csrf_token": session["csrf_token"],
                },
                [("Set-Cookie", cookie_val), ("Cache-Control", "no-store, private")],
            )

        # Admin Logout
        if norm_path == "/api/admin/logout" and method == "POST":
            session = get_session(cookie_header)
            payload, _ = _parse_json_object(raw_body) if raw_body else ({}, None)
            if session and not _check_csrf_or_token(session, payload or {}, csrf_header):
                return json_resp(403, {"error": "Invalid CSRF token."})
            destroy_session(cookie_header)
            clear_val = build_clear_cookie_header(is_secure=is_secure)
            return json_resp(
                200,
                {"authenticated": False},
                [("Set-Cookie", clear_val), ("Cache-Control", "no-store, private")],
            )

        # Protected Admin Inquiry Mutations
        if norm_path.startswith("/api/admin/inquiries/"):
            session, ok = _is_authenticated_admin(cookie_header, auth_header)
            if not ok or not session:
                st, pl, ex = _admin_unauthorized_response()
                return json_resp(st, pl, ex)

            payload, err = _parse_json_object(raw_body)
            if err or payload is None:
                return json_resp(400, {"error": err or "Invalid JSON payload."})

            if not _check_csrf_or_token(session, payload, csrf_header):
                return json_resp(403, {"error": "Invalid or missing CSRF token."})

            rest = norm_path[len("/api/admin/inquiries/"):].strip("/")
            parts = rest.split("/")
            if len(parts) != 2:
                return json_resp(404, {"error": "Endpoint not found."})

            ident, action = parts[0], parts[1]

            if action == "status" and method in ("POST", "PATCH"):
                new_status = str(payload.get("status", "")).strip()
                customer_update = payload.get("customer_update")
                try:
                    updated = update_inquiry_status(ident, new_status, customer_update)
                except ValueError as exc:
                    return json_resp(400, {"error": str(exc)})
                if not updated:
                    return json_resp(404, {"error": "Inquiry not found."})
                return json_resp(
                    200,
                    {"inquiry": updated, "stats": get_dashboard_stats()},
                    [("Cache-Control", "no-store, private")],
                )

            if action == "notes" and method == "POST":
                note_text = str(payload.get("note", ""))
                try:
                    updated = add_internal_note(ident, session["username"], note_text)
                except ValueError as exc:
                    return json_resp(400, {"error": str(exc)})
                if not updated:
                    return json_resp(404, {"error": "Inquiry not found."})
                return json_resp(
                    201,
                    {"inquiry": updated},
                    [("Cache-Control", "no-store, private")],
                )

            return json_resp(404, {"error": "Admin action not found."})

        return json_resp(404, {"error": "Endpoint not found"})

    return json_resp(405, {"error": "Method not allowed"})
