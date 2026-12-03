"""Ticket management API routes."""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc
from typing import Optional, List
from datetime import datetime
import uuid

from database.database import get_db
from database.models import (
    SupportTicket, TicketComment, TicketHistory, TicketAssignment,
    Employee, Department, TicketStatus, Priority
)
from services.priority_engine import calculate_priority, PriorityInput
from services.sla_service import calculate_sla_deadline, check_sla_status
from pydantic import BaseModel, Field

router = APIRouter(prefix="/tickets", tags=["tickets"])


class TicketCreate(BaseModel):
    title: str
    description: str
    requester_name: str
    requester_email: Optional[str] = None
    department_id: Optional[str] = None
    affected_users: int = 1
    business_impact: int = 3
    urgency: int = 3
    is_security: bool = False
    financial_impact: float = 0.0


class TicketUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    priority_override_reason: Optional[str] = None
    category: Optional[str] = None
    affected_users: Optional[int] = None
    business_impact: Optional[int] = None
    urgency: Optional[int] = None
    assigned_to: Optional[str] = None


class CommentCreate(BaseModel):
    content: str
    author_name: str = "Support Team"
    author_role: str = "Agent"
    is_internal: bool = False


def ticket_to_dict(ticket: SupportTicket, db: Session) -> dict:
    sla = check_sla_status(ticket)
    assignment = next((a for a in ticket.assignments if a.is_active), None)
    assignee = None
    if assignment:
        emp = db.query(Employee).filter(Employee.id == assignment.employee_id).first()
        assignee = {"id": emp.id, "name": emp.name, "role": emp.role_title} if emp else None

    return {
        "id": ticket.id,
        "ticket_number": ticket.ticket_number,
        "title": ticket.title,
        "description": ticket.description,
        "status": ticket.status.value,
        "priority": ticket.priority.value,
        "priority_score": ticket.priority_score,
        "priority_override": ticket.priority_override,
        "department": {"id": ticket.department.id, "name": ticket.department.name} if ticket.department else None,
        "requester_name": ticket.requester_name,
        "requester_email": ticket.requester_email,
        "category": ticket.category,
        "affected_users": ticket.affected_users,
        "business_impact": ticket.business_impact,
        "urgency": ticket.urgency,
        "is_security": ticket.is_security,
        "is_demo": ticket.is_demo,
        "sla_deadline": ticket.sla_deadline.isoformat() if ticket.sla_deadline else None,
        "sla_status": sla,
        "assignee": assignee,
        "incident_id": ticket.incident_id,
        "ml_category": ticket.ml_category,
        "ml_confidence": ticket.ml_confidence,
        "created_at": ticket.created_at.isoformat(),
        "updated_at": ticket.updated_at.isoformat() if ticket.updated_at else None,
        "resolved_at": ticket.resolved_at.isoformat() if ticket.resolved_at else None,
        "comment_count": len(ticket.comments),
    }


@router.get("")
def list_tickets(
    status: Optional[str] = None,
    priority: Optional[str] = None,
    department_id: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = Query(50, le=200),
    offset: int = 0,
    db: Session = Depends(get_db)
):
    q = db.query(SupportTicket)
    if status:
        q = q.filter(SupportTicket.status == status)
    if priority:
        q = q.filter(SupportTicket.priority == priority)
    if department_id:
        q = q.filter(SupportTicket.department_id == department_id)
    if search:
        q = q.filter(or_(
            SupportTicket.title.ilike(f"%{search}%"),
            SupportTicket.description.ilike(f"%{search}%"),
            SupportTicket.requester_name.ilike(f"%{search}%"),
            SupportTicket.ticket_number.ilike(f"%{search}%"),
        ))
    total = q.count()
    tickets = q.order_by(desc(SupportTicket.priority_score), desc(SupportTicket.created_at)).offset(offset).limit(limit).all()
    return {
        "total": total,
        "tickets": [ticket_to_dict(t, db) for t in tickets]
    }


@router.post("")
def create_ticket(data: TicketCreate, db: Session = Depends(get_db)):
    ticket_id = str(uuid.uuid4())
    # Generate ticket number
    count = db.query(SupportTicket).count()
    ticket_number = f"TKT-{(count + 1):05d}"

    # Classify
    from ml.classifier import classify_ticket
    full_text = f"{data.title} {data.description}"
    clf_result = classify_ticket(full_text)

    dept = None
    if data.department_id:
        dept = db.query(Department).filter(Department.id == data.department_id).first()

    # Initial priority calc
    priority_input = PriorityInput(
        business_impact=data.business_impact,
        urgency=data.urgency,
        affected_users=data.affected_users,
        is_security=data.is_security,
        financial_impact=data.financial_impact,
        sla_hours_remaining=24,
        department_criticality=dept.criticality if dept else 3
    )
    priority_result = calculate_priority(priority_input)

    ticket = SupportTicket(
        id=ticket_id,
        ticket_number=ticket_number,
        title=data.title,
        description=data.description,
        requester_name=data.requester_name,
        requester_email=data.requester_email,
        department_id=data.department_id,
        affected_users=data.affected_users,
        business_impact=data.business_impact,
        urgency=data.urgency,
        is_security=data.is_security,
        financial_impact=data.financial_impact,
        status=TicketStatus.NEW,
        priority=priority_result.priority,
        priority_score=priority_result.score,
        category=clf_result.get("category"),
        ml_category=clf_result.get("category"),
        ml_confidence=clf_result.get("confidence"),
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )

    ticket.sla_deadline = calculate_sla_deadline(ticket.created_at, ticket.priority, db)

    db.add(ticket)
    db.add(TicketHistory(
        id=str(uuid.uuid4()), ticket_id=ticket_id,
        action="created", new_value=TicketStatus.NEW.value,
        changed_by="System", created_at=datetime.utcnow()
    ))
    db.commit()
    db.refresh(ticket)
    return ticket_to_dict(ticket, db)


@router.get("/{ticket_id}")
def get_ticket(ticket_id: str, db: Session = Depends(get_db)):
    ticket = db.query(SupportTicket).filter(SupportTicket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(404, "Ticket not found")
    result = ticket_to_dict(ticket, db)
    result["comments"] = [
        {"id": c.id, "content": c.content, "author_name": c.author_name,
         "author_role": c.author_role, "is_internal": c.is_internal,
         "created_at": c.created_at.isoformat()}
        for c in sorted(ticket.comments, key=lambda x: x.created_at)
    ]
    result["history"] = [
        {"id": h.id, "action": h.action, "old_value": h.old_value,
         "new_value": h.new_value, "changed_by": h.changed_by,
         "created_at": h.created_at.isoformat()}
        for h in sorted(ticket.history, key=lambda x: x.created_at)
    ]
    return result


@router.patch("/{ticket_id}")
def update_ticket(ticket_id: str, data: TicketUpdate, db: Session = Depends(get_db)):
    ticket = db.query(SupportTicket).filter(SupportTicket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(404, "Ticket not found")

    changes = []
    if data.title is not None:
        ticket.title = data.title
        changes.append(("title_updated", None, data.title))
    if data.description is not None:
        ticket.description = data.description
    if data.status is not None:
        old = ticket.status.value
        ticket.status = TicketStatus(data.status)
        if ticket.status == TicketStatus.RESOLVED:
            ticket.resolved_at = datetime.utcnow()
        changes.append(("status_changed", old, data.status))
    if data.priority is not None and data.priority_override_reason:
        old = ticket.priority.value
        ticket.priority = Priority(data.priority)
        ticket.priority_override = True
        ticket.priority_override_reason = data.priority_override_reason
        changes.append(("priority_overridden", old, data.priority))
    if data.category is not None:
        ticket.category = data.category
    if data.affected_users is not None:
        ticket.affected_users = data.affected_users
    if data.business_impact is not None:
        ticket.business_impact = data.business_impact
    if data.urgency is not None:
        ticket.urgency = data.urgency

    ticket.updated_at = datetime.utcnow()

    for action, old_val, new_val in changes:
        db.add(TicketHistory(
            id=str(uuid.uuid4()), ticket_id=ticket_id,
            action=action, old_value=old_val, new_value=new_val,
            changed_by="Manager", created_at=datetime.utcnow()
        ))

    db.commit()
    db.refresh(ticket)
    return ticket_to_dict(ticket, db)


@router.post("/{ticket_id}/comments")
def add_comment(ticket_id: str, data: CommentCreate, db: Session = Depends(get_db)):
    ticket = db.query(SupportTicket).filter(SupportTicket.id == ticket_id).first()
    if not ticket:
        raise HTTPException(404, "Ticket not found")
    comment = TicketComment(
        id=str(uuid.uuid4()), ticket_id=ticket_id,
        content=data.content, author_name=data.author_name,
        author_role=data.author_role, is_internal=data.is_internal,
        created_at=datetime.utcnow()
    )
    db.add(comment)
    db.commit()
    return {"id": comment.id, "content": comment.content, "created_at": comment.created_at.isoformat()}


@router.post("/{ticket_id}/assign")
def assign_ticket(ticket_id: str, employee_id: str, db: Session = Depends(get_db)):
    ticket = db.query(SupportTicket).filter(SupportTicket.id == ticket_id).first()
    employee = db.query(Employee).filter(Employee.id == employee_id).first()
    if not ticket or not employee:
        raise HTTPException(404, "Ticket or employee not found")

    # Deactivate existing assignments
    for a in ticket.assignments:
        a.is_active = False

    assignment = TicketAssignment(
        id=str(uuid.uuid4()), ticket_id=ticket_id,
        employee_id=employee_id, assigned_by="Manager",
        created_at=datetime.utcnow()
    )
    db.add(assignment)
    ticket.status = TicketStatus.ASSIGNED
    ticket.updated_at = datetime.utcnow()
    db.add(TicketHistory(
        id=str(uuid.uuid4()), ticket_id=ticket_id,
        action="assigned", new_value=employee.name,
        changed_by="Manager", created_at=datetime.utcnow()
    ))
    db.commit()
    return {"message": f"Assigned to {employee.name}", "employee": {"id": employee.id, "name": employee.name}}


@router.post("/{ticket_id}/orchestrate")
def orchestrate_ticket(ticket_id: str, db: Session = Depends(get_db)):
    """Run full AI orchestration on a ticket."""
    from agents.orchestrator import run_orchestrator
    result = run_orchestrator(ticket_id, db)
    return result
