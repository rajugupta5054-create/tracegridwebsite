"""
TraceGrid Solutions — WSGI Entrypoint for Gunicorn / Render
Delegates routing, security, and persistence to the modular `backend` package.
"""

from http import HTTPStatus
import json

from backend.router import (
    SECURITY_HEADERS,
    get_content_type,
    handle_api_get,
    handle_consultation_post,
    resolve_404_page,
    resolve_public_file,
    resolve_redirect,
)
from backend.storage import MAX_BODY_BYTES


def _json_response(start_response, status_code: int, payload: dict):
    body = json.dumps(payload).encode("utf-8")
    status_phrase = HTTPStatus(status_code).phrase
    headers = [
        ("Content-Type", "application/json; charset=utf-8"),
        ("Content-Length", str(len(body))),
        ("Cache-Control", "no-store"),
        *SECURITY_HEADERS,
    ]
    start_response(f"{status_code} {status_phrase}", headers)
    return [body]


def app(environ, start_response):
    """PEP 3333 WSGI application callable for Gunicorn (`gunicorn app:app`)."""
    method = environ.get("REQUEST_METHOD", "GET").upper()
    clean_path = environ.get("PATH_INFO", "/") or "/"

    if method in ("GET", "HEAD"):
        api_res = handle_api_get(
            clean_path,
            environ.get("QUERY_STRING", ""),
            environ.get("HTTP_AUTHORIZATION", ""),
        )
        if api_res is not None:
            status_code, payload = api_res
            return _json_response(start_response, status_code, payload)

        redirect_to = resolve_redirect(clean_path)
        if redirect_to:
            headers = [
                ("Location", redirect_to),
                ("Cache-Control", "no-store"),
                *SECURITY_HEADERS,
            ]
            start_response("302 Found", headers)
            return [b""]

        target = resolve_public_file(clean_path)
        if not target:
            if clean_path.startswith("/api/"):
                return _json_response(start_response, 404, {"error": "Not found"})
            not_found_page = resolve_404_page()
            if not not_found_page:
                return _json_response(start_response, 404, {"error": "Not found"})
            body = not_found_page.read_bytes()
            headers = [
                ("Content-Type", "text/html; charset=utf-8"),
                ("Content-Length", str(len(body))),
                *SECURITY_HEADERS,
            ]
            start_response("404 Not Found", headers)
            return [b""] if method == "HEAD" else [body]

        data = target.read_bytes()
        headers = [
            ("Content-Type", get_content_type(target)),
            ("Content-Length", str(len(data))),
            *SECURITY_HEADERS,
        ]
        start_response("200 OK", headers)
        return [b""] if method == "HEAD" else [data]

    if method == "POST":
        if clean_path != "/api/consultation":
            return _json_response(start_response, 404, {"error": "Endpoint not found"})

        try:
            content_length = int(environ.get("CONTENT_LENGTH") or 0)
        except ValueError:
            return _json_response(start_response, 400, {"error": "Invalid Content-Length header"})

        if content_length <= 0 or content_length > MAX_BODY_BYTES:
            return _json_response(start_response, 413, {"error": "Request payload size out of bounds."})

        raw_body = environ["wsgi.input"].read(content_length)
        status_code, payload = handle_consultation_post(raw_body)
        return _json_response(start_response, status_code, payload)

    return _json_response(start_response, 405, {"error": "Method not allowed"})
