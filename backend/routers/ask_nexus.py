"""Ask Nexus - Business Intelligence conversational interface."""
import os
import json
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc
from datetime import datetime, timedelta
from database.database import get_db
from database.models import (
    SupportTicket, Department, Employee, Incident,
    TicketStatus, Priority
)
from pydantic import BaseModel

router = APIRouter(prefix="/ask-nexus", tags=["ask_nexus"])


class NexusQuery(BaseModel):
    question: str


# --- Controlled backend tools (no raw SQL) ---

def tool_get_critical_unresolved(db: Session) -> dict:
    tickets = db.query(SupportTicket).filter(
        SupportTicket.priority == Priority.CRITICAL,
        SupportTicket.status.notin_([TicketStatus.RESOLVED, TicketStatus.CLOSED])
    ).order_by(desc(SupportTicket.created_at)).limit(10).all()
    return {
        "count": len(tickets),
        "tickets": [{"id": t.id, "ticket_number": t.ticket_number, "title": t.title,
                      "status": t.status.value, "department": t.department.name if t.department else None,
                      "created_at": t.created_at.isoformat()} for t in tickets]
    }


def tool_get_department_workload(db: Session) -> dict:
    open_tickets = db.query(SupportTicket).filter(
        SupportTicket.status.notin_([TicketStatus.RESOLVED, TicketStatus.CLOSED])
    ).all()
    dept_map = {}
    for t in open_tickets:
        name = t.department.name if t.department else "Unknown"
        if name not in dept_map:
            dept_map[name] = {"department": name, "open": 0, "critical": 0}
        dept_map[name]["open"] += 1
        if t.priority == Priority.CRITICAL:
            dept_map[name]["critical"] += 1
    result = sorted(dept_map.values(), key=lambda x: x["open"], reverse=True)
    return {"departments": result, "highest": result[0] if result else None}


def tool_get_sla_approaching(db: Session) -> dict:
    now = datetime.utcnow()
    at_risk = db.query(SupportTicket).filter(
        SupportTicket.status.notin_([TicketStatus.RESOLVED, TicketStatus.CLOSED]),
        SupportTicket.sla_deadline.isnot(None),
        SupportTicket.sla_deadline > now,
        SupportTicket.sla_deadline < now + timedelta(hours=4)
    ).order_by(SupportTicket.sla_deadline).limit(10).all()
    breached = db.query(SupportTicket).filter(
        SupportTicket.status.notin_([TicketStatus.RESOLVED, TicketStatus.CLOSED]),
        SupportTicket.sla_deadline < now
    ).count()
    return {
        "at_risk_count": len(at_risk),
        "breached_count": breached,
        "at_risk_tickets": [
            {"id": t.id, "ticket_number": t.ticket_number, "title": t.title,
             "hours_remaining": round((t.sla_deadline - now).total_seconds() / 3600, 1),
             "priority": t.priority.value}
            for t in at_risk
        ]
    }


def tool_get_common_issues(db: Session) -> dict:
    all_tickets = db.query(SupportTicket).all()
    category_map = {}
    for t in all_tickets:
        cat = t.category or "General"
        if cat not in category_map:
            category_map[cat] = {"category": cat, "count": 0, "open": 0}
        category_map[cat]["count"] += 1
        if t.status not in (TicketStatus.RESOLVED, TicketStatus.CLOSED):
            category_map[cat]["open"] += 1
    result = sorted(category_map.values(), key=lambda x: x["count"], reverse=True)
    return {"categories": result[:8]}


def tool_get_last_24h(db: Session) -> dict:
    since = datetime.utcnow() - timedelta(hours=24)
    new_tickets = db.query(SupportTicket).filter(SupportTicket.created_at > since).all()
    resolved = db.query(SupportTicket).filter(
        SupportTicket.resolved_at.isnot(None),
        SupportTicket.resolved_at > since
    ).count()
    return {
        "new_tickets": len(new_tickets),
        "resolved_tickets": resolved,
        "net_change": len(new_tickets) - resolved,
        "critical_new": sum(1 for t in new_tickets if t.priority == Priority.CRITICAL),
    }


def tool_get_employee_workload(db: Session) -> dict:
    employees = db.query(Employee).all()
    result = []
    for emp in employees:
        active = sum(1 for a in emp.assignments if a.is_active)
        result.append({"name": emp.name, "active_tickets": active,
                        "capacity": emp.max_concurrent_tickets,
                        "department": emp.department.name if emp.department else None})
    result.sort(key=lambda x: x["active_tickets"], reverse=True)
    return {"employees": result, "highest_load": result[0] if result else None}


TOOLS_MAP = {
    "get_critical_unresolved": tool_get_critical_unresolved,
    "get_department_workload": tool_get_department_workload,
    "get_sla_approaching": tool_get_sla_approaching,
    "get_common_issues": tool_get_common_issues,
    "get_last_24h": tool_get_last_24h,
    "get_employee_workload": tool_get_employee_workload,
}

CLAUDE_TOOLS = [
    {
        "name": "get_critical_unresolved",
        "description": "Get all critical priority tickets that are currently unresolved",
        "input_schema": {"type": "object", "properties": {}}
    },
    {
        "name": "get_department_workload",
        "description": "Get open ticket counts and workload by department",
        "input_schema": {"type": "object", "properties": {}}
    },
    {
        "name": "get_sla_approaching",
        "description": "Get tickets approaching SLA deadline (within 4 hours) and SLA breach count",
        "input_schema": {"type": "object", "properties": {}}
    },
    {
        "name": "get_common_issues",
        "description": "Get the most common support issue categories by ticket count",
        "input_schema": {"type": "object", "properties": {}}
    },
    {
        "name": "get_last_24h",
        "description": "Get operational summary of the last 24 hours",
        "input_schema": {"type": "object", "properties": {}}
    },
    {
        "name": "get_employee_workload",
        "description": "Get current workload per support employee",
        "input_schema": {"type": "object", "properties": {}}
    },
]

SUGGESTED_QUESTIONS = [
    "Which critical tickets remain unresolved?",
    "Which department has the highest workload?",
    "Which tickets are approaching SLA breach?",
    "What happened in the last 24 hours?",
    "What are the most common issues?",
    "Who has the highest pending workload?",
]


@router.post("/query")
def query_nexus(data: NexusQuery, db: Session = Depends(get_db)):
    api_key = os.getenv("ANTHROPIC_API_KEY")

    if not api_key:
        return _fallback_response(data.question, db)

    try:
        import anthropic
        client = anthropic.Anthropic(api_key=api_key)

        messages = [{"role": "user", "content": data.question}]
        tool_results_data = []

        # Agentic loop with tool use
        for _ in range(3):  # max 3 iterations
            response = client.messages.create(
                model="claude-haiku-4-5-20251001",
                max_tokens=1024,
                system="""You are NexusOps BI Assistant. Answer enterprise support operations questions using only the provided tools.
Rules:
- Only use the provided tools to get data. Never invent numbers.
- If a tool returns no data, say so clearly.
- Be concise and actionable.
- Always reference actual counts/names from tool results.
- End with 2-3 follow-up question suggestions.""",
                tools=CLAUDE_TOOLS,
                messages=messages
            )

            if response.stop_reason == "end_turn":
                answer = ""
                for block in response.content:
                    if hasattr(block, "text"):
                        answer = block.text
                        break

                return {
                    "answer": answer,
                    "tool_calls": tool_results_data,
                    "suggested_followups": SUGGESTED_QUESTIONS[:3],
                    "source": "claude"
                }

            # Process tool calls
            tool_use_blocks = [b for b in response.content if b.type == "tool_use"]
            if not tool_use_blocks:
                break

            messages.append({"role": "assistant", "content": response.content})
            tool_results = []

            for tool_use in tool_use_blocks:
                tool_name = tool_use.name
                if tool_name in TOOLS_MAP:
                    result = TOOLS_MAP[tool_name](db)
                    tool_results_data.append({"tool": tool_name, "result_summary": str(result)[:200]})
                else:
                    result = {"error": "Tool not available"}

                tool_results.append({
                    "type": "tool_result",
                    "tool_use_id": tool_use.id,
                    "content": json.dumps(result)
                })

            messages.append({"role": "user", "content": tool_results})

    except Exception as e:
        pass

    return _fallback_response(data.question, db)


def _fallback_response(question: str, db: Session) -> dict:
    q = question.lower()
    tool_calls = []

    if any(w in q for w in ["critical", "urgent", "unresolved"]):
        data = tool_get_critical_unresolved(db)
        tool_calls.append({"tool": "get_critical_unresolved", "result": data})
        answer = f"There are **{data['count']} critical unresolved tickets** in the system."
        if data["tickets"]:
            names = [f"{t['ticket_number']}: {t['title'][:50]}" for t in data["tickets"][:3]]
            answer += " Key tickets: " + "; ".join(names)
    elif any(w in q for w in ["department", "workload", "busy", "highest"]):
        data = tool_get_department_workload(db)
        tool_calls.append({"tool": "get_department_workload", "result": data})
        top = data.get("highest")
        if top:
            answer = f"**{top['department']}** has the highest workload with **{top['open']} open tickets**."
        else:
            answer = "No open tickets found in any department."
    elif any(w in q for w in ["sla", "breach", "deadline", "approaching"]):
        data = tool_get_sla_approaching(db)
        tool_calls.append({"tool": "get_sla_approaching", "result": data})
        answer = f"**{data['at_risk_count']} tickets** are approaching SLA deadline (within 4 hours). **{data['breached_count']} tickets** have already breached SLA."
    elif any(w in q for w in ["24 hour", "today", "recent", "last day"]):
        data = tool_get_last_24h(db)
        tool_calls.append({"tool": "get_last_24h", "result": data})
        answer = f"In the last 24 hours: **{data['new_tickets']} new tickets** received, **{data['resolved_tickets']} resolved**. Net change: {data['net_change']:+d} tickets."
    elif any(w in q for w in ["common", "frequent", "category", "type"]):
        data = tool_get_common_issues(db)
        tool_calls.append({"tool": "get_common_issues", "result": data})
        cats = data["categories"][:3]
        answer = "Most common issue categories: " + ", ".join(f"**{c['category']}** ({c['count']})" for c in cats)
    else:
        data = tool_get_last_24h(db)
        dept_data = tool_get_department_workload(db)
        answer = f"I can answer questions about tickets, SLA status, workload, and incidents. Try: 'Which critical tickets are unresolved?' or 'What happened today?'"

    return {
        "answer": answer,
        "tool_calls": tool_calls,
        "suggested_followups": SUGGESTED_QUESTIONS[:3],
        "source": "fallback"
    }
