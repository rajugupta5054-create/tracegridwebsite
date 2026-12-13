"""
TraceGrid Solutions — Local Development & Standalone HTTP Server
Delegates routing, security, and persistence to the modular `backend` package.

Run locally:   python server.py
Run publicly:  HOST=0.0.0.0 PORT=8080 python server.py
"""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
import json
import os
import sys

from backend.router import (
    SECURITY_HEADERS,
    get_content_type,
    handle_api_get,
    handle_consultation_post,
    resolve_404_page,
    resolve_public_file,
    resolve_redirect,
)
from backend.storage import BASE_DIR, MAX_BODY_BYTES

DEFAULT_HOST = os.environ.get("HOST", "0.0.0.0" if os.environ.get("RENDER") else "127.0.0.1")
DEFAULT_PORT = int(os.environ.get("PORT", 8080))


class TraceGridHandler(BaseHTTPRequestHandler):
    """HTTP handler serving clean multi-page routes, static assets, and APIs."""

    def _send_security_headers(self):
        for name, value in SECURITY_HEADERS:
            self.send_header(name, value)

    def _send_json(self, status_code: int, data: dict):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self._send_security_headers()
        self.end_headers()
        self.wfile.write(body)

    def _serve_file(self, clean_path: str, send_body: bool = True):
        redirect_to = resolve_redirect(clean_path)
        if redirect_to:
            self.send_response(302)
            self.send_header("Location", redirect_to)
            self.send_header("Cache-Control", "no-store")
            self._send_security_headers()
            self.end_headers()
            return

        target = resolve_public_file(clean_path)
        if not target:
            if clean_path.startswith("/api/"):
                self._send_json(404, {"error": "Not found"})
                return
            not_found_page = resolve_404_page()
            if not not_found_page:
                self._send_json(404, {"error": "Not found"})
                return
            data = not_found_page.read_bytes()
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(data)))
            self._send_security_headers()
            self.end_headers()
            if send_body:
                self.wfile.write(data)
            return

        data = target.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", get_content_type(target))
        self.send_header("Content-Length", str(len(data)))
        self._send_security_headers()
        self.end_headers()
        if send_body:
            self.wfile.write(data)

    def do_HEAD(self):
        parsed = urlparse(self.path)
        api_res = handle_api_get(parsed.path, parsed.query, self.headers.get("Authorization", ""))
        if api_res is not None:
            status_code, _ = api_res
            self.send_response(status_code)
            self._send_security_headers()
            self.end_headers()
            return
        self._serve_file(parsed.path, send_body=False)

    def do_GET(self):
        parsed = urlparse(self.path)
        api_res = handle_api_get(parsed.path, parsed.query, self.headers.get("Authorization", ""))
        if api_res is not None:
            status_code, payload = api_res
            self._send_json(status_code, payload)
            return
        self._serve_file(parsed.path, send_body=True)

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

        raw_body = self.rfile.read(content_length)
        status_code, payload = handle_consultation_post(raw_body)
        self._send_json(status_code, payload)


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
    print(f"TraceGrid Solutions server running at http://{host}:{port} (root: {BASE_DIR})")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down TraceGrid Solutions server...")
        server.server_close()


if __name__ == "__main__":
    main()
