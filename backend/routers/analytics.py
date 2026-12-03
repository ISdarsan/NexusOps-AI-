"""Analytics and dashboard API routes."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from datetime import datetime, timedelta
from database.database import get_db
from database.models import (
    SupportTicket, Department, Employee, Incident,
    TicketStatus, Priority, Notification, AgentExecution
)

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    now = datetime.utcnow()
    all_tickets = db.query(SupportTicket).all()
    open_tickets = [t for t in all_tickets if t.status not in (TicketStatus.RESOLVED, TicketStatus.CLOSED)]
    closed_tickets = [t for t in all_tickets if t.status in (TicketStatus.RESOLVED, TicketStatus.CLOSED)]

    critical = [t for t in open_tickets if t.priority == Priority.CRITICAL]
    high = [t for t in open_tickets if t.priority == Priority.HIGH]
    unassigned = [t for t in open_tickets if not any(a.is_active for a in t.assignments)]
    breached = [t for t in open_tickets if t.sla_deadline and t.sla_deadline < now]
    at_risk = [t for t in open_tickets
               if t.sla_deadline and t.sla_deadline > now
               and (t.sla_deadline - now).total_seconds() / 3600 < 4]

    # Average resolution time
    resolved_with_time = [t for t in closed_tickets if t.resolved_at and t.created_at]
    avg_resolution_hours = 0.0
    if resolved_with_time:
        total_hours = sum((t.resolved_at - t.created_at).total_seconds() / 3600 for t in resolved_with_time)
        avg_resolution_hours = round(total_hours / len(resolved_with_time), 1)

    # Department workload
    dept_workload = {}
    for t in open_tickets:
        if t.department:
            dept_name = t.department.name
            if dept_name not in dept_workload:
                dept_workload[dept_name] = {"name": dept_name, "open": 0, "critical": 0}
            dept_workload[dept_name]["open"] += 1
            if t.priority == Priority.CRITICAL:
                dept_workload[dept_name]["critical"] += 1

    # Priority distribution
    priority_dist = {
        "CRITICAL": len(critical),
        "HIGH": len(high),
        "MEDIUM": len([t for t in open_tickets if t.priority == Priority.MEDIUM]),
        "LOW": len([t for t in open_tickets if t.priority == Priority.LOW]),
    }

    # Trend: last 7 days ticket creation
    trend_data = []
    for i in range(7, -1, -1):
        day = now - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        count = sum(1 for t in all_tickets if day_start <= t.created_at < day_end)
        trend_data.append({"date": day_start.strftime("%m/%d"), "tickets": count})

    # Active incidents
    incidents = db.query(Incident).filter(
        Incident.status.notin_(["RESOLVED"])
    ).order_by(desc(Incident.detected_at)).limit(5).all()

    # Recent notifications
    notifications = db.query(Notification).order_by(
        desc(Notification.created_at)
    ).limit(10).all()

    return {
        "metrics": {
            "total_tickets": len(all_tickets),
            "open_tickets": len(open_tickets),
            "critical_tickets": len(critical),
            "high_tickets": len(high),
            "unassigned_tickets": len(unassigned),
            "sla_breached": len(breached),
            "sla_at_risk": len(at_risk),
            "avg_resolution_hours": avg_resolution_hours,
            "resolved_today": sum(1 for t in closed_tickets
                                   if t.resolved_at and t.resolved_at > now - timedelta(hours=24)),
        },
        "priority_distribution": priority_dist,
        "department_workload": sorted(dept_workload.values(), key=lambda x: x["open"], reverse=True),
        "trend_7d": trend_data,
        "active_incidents": [
            {"id": inc.id, "number": inc.incident_number, "title": inc.title,
             "severity": inc.severity.value, "status": inc.status.value,
             "affected_departments": inc.affected_departments,
             "detected_at": inc.detected_at.isoformat()}
            for inc in incidents
        ],
        "notifications": [
            {"id": n.id, "type": n.type, "title": n.title, "message": n.message,
             "priority": n.priority, "is_read": n.is_read,
             "created_at": n.created_at.isoformat()}
            for n in notifications
        ],
    }


@router.get("/operations-pulse")
def get_operations_pulse(db: Session = Depends(get_db)):
    """Generate AI-backed operational insights from real data."""
    import os
    import anthropic

    now = datetime.utcnow()
    all_tickets = db.query(SupportTicket).all()
    open_tickets = [t for t in all_tickets if t.status not in (TicketStatus.RESOLVED, TicketStatus.CLOSED)]

    # Build factual summary for AI
    critical_count = sum(1 for t in open_tickets if t.priority == Priority.CRITICAL)
    breached_count = sum(1 for t in open_tickets if t.sla_deadline and t.sla_deadline < now)
    recent_24h = sum(1 for t in all_tickets if t.created_at > now - timedelta(hours=24))

    dept_counts = {}
    for t in open_tickets:
        if t.department:
            dept_counts[t.department.name] = dept_counts.get(t.department.name, 0) + 1
    top_dept = max(dept_counts.items(), key=lambda x: x[1]) if dept_counts else ("None", 0)

    categories = {}
    for t in open_tickets:
        if t.category:
            categories[t.category] = categories.get(t.category, 0) + 1
    top_cat = max(categories.items(), key=lambda x: x[1]) if categories else ("General", 0)

    facts = {
        "open_tickets": len(open_tickets),
        "critical": critical_count,
        "sla_breached": breached_count,
        "new_24h": recent_24h,
        "top_department": top_dept[0],
        "top_department_count": top_dept[1],
        "top_category": top_cat[0],
        "top_category_count": top_cat[1],
    }

    api_key = os.getenv("ANTHROPIC_API_KEY")
    insights = []

    if api_key:
        try:
            client = anthropic.Anthropic(api_key=api_key)
            response = client.messages.create(
                model="claude-haiku-4-5-20251001",
                max_tokens=512,
                messages=[{
                    "role": "user",
                    "content": f"""You are an enterprise operations analyst. Generate 3 concise operational insights based on ONLY these verified metrics. Do not invent numbers.

Metrics:
- {facts['open_tickets']} open tickets total
- {facts['critical']} critical priority tickets
- {facts['sla_breached']} SLA breaches detected
- {facts['new_24h']} new tickets in last 24 hours
- Highest workload department: {facts['top_department']} ({facts['top_department_count']} tickets)
- Most common category: {facts['top_category']} ({facts['top_category_count']} tickets)

Write exactly 3 insights, each 1-2 sentences. Be direct and actionable. Format as JSON array: [{{"insight": "...", "severity": "critical|warning|info"}}]"""
                }]
            )
            import json
            text = response.content[0].text.strip()
            if text.startswith("["):
                insights = json.loads(text)
            else:
                # Extract JSON from text
                start = text.find("[")
                end = text.rfind("]") + 1
                if start != -1:
                    insights = json.loads(text[start:end])
        except Exception:
            pass

    if not insights:
        # Deterministic fallback insights
        insights = []
        if critical_count > 0:
            insights.append({
                "insight": f"{critical_count} critical ticket{'s' if critical_count > 1 else ''} require{'s' if critical_count == 1 else ''} immediate attention. Assign senior engineers and begin escalation procedures.",
                "severity": "critical"
            })
        if breached_count > 0:
            insights.append({
                "insight": f"{breached_count} SLA breach{'es' if breached_count > 1 else ''} detected. Review assignment coverage and prioritize affected tickets for immediate resolution.",
                "severity": "critical" if breached_count > 2 else "warning"
            })
        if top_dept[1] > 3:
            insights.append({
                "insight": f"{top_dept[0]} department is carrying the highest support load with {top_dept[1]} open tickets. Consider reallocating resources or reviewing recurring issues.",
                "severity": "warning"
            })
        if not insights:
            insights.append({
                "insight": f"Operations nominal. {len(open_tickets)} tickets in queue. {recent_24h} new requests received in the last 24 hours.",
                "severity": "info"
            })

    return {"insights": insights, "facts": facts, "generated_at": now.isoformat()}


@router.get("/team-workload")
def get_team_workload(db: Session = Depends(get_db)):
    employees = db.query(Employee).all()
    result = []
    for emp in employees:
        active_assignments = [a for a in emp.assignments if a.is_active]
        active_tickets = [a.ticket for a in active_assignments if a.ticket]
        critical_count = sum(1 for t in active_tickets if t.priority == Priority.CRITICAL)
        result.append({
            "id": emp.id,
            "name": emp.name,
            "role": emp.role_title,
            "department": emp.department.name if emp.department else None,
            "active_tickets": len(active_tickets),
            "critical_tickets": critical_count,
            "max_capacity": emp.max_concurrent_tickets,
            "utilization": round(len(active_tickets) / emp.max_concurrent_tickets * 100, 0),
            "is_available": emp.is_available,
            "skills": emp.skills,
        })
    return {"team": sorted(result, key=lambda x: x["active_tickets"], reverse=True)}
