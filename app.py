"""
TraceGrid Solutions — WSGI Entrypoint for Gunicorn / Render
Delegates routing, security, and persistence cleanly to `backend.router`.
"""

from http import HTTPStatus
import json
import os

from backend.router import SECURITY_HEADERS, handle_request
from backend.storage import MAX_BODY_BYTES


def _is_secure_environ(environ) -> bool:
    proto = str(environ.get("HTTP_X_FORWARDED_PROTO", "")).lower()
    if proto == "https":
        return True
    if environ.get("wsgi.url_scheme") == "https":
        return True
    return bool(os.environ.get("RENDER", "").strip())


def _extract_client_ip(environ) -> str:
    xff = str(environ.get("HTTP_X_FORWARDED_FOR", "")).strip()
    if xff:
        return xff.split(",")[0].strip()
    return str(environ.get("REMOTE_ADDR", "127.0.0.1")).strip()


def app(environ, start_response):
    """PEP 3333 WSGI application callable for Gunicorn (`gunicorn app:app`)."""
    method = environ.get("REQUEST_METHOD", "GET").upper()
    clean_path = environ.get("PATH_INFO", "/") or "/"
    query_string = environ.get("QUERY_STRING", "")

    raw_body = b""
    if method in ("POST", "PATCH"):
        try:
            content_length = int(environ.get("CONTENT_LENGTH") or 0)
        except ValueError:
            body = json.dumps({"error": "Invalid Content-Length header"}).encode("utf-8")
            start_response("400 Bad Request", [("Content-Type", "application/json; charset=utf-8"), ("Content-Length", str(len(body))), *SECURITY_HEADERS])
            return [body]

        if content_length < 0 or content_length > MAX_BODY_BYTES:
            body = json.dumps({"error": "Request payload size out of bounds."}).encode("utf-8")
            start_response("413 Payload Too Large", [("Content-Type", "application/json; charset=utf-8"), ("Content-Length", str(len(body))), *SECURITY_HEADERS])
            return [body]

        if content_length > 0:
            raw_body = environ["wsgi.input"].read(content_length)

    status_code, headers, body = handle_request(
        method=method,
        clean_path=clean_path,
        query_string=query_string,
        raw_body=raw_body,
        cookie_header=environ.get("HTTP_COOKIE", ""),
        auth_header=environ.get("HTTP_AUTHORIZATION", ""),
        csrf_header=environ.get("HTTP_X_CSRF_TOKEN", ""),
        client_ip=_extract_client_ip(environ),
        is_secure=_is_secure_environ(environ),
    )

    status_phrase = HTTPStatus(status_code).phrase
    start_response(f"{status_code} {status_phrase}", [*headers, *SECURITY_HEADERS])
    return [body]
