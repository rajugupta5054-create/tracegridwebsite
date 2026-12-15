"""
Administrator authentication, PBKDF2-SHA256 password hashing, CSRF protection,
session persistence in SQLite, and login rate limiting for TraceGrid Solutions.
"""

from datetime import datetime, timedelta, timezone
from http.cookies import SimpleCookie
import hashlib
import hmac
import os
import secrets
import sys
import time

from backend.storage import _DB_LOCK, _connect, init_db

SESSION_COOKIE_NAME = "tg_admin_session"
SESSION_TTL_HOURS = 12
RATE_LIMIT_MAX_ATTEMPTS = 5
RATE_LIMIT_WINDOW_SECONDS = 15 * 60
PBKDF2_ITERATIONS = 310_000

_EPHEMERAL_SECRET = secrets.token_bytes(32)


def get_session_secret() -> bytes:
    """Return configured SESSION_SECRET bytes or an ephemeral runtime secret."""
    configured = os.environ.get("SESSION_SECRET", "").strip()
    if configured:
        return configured.encode("utf-8")
    return _EPHEMERAL_SECRET


def get_configured_username() -> str:
    return os.environ.get("ADMIN_USERNAME", "admin").strip() or "admin"


def is_admin_configured() -> bool:
    """Return True if ADMIN_PASSWORD_HASH or ADMIN_PASSWORD env var is set."""
    return bool(
        os.environ.get("ADMIN_PASSWORD_HASH", "").strip()
        or os.environ.get("ADMIN_PASSWORD", "").strip()
    )


def is_valid_password_hash_format(stored_hash: str) -> bool:
    """Return True if stored_hash follows pbkdf2_sha256$<iters>$<salt>$<hex>."""
    try:
        scheme, iter_str, salt, expected_hex = stored_hash.split("$", 3)
        if scheme != "pbkdf2_sha256" or int(iter_str) <= 0:
            return False
        if not salt or not expected_hex:
            return False
        bytes.fromhex(expected_hex)
        return True
    except (ValueError, AttributeError):
        return False


def get_auth_config_status(include_username: bool = False) -> dict:
    """Return non-sensitive security config health details for the admin UI."""
    env_hash = os.environ.get("ADMIN_PASSWORD_HASH", "").strip()
    env_pass = os.environ.get("ADMIN_PASSWORD", "").strip()
    mode = "hash" if env_hash else ("env_password" if env_pass else "unconfigured")
    payload = {
        "admin_configured": bool(env_hash or env_pass),
        "password_mode": mode,
        "password_hash_valid": True if mode != "hash" else is_valid_password_hash_format(env_hash),
        "persistent_session_secret": bool(os.environ.get("SESSION_SECRET", "").strip()),
    }
    if include_username:
        payload["username"] = get_configured_username()
    return payload


def hash_password(plain_password: str) -> str:
    """Hash a password using PBKDF2-HMAC-SHA256 with a random 16-byte salt."""
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256",
        plain_password.encode("utf-8"),
        salt.encode("utf-8"),
        PBKDF2_ITERATIONS,
    ).hex()
    return f"pbkdf2_sha256${PBKDF2_ITERATIONS}${salt}${digest}"


def verify_password(plain_password: str, stored_hash: str) -> bool:
    """Verify a plaintext password against a stored PBKDF2-HMAC-SHA256 hash."""
    try:
        scheme, iter_str, salt, expected_hex = stored_hash.split("$", 3)
        if scheme != "pbkdf2_sha256":
            return False
        iterations = int(iter_str)
    except (ValueError, AttributeError):
        return False

    derived = hashlib.pbkdf2_hmac(
        "sha256",
        plain_password.encode("utf-8"),
        salt.encode("utf-8"),
        iterations,
    ).hex()
    return hmac.compare_digest(derived, expected_hex)


def check_credentials(username: str, password: str) -> bool:
    """Validate admin username and password against environment configuration."""
    if not is_admin_configured():
        return False

    expected_user = get_configured_username()
    if not hmac.compare_digest(username.strip(), expected_user):
        return False

    env_hash = os.environ.get("ADMIN_PASSWORD_HASH", "").strip()
    if env_hash:
        return verify_password(password, env_hash)

    env_pass = os.environ.get("ADMIN_PASSWORD", "").strip()
    if not env_pass:
        return False
    # Constant-time comparison against hashed ephemeral copy to avoid plaintext persistence
    temp_hash = hash_password(env_pass)
    return verify_password(password, temp_hash)


def _hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def generate_login_csrf_token() -> str:
    """Generate a stateless signed CSRF token for the unauthenticated login form."""
    ts = str(int(time.time()))
    nonce = secrets.token_hex(12)
    payload = f"{ts}.{nonce}"
    sig = hmac.new(get_session_secret(), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{payload}.{sig}"


def verify_login_csrf_token(token: str) -> bool:
    """Verify stateless signed CSRF token submitted on login (valid 2 hours)."""
    try:
        ts_str, nonce, sig = str(token or "").split(".", 2)
        ts = int(ts_str)
    except ValueError:
        return False
    if abs(time.time() - ts) > 7200:
        return False
    payload = f"{ts_str}.{nonce}"
    expected_sig = hmac.new(get_session_secret(), payload.encode("utf-8"), hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, expected_sig)


def check_rate_limit(attempt_key: str) -> tuple[bool, int]:
    """Return (allowed, retry_after_seconds) for the given client IP/key."""
    init_db()
    now = datetime.now(timezone.utc)
    with _DB_LOCK:
        conn = _connect()
        try:
            row = conn.execute(
                "SELECT failures, window_start, locked_until FROM login_attempts WHERE attempt_key = ?",
                (attempt_key,),
            ).fetchone()
            if not row:
                return True, 0

            locked_until = row["locked_until"]
            if locked_until:
                lock_dt = datetime.fromisoformat(locked_until)
                if lock_dt > now:
                    return False, max(1, int((lock_dt - now).total_seconds()))

            window_start = datetime.fromisoformat(row["window_start"])
            if (now - window_start).total_seconds() > RATE_LIMIT_WINDOW_SECONDS:
                with conn:
                    conn.execute("DELETE FROM login_attempts WHERE attempt_key = ?", (attempt_key,))
                return True, 0

            return row["failures"] < RATE_LIMIT_MAX_ATTEMPTS, 0
        finally:
            conn.close()


def record_login_failure(attempt_key: str) -> int:
    """Increment failure count and enforce lock window if threshold exceeded."""
    init_db()
    now = datetime.now(timezone.utc)
    with _DB_LOCK:
        conn = _connect()
        try:
            row = conn.execute(
                "SELECT failures, window_start FROM login_attempts WHERE attempt_key = ?",
                (attempt_key,),
            ).fetchone()
            with conn:
                if not row or (now - datetime.fromisoformat(row["window_start"])).total_seconds() > RATE_LIMIT_WINDOW_SECONDS:
                    conn.execute(
                        """
                        INSERT INTO login_attempts (attempt_key, failures, window_start, locked_until)
                        VALUES (?, 1, ?, NULL)
                        ON CONFLICT(attempt_key) DO UPDATE SET
                            failures = 1,
                            window_start = excluded.window_start,
                            locked_until = NULL
                        """,
                        (attempt_key, now.isoformat()),
                    )
                    return RATE_LIMIT_MAX_ATTEMPTS - 1

                failures = row["failures"] + 1
                locked_until = (
                    (now + timedelta(seconds=RATE_LIMIT_WINDOW_SECONDS)).isoformat()
                    if failures >= RATE_LIMIT_MAX_ATTEMPTS
                    else None
                )
                conn.execute(
                    "UPDATE login_attempts SET failures = ?, locked_until = ? WHERE attempt_key = ?",
                    (failures, locked_until, attempt_key),
                )
                return max(0, RATE_LIMIT_MAX_ATTEMPTS - failures)
        finally:
            conn.close()


def clear_login_failures(attempt_key: str) -> None:
    init_db()
    with _DB_LOCK:
        conn = _connect()
        try:
            with conn:
                conn.execute("DELETE FROM login_attempts WHERE attempt_key = ?", (attempt_key,))
        finally:
            conn.close()


def create_session(username: str) -> dict:
    """Create a persistent server-side admin session and CSRF token."""
    init_db()
    raw_token = secrets.token_urlsafe(32)
    csrf_token = secrets.token_urlsafe(24)
    now = datetime.now(timezone.utc)
    expires = now + timedelta(hours=SESSION_TTL_HOURS)
    token_hash = _hash_token(raw_token)

    with _DB_LOCK:
        conn = _connect()
        try:
            with conn:
                conn.execute("DELETE FROM admin_sessions WHERE expires_at <= ?", (now.isoformat(),))
                conn.execute(
                    """
                    INSERT INTO admin_sessions (token_hash, username, csrf_token, created_at, expires_at)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (token_hash, username, csrf_token, now.isoformat(), expires.isoformat()),
                )
        finally:
            conn.close()

    return {
        "raw_token": raw_token,
        "username": username,
        "csrf_token": csrf_token,
        "expires_at": expires.isoformat(),
    }


def extract_session_cookie(cookie_header: str) -> str:
    if not cookie_header:
        return ""
    cookie = SimpleCookie()
    try:
        cookie.load(cookie_header)
    except Exception:
        return ""
    morsel = cookie.get(SESSION_COOKIE_NAME)
    return morsel.value if morsel else ""


def get_session(cookie_header: str) -> dict | None:
    """Validate session cookie against SQLite sessions and expiry timestamp."""
    raw_token = extract_session_cookie(cookie_header)
    if not raw_token:
        return None
    init_db()
    token_hash = _hash_token(raw_token)
    now_iso = datetime.now(timezone.utc).isoformat()

    with _DB_LOCK:
        conn = _connect()
        try:
            row = conn.execute(
                """
                SELECT token_hash, username, csrf_token, expires_at
                FROM admin_sessions
                WHERE token_hash = ? AND expires_at > ?
                """,
                (token_hash, now_iso),
            ).fetchone()
            if not row:
                return None
            return {
                "username": row["username"],
                "csrf_token": row["csrf_token"],
                "expires_at": row["expires_at"],
            }
        finally:
            conn.close()


def destroy_session(cookie_header: str) -> None:
    raw_token = extract_session_cookie(cookie_header)
    if not raw_token:
        return
    init_db()
    token_hash = _hash_token(raw_token)
    with _DB_LOCK:
        conn = _connect()
        try:
            with conn:
                conn.execute("DELETE FROM admin_sessions WHERE token_hash = ?", (token_hash,))
        finally:
            conn.close()


def verify_session_csrf(session: dict | None, provided_token: str) -> bool:
    if not session or not provided_token:
        return False
    return hmac.compare_digest(session.get("csrf_token", ""), str(provided_token).strip())


def build_session_cookie_header(raw_token: str, is_secure: bool) -> str:
    max_age = SESSION_TTL_HOURS * 3600
    parts = [
        f"{SESSION_COOKIE_NAME}={raw_token}",
        "Path=/",
        f"Max-Age={max_age}",
        "HttpOnly",
        "SameSite=Lax",
    ]
    if is_secure:
        parts.append("Secure")
    return "; ".join(parts)


def build_clear_cookie_header(is_secure: bool) -> str:
    parts = [
        f"{SESSION_COOKIE_NAME}=",
        "Path=/",
        "Max-Age=0",
        "HttpOnly",
        "SameSite=Lax",
    ]
    if is_secure:
        parts.append("Secure")
    return "; ".join(parts)


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "--hash-password":
        import getpass

        pwd = getpass.getpass("Enter admin password to hash: ")
        print(hash_password(pwd))
