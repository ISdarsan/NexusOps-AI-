"""SLA calculation and monitoring service."""
from datetime import datetime, timedelta
from typing import Optional
from sqlalchemy.orm import Session
from database.models import SupportTicket, SLAPolicy, Priority


def get_sla_policy(db: Session, priority: Priority) -> Optional[SLAPolicy]:
    return db.query(SLAPolicy).filter(SLAPolicy.priority == priority).first()


def calculate_sla_deadline(created_at: datetime, priority: Priority, db: Session) -> Optional[datetime]:
    policy = get_sla_policy(db, priority)
    if not policy:
        hours_map = {Priority.CRITICAL: 4, Priority.HIGH: 8, Priority.MEDIUM: 24, Priority.LOW: 72}
        hours = hours_map.get(priority, 24)
    else:
        hours = policy.resolution_hours
    return created_at + timedelta(hours=hours)


def check_sla_status(ticket: SupportTicket) -> dict:
    now = datetime.utcnow()
    if not ticket.sla_deadline:
        return {"status": "unknown", "hours_remaining": None, "percentage_elapsed": None}

    if ticket.sla_breached or ticket.sla_deadline < now:
        hours_overdue = (now - ticket.sla_deadline).total_seconds() / 3600
        return {
            "status": "breached",
            "hours_remaining": -round(hours_overdue, 1),
            "percentage_elapsed": 100.0,
        }

    hours_remaining = (ticket.sla_deadline - now).total_seconds() / 3600
    total_hours = (ticket.sla_deadline - ticket.created_at).total_seconds() / 3600
    elapsed = max(0, 100 - (hours_remaining / total_hours * 100))

    if hours_remaining < 1:
        status = "critical"
    elif hours_remaining < 4:
        status = "at_risk"
    elif elapsed > 75:
        status = "warning"
    else:
        status = "healthy"

    return {
        "status": status,
        "hours_remaining": round(hours_remaining, 1),
        "percentage_elapsed": round(elapsed, 1),
    }


def get_sla_summary(db: Session) -> dict:
    now = datetime.utcnow()
    from database.models import TicketStatus
    open_tickets = db.query(SupportTicket).filter(
        SupportTicket.status.notin_([TicketStatus.RESOLVED, TicketStatus.CLOSED])
    ).all()

    breached = sum(1 for t in open_tickets if t.sla_deadline and t.sla_deadline < now)
    at_risk = sum(1 for t in open_tickets
                  if t.sla_deadline and t.sla_deadline > now
                  and (t.sla_deadline - now).total_seconds() / 3600 < 4)

    return {
        "total_open": len(open_tickets),
        "breached": breached,
        "at_risk": at_risk,
        "healthy": len(open_tickets) - breached - at_risk,
    }
