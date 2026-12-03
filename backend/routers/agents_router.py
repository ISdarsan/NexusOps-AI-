"""Agent execution and audit routes."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc
from database.database import get_db
from database.models import AgentExecution, AiDecisionAudit

router = APIRouter(prefix="/agents", tags=["agents"])


@router.get("/executions")
def list_executions(limit: int = 50, db: Session = Depends(get_db)):
    execs = db.query(AgentExecution).order_by(desc(AgentExecution.created_at)).limit(limit).all()
    return [
        {
            "id": e.id,
            "agent_name": e.agent_name,
            "ticket_id": e.ticket_id,
            "status": e.status,
            "input_summary": e.input_summary,
            "output_summary": e.output_summary,
            "execution_time_ms": e.execution_time_ms,
            "error": e.error,
            "created_at": e.created_at.isoformat(),
            "completed_at": e.completed_at.isoformat() if e.completed_at else None,
        }
        for e in execs
    ]


@router.get("/audits")
def list_audits(limit: int = 50, db: Session = Depends(get_db)):
    audits = db.query(AiDecisionAudit).order_by(desc(AiDecisionAudit.created_at)).limit(limit).all()
    return [
        {
            "id": a.id,
            "agent_name": a.agent_name,
            "ticket_id": a.ticket_id,
            "decision_type": a.decision_type,
            "decision": a.decision,
            "evidence": a.evidence,
            "confidence": a.confidence,
            "human_approved": a.human_approved,
            "human_override": a.human_override,
            "created_at": a.created_at.isoformat(),
        }
        for a in audits
    ]


@router.patch("/audits/{audit_id}/approve")
def approve_decision(audit_id: str, approved: bool, db: Session = Depends(get_db)):
    audit = db.query(AiDecisionAudit).filter(AiDecisionAudit.id == audit_id).first()
    if not audit:
        return {"error": "Audit not found"}
    audit.human_approved = approved
    db.commit()
    return {"approved": approved, "audit_id": audit_id}
