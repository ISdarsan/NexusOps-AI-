"""Multi-agent orchestrator for NexusOps AI."""
import os
import json
import time
import uuid
from datetime import datetime
from typing import Optional
import anthropic
from sqlalchemy.orm import Session
from database.models import (
    SupportTicket, AgentExecution, AiDecisionAudit, Priority, TicketStatus
)
from services.priority_engine import calculate_priority, PriorityInput


client = None


def get_client():
    global client
    if client is None:
        api_key = os.getenv("ANTHROPIC_API_KEY")
        if api_key:
            client = anthropic.Anthropic(api_key=api_key)
    return client


def run_triage_agent(ticket: SupportTicket, db: Session) -> dict:
    """Triage agent: categorize, assess urgency, recommend priority."""
    start = time.time()
    execution_id = str(uuid.uuid4())
    exec_record = AgentExecution(
        id=execution_id, agent_name="TriageAgent",
        ticket_id=ticket.id, status="running",
        input_summary=f"Ticket: {ticket.title[:100]}",
        created_at=datetime.utcnow()
    )
    db.add(exec_record)
    db.flush()

    tool_calls = []
    result = {}

    c = get_client()
    if not c:
        # Deterministic fallback
        result = _triage_fallback(ticket)
        exec_record.status = "completed"
        exec_record.output_summary = f"Triage complete (fallback): priority={result['priority']}"
        exec_record.reasoning = result.get("reasoning", "")
        exec_record.execution_time_ms = int((time.time() - start) * 1000)
        exec_record.completed_at = datetime.utcnow()
        db.flush()
        return result

    tools = [
        {
            "name": "submit_triage_result",
            "description": "Submit the triage assessment for this support ticket",
            "input_schema": {
                "type": "object",
                "properties": {
                    "category": {"type": "string", "description": "Support category (e.g. Infrastructure, Security, Software, Hardware, Access, Data)"},
                    "urgency": {"type": "integer", "description": "Urgency score 1-5 (5=most urgent)", "minimum": 1, "maximum": 5},
                    "business_impact": {"type": "integer", "description": "Business impact 1-5 (5=highest)", "minimum": 1, "maximum": 5},
                    "recommended_priority": {"type": "string", "enum": ["CRITICAL", "HIGH", "MEDIUM", "LOW"]},
                    "reasoning": {"type": "string", "description": "Concise explanation of the triage assessment"},
                    "affected_systems": {"type": "array", "items": {"type": "string"}, "description": "Affected systems or services"},
                    "escalation_needed": {"type": "boolean", "description": "Whether immediate escalation is needed"},
                },
                "required": ["category", "urgency", "business_impact", "recommended_priority", "reasoning"]
            }
        }
    ]

    prompt = f"""You are a senior IT support triage analyst. Analyze this support ticket and provide a structured triage assessment.

Ticket: {ticket.title}
Description: {ticket.description}
Department: {ticket.department.name if ticket.department else 'Unknown'}
Reported by: {ticket.requester_name}

Assess:
1. The correct support category
2. Urgency (1-5 scale)
3. Business impact (1-5 scale)
4. Recommended priority
5. Whether immediate escalation is needed

Use the submit_triage_result tool to provide your assessment."""

    try:
        response = c.messages.create(
            model="claude-haiku-4-5-20251001",
            max_tokens=1024,
            tools=tools,
            messages=[{"role": "user", "content": prompt}]
        )

        for block in response.content:
            if block.type == "tool_use" and block.name == "submit_triage_result":
                tool_calls.append({"name": block.name, "input": block.input})
                result = block.input
                break

        if not result:
            result = _triage_fallback(ticket)

    except Exception as e:
        result = _triage_fallback(ticket)
        exec_record.error = str(e)

    exec_record.status = "completed"
    exec_record.output_summary = f"Triage: {result.get('recommended_priority')} | {result.get('category')}"
    exec_record.reasoning = result.get("reasoning", "")
    exec_record.tool_calls = tool_calls
    exec_record.execution_time_ms = int((time.time() - start) * 1000)
    exec_record.completed_at = datetime.utcnow()
    db.flush()

    # Audit record
    db.add(AiDecisionAudit(
        id=str(uuid.uuid4()), agent_name="TriageAgent",
        ticket_id=ticket.id, decision_type="triage",
        input_data={"title": ticket.title, "description": ticket.description[:200]},
        decision=f"Priority: {result.get('recommended_priority')}, Category: {result.get('category')}",
        evidence=[result.get("reasoning", "")],
        confidence=0.85 if c else 0.60,
        created_at=datetime.utcnow()
    ))
    db.flush()

    return result


def run_investigation_agent(ticket: SupportTicket, db: Session) -> dict:
    """Investigation agent: find similar incidents, historical solutions."""
    start = time.time()
    execution_id = str(uuid.uuid4())

    # Find similar tickets
    from sqlalchemy import or_
    keywords = ticket.title.lower().split()[:5]
    similar = db.query(SupportTicket).filter(
        SupportTicket.id != ticket.id,
        SupportTicket.status.in_([TicketStatus.RESOLVED, TicketStatus.CLOSED]),
        or_(*[SupportTicket.title.ilike(f"%{kw}%") for kw in keywords if len(kw) > 3])
    ).limit(5).all()

    similar_data = [
        {"id": t.id, "title": t.title, "category": t.category, "resolution": "Previously resolved"}
        for t in similar
    ]

    exec_record = AgentExecution(
        id=execution_id, agent_name="InvestigationAgent",
        ticket_id=ticket.id, status="running",
        input_summary=f"Investigating: {ticket.title[:100]}",
        created_at=datetime.utcnow()
    )
    db.add(exec_record)
    db.flush()

    result = {
        "similar_incidents": similar_data,
        "possible_causes": _infer_causes(ticket),
        "investigation_summary": f"Found {len(similar_data)} similar historical incidents. Category: {ticket.category or 'Infrastructure'}.",
        "recommended_steps": _get_investigation_steps(ticket),
    }

    c = get_client()
    if c and ticket.category:
        try:
            tools = [{
                "name": "submit_investigation",
                "description": "Submit investigation findings",
                "input_schema": {
                    "type": "object",
                    "properties": {
                        "possible_causes": {"type": "array", "items": {"type": "string"}},
                        "investigation_summary": {"type": "string"},
                        "recommended_steps": {"type": "array", "items": {"type": "string"}},
                        "severity_assessment": {"type": "string"},
                    },
                    "required": ["possible_causes", "investigation_summary", "recommended_steps"]
                }
            }]

            prompt = f"""You are an IT investigation specialist. Analyze this support ticket.

Ticket: {ticket.title}
Description: {ticket.description[:500]}
Category: {ticket.category}
Similar past incidents: {len(similar_data)} found

Provide investigation findings including possible causes and recommended investigation steps."""

            response = c.messages.create(
                model="claude-haiku-4-5-20251001",
                max_tokens=1024,
                tools=tools,
                messages=[{"role": "user", "content": prompt}]
            )
            for block in response.content:
                if block.type == "tool_use" and block.name == "submit_investigation":
                    result.update(block.input)
                    break
        except Exception:
            pass

    exec_record.status = "completed"
    exec_record.output_summary = result["investigation_summary"]
    exec_record.execution_time_ms = int((time.time() - start) * 1000)
    exec_record.completed_at = datetime.utcnow()
    db.flush()
    return result


def run_resolution_agent(ticket: SupportTicket, db: Session) -> dict:
    """Resolution agent: suggest resolution steps and get approval."""
    start = time.time()
    execution_id = str(uuid.uuid4())

    exec_record = AgentExecution(
        id=execution_id, agent_name="ResolutionAgent",
        ticket_id=ticket.id, status="running",
        input_summary=f"Resolution planning: {ticket.title[:100]}",
        created_at=datetime.utcnow()
    )
    db.add(exec_record)
    db.flush()

    from database.models import KnowledgeArticle
    kb = db.query(KnowledgeArticle).filter(
        KnowledgeArticle.category == ticket.category
    ).first()

    result = {
        "resolution_steps": kb.solution_steps if kb else _get_resolution_steps(ticket),
        "knowledge_article": kb.title if kb else None,
        "requires_approval": ticket.priority in [Priority.CRITICAL, Priority.HIGH],
        "estimated_resolution_time": _estimate_resolution_time(ticket),
        "resolution_summary": f"Resolution plan prepared for {ticket.category or 'general'} issue.",
    }

    exec_record.status = "completed"
    exec_record.output_summary = result["resolution_summary"]
    exec_record.execution_time_ms = int((time.time() - start) * 1000)
    exec_record.completed_at = datetime.utcnow()

    db.add(AiDecisionAudit(
        id=str(uuid.uuid4()), agent_name="ResolutionAgent",
        ticket_id=ticket.id, decision_type="resolution_plan",
        decision=result["resolution_summary"],
        evidence=result["resolution_steps"],
        confidence=0.80, created_at=datetime.utcnow(),
        human_approved=None
    ))
    db.flush()
    return result


def run_orchestrator(ticket_id: str, db: Session) -> dict:
    """Orchestrate all agents for a ticket."""
    ticket = db.query(SupportTicket).filter(SupportTicket.id == ticket_id).first()
    if not ticket:
        return {"error": "Ticket not found"}

    triage = run_triage_agent(ticket, db)

    # Apply triage results
    if triage.get("category"):
        ticket.category = triage["category"]
    if triage.get("urgency"):
        ticket.urgency = triage["urgency"]
    if triage.get("business_impact"):
        ticket.business_impact = triage["business_impact"]

    # Calculate deterministic priority
    from services.sla_service import check_sla_status
    sla = check_sla_status(ticket)
    sla_hours = sla.get("hours_remaining") or 24

    priority_input = PriorityInput(
        business_impact=ticket.business_impact or 3,
        urgency=ticket.urgency or 3,
        affected_users=ticket.affected_users or 1,
        is_security=ticket.is_security or False,
        financial_impact=ticket.financial_impact or 0.0,
        sla_hours_remaining=sla_hours,
        department_criticality=(ticket.department.criticality if ticket.department else 3)
    )
    priority_result = calculate_priority(priority_input)
    ticket.priority = priority_result.priority
    ticket.priority_score = priority_result.score
    ticket.status = TicketStatus.TRIAGED

    investigation = run_investigation_agent(ticket, db)
    resolution = run_resolution_agent(ticket, db)

    db.commit()

    return {
        "ticket_id": ticket_id,
        "triage": triage,
        "priority": {
            "score": priority_result.score,
            "category": priority_result.priority.value,
            "factors": priority_result.factors,
            "explanation": priority_result.explanation,
            "recommended_action": priority_result.recommended_action,
        },
        "investigation": investigation,
        "resolution": resolution,
        "status": "completed"
    }


# --- Fallback helpers ---

def _triage_fallback(ticket: SupportTicket) -> dict:
    keywords = (ticket.title + " " + ticket.description).lower()
    if any(w in keywords for w in ["security", "breach", "hack", "malware", "unauthorized"]):
        cat, urgency, impact, priority = "Security", 5, 5, "CRITICAL"
    elif any(w in keywords for w in ["server", "database", "network", "storage", "infrastructure"]):
        cat, urgency, impact, priority = "Infrastructure", 4, 4, "HIGH"
    elif any(w in keywords for w in ["access", "login", "password", "vpn", "authentication"]):
        cat, urgency, impact, priority = "Access", 3, 3, "MEDIUM"
    elif any(w in keywords for w in ["slow", "performance", "lag", "timeout"]):
        cat, urgency, impact, priority = "Performance", 3, 3, "MEDIUM"
    else:
        cat, urgency, impact, priority = "General IT", 2, 2, "LOW"
    return {
        "category": cat, "urgency": urgency, "business_impact": impact,
        "recommended_priority": priority, "escalation_needed": priority == "CRITICAL",
        "reasoning": f"Automated triage based on keyword analysis. Category: {cat}.",
        "affected_systems": []
    }


def _infer_causes(ticket: SupportTicket) -> list:
    kw = (ticket.title + " " + ticket.description).lower()
    if "storage" in kw or "file server" in kw:
        return ["Network storage failure", "NFS/SMB service down", "Storage array issue", "Network path disruption"]
    if "database" in kw or "sql" in kw:
        return ["Connection pool exhausted", "Database service down", "Network connectivity issue", "Authentication failure"]
    if "vpn" in kw or "remote" in kw:
        return ["VPN concentrator issue", "Authentication server unavailable", "Certificate expired", "Client configuration error"]
    return ["Service disruption", "Configuration change", "Resource exhaustion", "External dependency failure"]


def _get_investigation_steps(ticket: SupportTicket) -> list:
    kw = (ticket.title + " " + ticket.description).lower()
    if "infrastructure" in (ticket.category or "").lower() or "server" in kw:
        return ["Check service status page", "Review server logs for errors", "Test network connectivity", "Check resource utilization", "Review recent changes"]
    return ["Reproduce the issue", "Check system logs", "Test with different user/machine", "Review recent changes", "Escalate if unresolved in 1h"]


def _get_resolution_steps(ticket: SupportTicket) -> list:
    return [
        "Acknowledge and communicate with requester",
        "Gather detailed diagnostic information",
        "Apply known fix or workaround",
        "Verify resolution with requester",
        "Document solution for knowledge base"
    ]


def _estimate_resolution_time(ticket: SupportTicket) -> str:
    estimates = {Priority.CRITICAL: "2-4 hours", Priority.HIGH: "4-8 hours",
                 Priority.MEDIUM: "1-2 days", Priority.LOW: "3-5 days"}
    return estimates.get(ticket.priority, "1-2 days")
