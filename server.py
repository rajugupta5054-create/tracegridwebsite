"""
TraceGrid Solutions — Local Development & Standalone HTTP Server
Delegates routing, security, and persistence cleanly to `backend.router`.

Run locally:   python server.py
Run publicly:  HOST=0.0.0.0 PORT=8080 python server.py
"""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
import json
import os
import sys

from backend.router import SECURITY_HEADERS, handle_request
from backend.storage import BASE_DIR, MAX_BODY_BYTES

DEFAULT_HOST = os.environ.get("HOST", "0.0.0.0" if os.environ.get("RENDER") else "127.0.0.1")
DEFAULT_PORT = int(os.environ.get("PORT", 8080))


class TraceGridHandler(BaseHTTPRequestHandler):
    """HTTP handler serving clean multi-page routes, static assets, admin pages, and APIs."""

    def _is_secure(self) -> bool:
        proto = str(self.headers.get("X-Forwarded-Proto", "")).lower()
        return proto == "https" or bool(os.environ.get("RENDER", "").strip())

    def _client_ip(self) -> str:
        xff = str(self.headers.get("X-Forwarded-For", "")).strip()
        if xff:
            return xff.split(",")[0].strip()
        return self.client_address[0] if self.client_address else "127.0.0.1"

    def _dispatch(self, method: str, raw_body: bytes = b""):
        parsed = urlparse(self.path)
        status_code, headers, body = handle_request(
            method=method,
            clean_path=parsed.path,
            query_string=parsed.query,
            raw_body=raw_body,
            cookie_header=self.headers.get("Cookie", ""),
            auth_header=self.headers.get("Authorization", ""),
            csrf_header=self.headers.get("X-CSRF-Token", ""),
            client_ip=self._client_ip(),
            is_secure=self._is_secure(),
        )
        self.send_response(status_code)
        for name, value in headers:
            self.send_header(name, value)
        for name, value in SECURITY_HEADERS:
            self.send_header(name, value)
        self.end_headers()
        if body and method != "HEAD":
            self.wfile.write(body)

    def do_HEAD(self):
        self._dispatch("HEAD")

    def do_GET(self):
        self._dispatch("GET")

    def _handle_write(self, method: str):
        try:
            content_length = int(self.headers.get("Content-Length", 0))
        except ValueError:
            self.send_response(400)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "Invalid Content-Length header"}).encode("utf-8"))
            return

        if content_length < 0 or content_length > MAX_BODY_BYTES:
            self.send_response(413)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "Request payload size out of bounds."}).encode("utf-8"))
            return

        raw_body = self.rfile.read(content_length) if content_length > 0 else b""
        self._dispatch(method, raw_body)

    def do_POST(self):
        self._handle_write("POST")

    def do_PATCH(self):
        self._handle_write("PATCH")


class ExclusiveHTTPServer(ThreadingHTTPServer):
    """Prevent duplicate port binding on Windows while allowing fast restarts on Linux/Render."""

    allow_reuse_address = os.name != "nt"


def main():
    host = DEFAULT_HOST
    port = DEFAULT_PORT
    for arg in sys.argv[1:]:
        if arg.isdigit():
            port = int(arg)
        elif arg.startswith("--port=") and arg.split("=", 1)[1].isdigit():
            port = int(arg.split("=", 1)[1])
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
