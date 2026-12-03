"""Workforce optimization routes."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database.database import get_db
from database.models import Employee, SupportTicket, TicketAssignment, TicketStatus, Priority

router = APIRouter(prefix="/workforce", tags=["workforce"])


@router.get("/employees")
def list_employees(db: Session = Depends(get_db)):
    employees = db.query(Employee).all()
    result = []
    for emp in employees:
        active = sum(1 for a in emp.assignments if a.is_active)
        result.append({
            "id": emp.id,
            "name": emp.name,
            "email": emp.email,
            "role_title": emp.role_title,
            "department": emp.department.name if emp.department else None,
            "skills": emp.skills,
            "active_tickets": active,
            "max_concurrent": emp.max_concurrent_tickets,
            "is_available": emp.is_available,
            "utilization_pct": round(active / emp.max_concurrent_tickets * 100),
        })
    return {"employees": sorted(result, key=lambda x: x["active_tickets"], reverse=True)}


@router.get("/recommend/{ticket_id}")
def recommend_assignment(ticket_id: str, db: Session = Depends(get_db)):
    ticket = db.query(SupportTicket).filter(SupportTicket.id == ticket_id).first()
    if not ticket:
        return {"error": "Ticket not found"}

    employees = db.query(Employee).filter(Employee.is_available == True).all()
    recommendations = []

    for emp in employees:
        score = 0
        reasons = []
        active_count = sum(1 for a in emp.assignments if a.is_active)

        # Capacity check
        if active_count >= emp.max_concurrent_tickets:
            continue

        # Department match
        if ticket.department_id and emp.department_id == ticket.department_id:
            score += 30
            reasons.append("Same department")

        # Skills match
        ticket_keywords = (ticket.title + " " + (ticket.category or "")).lower()
        for skill in (emp.skills or []):
            if skill.lower() in ticket_keywords:
                score += 15
                reasons.append(f"Skill match: {skill}")
                break

        # Workload (lower = better)
        utilization = active_count / emp.max_concurrent_tickets
        capacity_score = int((1 - utilization) * 20)
        score += capacity_score
        reasons.append(f"Capacity: {emp.max_concurrent_tickets - active_count} slots free")

        # Priority handling capability
        if ticket.priority in [Priority.CRITICAL, Priority.HIGH]:
            if "senior" in (emp.role_title or "").lower() or "lead" in (emp.role_title or "").lower():
                score += 15
                reasons.append("Senior engineer for high-priority ticket")

        recommendations.append({
            "employee": {"id": emp.id, "name": emp.name, "role": emp.role_title,
                          "department": emp.department.name if emp.department else None},
            "score": score,
            "reasons": reasons[:3],
            "active_tickets": active_count,
        })

    recommendations.sort(key=lambda x: x["score"], reverse=True)
    return {"recommendations": recommendations[:5], "ticket_id": ticket_id}
