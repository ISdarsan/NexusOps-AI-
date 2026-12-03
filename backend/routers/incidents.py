"""Incident correlation and management routes."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import Optional, List
from datetime import datetime
import uuid

from database.database import get_db
from database.models import (
    Incident, SupportTicket, TicketHistory,
    IncidentStatus, Priority, TicketStatus
)
from ml.similarity import find_similar_tickets, detect_incident_cluster
from pydantic import BaseModel

router = APIRouter(prefix="/incidents", tags=["incidents"])


class IncidentCreate(BaseModel):
    title: str
    description: str
    severity: str = "HIGH"
    ticket_ids: List[str] = []


@router.get("")
def list_incidents(db: Session = Depends(get_db)):
    incidents = db.query(Incident).order_by(desc(Incident.detected_at)).all()
    return [incident_to_dict(inc) for inc in incidents]


@router.get("/{incident_id}")
def get_incident(incident_id: str, db: Session = Depends(get_db)):
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        raise HTTPException(404, "Incident not found")
    result = incident_to_dict(inc)
    result["linked_tickets"] = [
        {"id": t.id, "ticket_number": t.ticket_number, "title": t.title,
         "priority": t.priority.value, "status": t.status.value,
         "department": t.department.name if t.department else None}
        for t in inc.linked_tickets
    ]
    return result


@router.post("")
def create_incident(data: IncidentCreate, db: Session = Depends(get_db)):
    inc_count = db.query(Incident).count()
    incident = Incident(
        id=str(uuid.uuid4()),
        incident_number=f"INC-{datetime.utcnow().year}-{inc_count + 2:03d}",
        title=data.title,
        description=data.description,
        status=IncidentStatus.DETECTED,
        severity=Priority(data.severity),
        detected_at=datetime.utcnow(),
        created_at=datetime.utcnow(),
        timeline=[{"time": datetime.utcnow().isoformat(), "event": "Incident created by manager"}]
    )
    db.add(incident)
    db.flush()

    affected_depts = set()
    for tid in data.ticket_ids:
        t = db.query(SupportTicket).filter(SupportTicket.id == tid).first()
        if t:
            t.incident_id = incident.id
            if t.department:
                affected_depts.add(t.department.name)

    incident.affected_departments = list(affected_depts)
    db.commit()
    return incident_to_dict(incident)


@router.get("/detect/correlate")
def detect_correlations(threshold: float = 0.25, db: Session = Depends(get_db)):
    """Auto-detect potential incident clusters from recent open tickets."""
    from sqlalchemy import and_
    recent_tickets = db.query(SupportTicket).filter(
        and_(
            SupportTicket.status.notin_([TicketStatus.RESOLVED, TicketStatus.CLOSED]),
            SupportTicket.incident_id.is_(None)
        )
    ).order_by(desc(SupportTicket.created_at)).limit(50).all()

    if len(recent_tickets) < 2:
        return {"clusters": [], "total_tickets_analyzed": len(recent_tickets)}

    ticket_texts = [(t.id, f"{t.title} {t.description}") for t in recent_tickets]
    clusters = detect_incident_cluster(ticket_texts, threshold=threshold)

    result_clusters = []
    for cluster_ids in clusters:
        cluster_tickets = [t for t in recent_tickets if t.id in cluster_ids]
        depts = list(set(t.department.name for t in cluster_tickets if t.department))
        priorities = [t.priority.value for t in cluster_tickets]
        total_affected = sum(t.affected_users or 1 for t in cluster_tickets)

        result_clusters.append({
            "ticket_ids": cluster_ids,
            "ticket_count": len(cluster_ids),
            "affected_departments": depts,
            "priorities": priorities,
            "total_affected_users": total_affected,
            "severity_suggestion": "CRITICAL" if "CRITICAL" in priorities else "HIGH",
            "confidence": round(0.6 + len(cluster_ids) * 0.05, 2),
            "sample_tickets": [
                {"id": t.id, "ticket_number": t.ticket_number, "title": t.title,
                 "department": t.department.name if t.department else None}
                for t in cluster_tickets[:4]
            ]
        })

    return {"clusters": result_clusters, "total_tickets_analyzed": len(recent_tickets)}


@router.patch("/{incident_id}")
def update_incident(incident_id: str, data: dict, db: Session = Depends(get_db)):
    inc = db.query(Incident).filter(Incident.id == incident_id).first()
    if not inc:
        raise HTTPException(404, "Incident not found")
    if "status" in data:
        inc.status = IncidentStatus(data["status"])
        if inc.status == IncidentStatus.RESOLVED:
            inc.resolved_at = datetime.utcnow()
        timeline = inc.timeline or []
        timeline.append({"time": datetime.utcnow().isoformat(), "event": f"Status changed to {data['status']}"})
        inc.timeline = timeline
    if "resolution_notes" in data:
        inc.resolution_notes = data["resolution_notes"]
    if "root_cause" in data:
        inc.root_cause = data["root_cause"]
    db.commit()
    return incident_to_dict(inc)


def incident_to_dict(inc: Incident) -> dict:
    return {
        "id": inc.id,
        "incident_number": inc.incident_number,
        "title": inc.title,
        "description": inc.description,
        "status": inc.status.value,
        "severity": inc.severity.value,
        "affected_departments": inc.affected_departments,
        "linked_ticket_count": len(inc.linked_tickets),
        "response_team": inc.response_team,
        "action_checklist": inc.action_checklist,
        "timeline": inc.timeline,
        "root_cause": inc.root_cause,
        "resolution_notes": inc.resolution_notes,
        "detected_at": inc.detected_at.isoformat(),
        "resolved_at": inc.resolved_at.isoformat() if inc.resolved_at else None,
        "created_at": inc.created_at.isoformat(),
    }
