"""
SQLite-backed inquiry management storage with safe automatic migration from legacy JSON records.
Preserves all existing inquiries and enforces strict separation between customer views and internal notes.
"""

from datetime import datetime, timezone
from pathlib import Path
import json
import os
import re
import secrets
import sqlite3
import threading

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
CONSULTATIONS_FILE = DATA_DIR / "consultations.json"
MAX_BODY_BYTES = 32_768
EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

ALLOWED_STATUSES = (
    "New",
    "Pending",
    "Contacted",
    "In Progress",
    "Completed",
    "Closed",
)

_DB_LOCK = threading.Lock()


def get_db_path() -> Path:
    """Resolve the SQLite database file path cleanly, allowing DATABASE_PATH override."""
    override = os.environ.get("DATABASE_PATH", "").strip()
    if override:
        return Path(override)
    return DATA_DIR / "tracegrid.db"


def _connect() -> sqlite3.Connection:
    db_path = get_db_path()
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path), timeout=15, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    conn.execute("PRAGMA journal_mode = WAL;")
    return conn


def init_db() -> None:
    """Create schema tables, run idempotent migrations, and import legacy JSON inquiries."""
    with _DB_LOCK:
        conn = _connect()
        try:
            with conn:
                conn.execute(
                    """
                    CREATE TABLE IF NOT EXISTS schema_migrations (
                        version INTEGER PRIMARY KEY,
                        applied_at TEXT NOT NULL
                    );
                    """
                )
                conn.execute(
                    """
                    CREATE TABLE IF NOT EXISTS inquiries (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        ref_id TEXT UNIQUE NOT NULL,
                        request_type TEXT NOT NULL DEFAULT 'Project Inquiry',
                        name TEXT NOT NULL,
                        email TEXT NOT NULL,
                        phone TEXT NOT NULL DEFAULT '',
                        company TEXT NOT NULL DEFAULT '',
                        focus TEXT NOT NULL DEFAULT 'Custom Software Development',
                        details TEXT NOT NULL DEFAULT '',
                        submitted_at TEXT NOT NULL,
                        status TEXT NOT NULL DEFAULT 'New',
                        updated_at TEXT NOT NULL,
                        customer_update TEXT NOT NULL DEFAULT ''
                    );
                    """
                )
                conn.execute(
                    """
                    CREATE TABLE IF NOT EXISTS inquiry_notes (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        inquiry_id INTEGER NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
                        author TEXT NOT NULL DEFAULT 'Admin',
                        note TEXT NOT NULL,
                        created_at TEXT NOT NULL
                    );
                    """
                )
                conn.execute(
                    """
                    CREATE TABLE IF NOT EXISTS admin_sessions (
                        token_hash TEXT PRIMARY KEY,
                        username TEXT NOT NULL,
                        csrf_token TEXT NOT NULL,
                        created_at TEXT NOT NULL,
                        expires_at TEXT NOT NULL
                    );
                    """
                )
                conn.execute(
                    """
                    CREATE TABLE IF NOT EXISTS login_attempts (
                        attempt_key TEXT PRIMARY KEY,
                        failures INTEGER NOT NULL DEFAULT 0,
                        window_start TEXT NOT NULL,
                        locked_until TEXT
                    );
                    """
                )
                conn.execute(
                    "CREATE INDEX IF NOT EXISTS idx_inquiries_ref_email ON inquiries(ref_id, email);"
                )
                conn.execute(
                    "CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);"
                )
                conn.execute(
                    "CREATE INDEX IF NOT EXISTS idx_inquiries_submitted ON inquiries(submitted_at DESC);"
                )

                applied = {
                    row["version"]
                    for row in conn.execute("SELECT version FROM schema_migrations").fetchall()
                }
                if 1 not in applied:
                    _migrate_legacy_json(conn)
                    conn.execute(
                        "INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)",
                        (1, datetime.now(timezone.utc).isoformat()),
                    )
        finally:
            conn.close()


def _normalize_legacy_status(raw_status: str | None) -> str:
    status = str(raw_status or "").strip()
    if status in ALLOWED_STATUSES:
        return status
    if status.lower() in ("received", "open", "submitted", ""):
        return "New"
    return "New"


def _migrate_legacy_json(conn: sqlite3.Connection) -> None:
    """Import existing JSON inquiries cleanly without deleting data/consultations.json."""
    if not CONSULTATIONS_FILE.exists():
        return
    try:
        raw = json.loads(CONSULTATIONS_FILE.read_text(encoding="utf-8"))
        if not isinstance(raw, list):
            return
    except (json.JSONDecodeError, OSError):
        return

    now_iso = datetime.now(timezone.utc).isoformat()
    for idx, item in enumerate(raw, start=1):
        if not isinstance(item, dict):
            continue
        email = str(item.get("email", "")).strip().lower()
        name = str(item.get("name", "")).strip()
        if not name or not email:
            continue

        submitted_at = str(item.get("submitted_at") or now_iso)
        try:
            year = int(submitted_at[:4]) if len(submitted_at) >= 4 else datetime.now(timezone.utc).year
        except ValueError:
            year = datetime.now(timezone.utc).year

        raw_ref = str(item.get("ref_id") or "").strip().upper()
        legacy_id = item.get("id")
        seq = int(legacy_id) if isinstance(legacy_id, int) and legacy_id > 0 else idx
        ref_id = raw_ref or f"TG-{year}-{seq:04d}"

        existing = conn.execute(
            "SELECT id FROM inquiries WHERE ref_id = ?",
            (ref_id,),
        ).fetchone()
        if existing:
            continue

        status = _normalize_legacy_status(item.get("status"))
        if isinstance(legacy_id, int) and legacy_id > 0:
            id_taken = conn.execute("SELECT id FROM inquiries WHERE id = ?", (legacy_id,)).fetchone()
            if not id_taken:
                conn.execute(
                    """
                    INSERT INTO inquiries (
                        id, ref_id, request_type, name, email, phone, company,
                        focus, details, submitted_at, status, updated_at, customer_update
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '')
                    """,
                    (
                        legacy_id,
                        ref_id,
                        str(item.get("request_type", "Project Inquiry"))[:40].strip(),
                        name[:120],
                        email[:160],
                        str(item.get("phone", ""))[:40].strip(),
                        str(item.get("company", ""))[:120].strip(),
                        str(item.get("focus", "General"))[:100].strip(),
                        str(item.get("details", ""))[:3000].strip(),
                        submitted_at,
                        status,
                        submitted_at,
                    ),
                )
                continue

        conn.execute(
            """
            INSERT INTO inquiries (
                ref_id, request_type, name, email, phone, company,
                focus, details, submitted_at, status, updated_at, customer_update
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '')
            """,
            (
                ref_id,
                str(item.get("request_type", "Project Inquiry"))[:40].strip(),
                name[:120],
                email[:160],
                str(item.get("phone", ""))[:40].strip(),
                str(item.get("company", ""))[:120].strip(),
                str(item.get("focus", "General"))[:100].strip(),
                str(item.get("details", ""))[:3000].strip(),
                submitted_at,
                status,
                submitted_at,
            ),
        )


def _generate_unique_ref_id(conn: sqlite3.Connection) -> str:
    """Generate a unique, non-enumerable Reference ID (e.g., TG-2026-0003-8F2A)."""
    year = datetime.now(timezone.utc).year
    row = conn.execute("SELECT COALESCE(MAX(id), 0) AS max_id FROM inquiries").fetchone()
    next_seq = (row["max_id"] if row else 0) + 1
    for _ in range(16):
        suffix = secrets.token_hex(2).upper()
        candidate = f"TG-{year}-{next_seq:04d}-{suffix}"
        taken = conn.execute("SELECT 1 FROM inquiries WHERE ref_id = ?", (candidate,)).fetchone()
        if not taken:
            return candidate
    return f"TG-{year}-{secrets.token_hex(4).upper()}"


def _row_to_dict(row: sqlite3.Row) -> dict:
    return dict(row)


def save_inquiry(payload: dict) -> dict:
    """Persist a validated customer inquiry cleanly in SQLite with a unique Reference ID."""
    init_db()
    now_iso = datetime.now(timezone.utc).isoformat()
    request_type = str(payload.get("request_type", "Project Inquiry"))[:60].strip() or "Project Inquiry"
    name = str(payload.get("name", ""))[:120].strip()
    email = str(payload.get("email", ""))[:160].strip().lower()
    phone = str(payload.get("phone", ""))[:40].strip()
    company = str(payload.get("company", ""))[:120].strip()
    focus = str(payload.get("focus", "General"))[:100].strip() or "General"
    details = str(payload.get("details", ""))[:3000].strip()

    with _DB_LOCK:
        conn = _connect()
        try:
            with conn:
                ref_id = _generate_unique_ref_id(conn)
                cursor = conn.execute(
                    """
                    INSERT INTO inquiries (
                        ref_id, request_type, name, email, phone, company,
                        focus, details, submitted_at, status, updated_at, customer_update
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, '')
                    """,
                    (ref_id, request_type, name, email, phone, company, focus, details, now_iso, now_iso),
                )
                row = conn.execute(
                    "SELECT * FROM inquiries WHERE id = ?",
                    (cursor.lastrowid,),
                ).fetchone()
                return _row_to_dict(row)
        finally:
            conn.close()


def lookup_inquiry(ref_id: str, email: str) -> dict | None:
    """Look up a single customer inquiry by matching BOTH Reference ID and Email.
    Strictly returns customer-safe fields and never internal admin notes.
    """
    init_db()
    ref_clean = ref_id.strip().upper()
    email_clean = email.strip().lower()
    if not ref_clean or not email_clean:
        return None

    with _DB_LOCK:
        conn = _connect()
        try:
            row = conn.execute(
                """
                SELECT ref_id, request_type, focus, status, submitted_at, updated_at, name, customer_update
                FROM inquiries
                WHERE UPPER(ref_id) = ? AND LOWER(email) = ?
                """,
                (ref_clean, email_clean),
            ).fetchone()
            if not row:
                return None
            return {
                "ref_id": row["ref_id"],
                "request_type": row["request_type"],
                "focus": row["focus"],
                "status": row["status"],
                "submitted_at": row["submitted_at"],
                "updated_at": row["updated_at"],
                "name": row["name"],
                "customer_update": row["customer_update"] or "",
            }
        finally:
            conn.close()


def get_dashboard_stats() -> dict:
    """Compute live aggregate counts directly from stored inquiries."""
    init_db()
    with _DB_LOCK:
        conn = _connect()
        try:
            rows = conn.execute(
                "SELECT status, COUNT(*) AS cnt FROM inquiries GROUP BY status"
            ).fetchall()
            counts = {r["status"]: r["cnt"] for r in rows}
            total = sum(counts.values())
            return {
                "total": total,
                "new": counts.get("New", 0),
                "pending": counts.get("Pending", 0),
                "contacted": counts.get("Contacted", 0),
                "in_progress": counts.get("In Progress", 0),
                "completed": counts.get("Completed", 0),
                "closed": counts.get("Closed", 0),
            }
        finally:
            conn.close()


def query_inquiries(search: str = "", status: str = "", service: str = "", sort: str = "newest") -> list[dict]:
    """Filter, search, and sort stored inquiries for admin management."""
    init_db()
    clauses = []
    params: list = []

    if search.strip():
        like = f"%{search.strip()}%"
        clauses.append(
            "(ref_id LIKE ? OR name LIKE ? OR email LIKE ? OR company LIKE ? OR focus LIKE ? OR details LIKE ?)"
        )
        params.extend([like, like, like, like, like, like])

    if status.strip() and status.strip() != "ALL":
        clauses.append("status = ?")
        params.append(status.strip())

    if service.strip() and service.strip() != "ALL":
        clauses.append("focus = ?")
        params.append(service.strip())

    where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    order_sql = "ORDER BY submitted_at ASC, id ASC" if sort == "oldest" else "ORDER BY submitted_at DESC, id DESC"

    with _DB_LOCK:
        conn = _connect()
        try:
            rows = conn.execute(
                f"""
                SELECT i.*, COALESCE(n.note_count, 0) AS note_count
                FROM inquiries i
                LEFT JOIN (
                    SELECT inquiry_id, COUNT(*) AS note_count
                    FROM inquiry_notes
                    GROUP BY inquiry_id
                ) n ON n.inquiry_id = i.id
                {where_sql}
                {order_sql}
                """,
                params,
            ).fetchall()
            return [_row_to_dict(r) for r in rows]
        finally:
            conn.close()


def get_inquiry_detail(identifier: str | int) -> dict | None:
    """Return full inquiry details plus internal admin notes by numeric ID or Reference ID."""
    init_db()
    ident = str(identifier).strip()
    if not ident:
        return None

    with _DB_LOCK:
        conn = _connect()
        try:
            if ident.isdigit():
                row = conn.execute("SELECT * FROM inquiries WHERE id = ?", (int(ident),)).fetchone()
            else:
                row = conn.execute(
                    "SELECT * FROM inquiries WHERE UPPER(ref_id) = ?",
                    (ident.upper(),),
                ).fetchone()
            if not row:
                return None

            notes = conn.execute(
                """
                SELECT id, inquiry_id, author, note, created_at
                FROM inquiry_notes
                WHERE inquiry_id = ?
                ORDER BY created_at DESC, id DESC
                """,
                (row["id"],),
            ).fetchall()
            result = _row_to_dict(row)
            result["internal_notes"] = [_row_to_dict(n) for n in notes]
            return result
        finally:
            conn.close()


def update_inquiry_status(identifier: str | int, new_status: str, customer_update: str | None = None) -> dict | None:
    """Validate and update an inquiry's status and optional customer-facing status note."""
    init_db()
    clean_status = str(new_status or "").strip()
    if clean_status not in ALLOWED_STATUSES:
        raise ValueError(f"Unsupported status: {clean_status}")

    ident = str(identifier).strip()
    now_iso = datetime.now(timezone.utc).isoformat()

    with _DB_LOCK:
        conn = _connect()
        try:
            if ident.isdigit():
                row = conn.execute("SELECT id FROM inquiries WHERE id = ?", (int(ident),)).fetchone()
            else:
                row = conn.execute(
                    "SELECT id FROM inquiries WHERE UPPER(ref_id) = ?",
                    (ident.upper(),),
                ).fetchone()
            if not row:
                return None

            inquiry_id = row["id"]
            with conn:
                if customer_update is not None:
                    conn.execute(
                        "UPDATE inquiries SET status = ?, customer_update = ?, updated_at = ? WHERE id = ?",
                        (clean_status, str(customer_update)[:500].strip(), now_iso, inquiry_id),
                    )
                else:
                    conn.execute(
                        "UPDATE inquiries SET status = ?, updated_at = ? WHERE id = ?",
                        (clean_status, now_iso, inquiry_id),
                    )
        finally:
            conn.close()

    return get_inquiry_detail(identifier)


def add_internal_note(identifier: str | int, author: str, note_text: str) -> dict | None:
    """Attach an internal-only admin note to an inquiry (never exposed to customers)."""
    init_db()
    clean_note = str(note_text or "").strip()[:3000]
    if not clean_note:
        raise ValueError("Note content cannot be empty.")

    ident = str(identifier).strip()
    now_iso = datetime.now(timezone.utc).isoformat()

    with _DB_LOCK:
        conn = _connect()
        try:
            if ident.isdigit():
                row = conn.execute("SELECT id FROM inquiries WHERE id = ?", (int(ident),)).fetchone()
            else:
                row = conn.execute(
                    "SELECT id FROM inquiries WHERE UPPER(ref_id) = ?",
                    (ident.upper(),),
                ).fetchone()
            if not row:
                return None

            inquiry_id = row["id"]
            with conn:
                conn.execute(
                    "INSERT INTO inquiry_notes (inquiry_id, author, note, created_at) VALUES (?, ?, ?, ?)",
                    (inquiry_id, str(author or "Admin")[:80], clean_note, now_iso),
                )
                conn.execute("UPDATE inquiries SET updated_at = ? WHERE id = ?", (now_iso, inquiry_id))
        finally:
            conn.close()

    return get_inquiry_detail(identifier)


def get_distinct_services() -> list[str]:
    """Return distinct service options stored in inquiries plus standard form options."""
    init_db()
    defaults = [
        "Custom Software Development",
        "Website Design",
        "Web Application Development",
        "Software Support & Maintenance",
        "Other",
    ]
    with _DB_LOCK:
        conn = _connect()
        try:
            rows = conn.execute("SELECT DISTINCT focus FROM inquiries ORDER BY focus ASC").fetchall()
            seen = list(defaults)
            for r in rows:
                val = r["focus"]
                if val and val not in seen:
                    seen.append(val)
            return seen
        finally:
            conn.close()
