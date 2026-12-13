"""
SMTP email notifications for new inquiries (admin alert + customer confirmation).
Configured strictly via environment variables; never hardcodes secrets.
"""

from email.message import EmailMessage
import os
import smtplib
import ssl


def get_email_config() -> dict:
    business_email = os.environ.get("BUSINESS_EMAIL", "").strip()
    smtp_host = os.environ.get("SMTP_HOST", "").strip()
    smtp_port_raw = os.environ.get("SMTP_PORT", "587").strip()
    smtp_user = os.environ.get("SMTP_USER", "").strip()
    smtp_password = os.environ.get("SMTP_PASSWORD", "").strip()
    smtp_from = os.environ.get("SMTP_FROM", "").strip() or smtp_user or business_email
    try:
        smtp_port = int(smtp_port_raw)
    except ValueError:
        smtp_port = 587

    return {
        "business_email": business_email,
        "smtp_host": smtp_host,
        "smtp_port": smtp_port,
        "smtp_user": smtp_user,
        "smtp_password": smtp_password,
        "smtp_from": smtp_from,
    }


def get_email_config_status() -> dict:
    """Return non-sensitive email notification config diagnostics for Admin UI."""
    cfg = get_email_config()
    missing = []
    if not cfg["business_email"]:
        missing.append("BUSINESS_EMAIL")
    if not cfg["smtp_host"]:
        missing.append("SMTP_HOST")
    if not cfg["smtp_user"]:
        missing.append("SMTP_USER")
    if not cfg["smtp_password"]:
        missing.append("SMTP_PASSWORD")

    return {
        "configured": len(missing) == 0,
        "business_email": cfg["business_email"] or None,
        "smtp_host": cfg["smtp_host"] or None,
        "smtp_port": cfg["smtp_port"],
        "missing": missing,
    }


def _send_message(cfg: dict, msg: EmailMessage) -> None:
    context = ssl.create_default_context()
    if cfg["smtp_port"] == 465:
        with smtplib.SMTP_SSL(cfg["smtp_host"], cfg["smtp_port"], timeout=8, context=context) as server:
            server.login(cfg["smtp_user"], cfg["smtp_password"])
            server.send_message(msg)
    else:
        with smtplib.SMTP(cfg["smtp_host"], cfg["smtp_port"], timeout=8) as server:
            server.ehlo()
            server.starttls(context=context)
            server.ehlo()
            server.login(cfg["smtp_user"], cfg["smtp_password"])
            server.send_message(msg)


def send_inquiry_emails(inquiry: dict) -> dict:
    """Send business notification and customer confirmation emails if SMTP is configured.
    Never raises exceptions that block inquiry persistence.
    """
    status = get_email_config_status()
    if not status["configured"]:
        return {
            "admin_notified": False,
            "customer_confirmed": False,
            "reason": "smtp_not_configured",
            "missing": status["missing"],
        }

    cfg = get_email_config()
    ref_id = inquiry.get("ref_id", "")
    customer_name = inquiry.get("name", "")
    customer_email = inquiry.get("email", "")
    phone = inquiry.get("phone", "") or "Not provided"
    company = inquiry.get("company", "") or "Not provided"
    service = inquiry.get("focus", "General")
    req_type = inquiry.get("request_type", "Project Inquiry")
    details = inquiry.get("details", "") or "No project description provided."
    submitted_at = inquiry.get("submitted_at", "")

    admin_ok = False
    customer_ok = False

    try:
        admin_msg = EmailMessage()
        admin_msg["Subject"] = f"[TraceGrid Inquiry] {ref_id} - {service}"
        admin_msg["From"] = cfg["smtp_from"]
        admin_msg["To"] = cfg["business_email"]
        admin_msg["Reply-To"] = customer_email
        admin_msg.set_content(
            "\n".join(
                [
                    "New inquiry received on TraceGrid Solutions:",
                    "",
                    f"Reference ID:     {ref_id}",
                    f"Submitted Date:   {submitted_at}",
                    f"Customer Name:    {customer_name}",
                    f"Customer Email:   {customer_email}",
                    f"Phone:            {phone}",
                    f"Company:          {company}",
                    f"Request Type:     {req_type}",
                    f"Service Required: {service}",
                    "",
                    "Project Description:",
                    details,
                ]
            )
        )
        _send_message(cfg, admin_msg)
        admin_ok = True
    except Exception:
        admin_ok = False

    try:
        cust_msg = EmailMessage()
        cust_msg["Subject"] = f"We received your inquiry ({ref_id}) - TraceGrid Solutions"
        cust_msg["From"] = cfg["smtp_from"]
        cust_msg["To"] = customer_email
        cust_msg["Reply-To"] = cfg["business_email"]
        cust_msg.set_content(
            "\n".join(
                [
                    f"Hello {customer_name},",
                    "",
                    "Thank you for reaching out to TraceGrid Solutions.",
                    "Your project inquiry has been recorded with the details below:",
                    "",
                    f"Reference ID:     {ref_id}",
                    f"Service Required: {service}",
                    f"Submitted Date:   {submitted_at}",
                    "Current Status:   New",
                    "",
                    "You can track your inquiry status anytime on our Contact page using your Reference ID and email address.",
                    "",
                    "Best regards,",
                    "TraceGrid Solutions",
                    "Tracing Ideas into Working Software.",
                ]
            )
        )
        _send_message(cfg, cust_msg)
        customer_ok = True
    except Exception:
        customer_ok = False

    return {
        "admin_notified": admin_ok,
        "customer_confirmed": customer_ok,
        "reason": "sent" if (admin_ok and customer_ok) else "partial_or_failed",
    }
