"""Deterministic priority scoring engine for NexusOps."""
from dataclasses import dataclass
from typing import List
from database.models import Priority


@dataclass
class PriorityInput:
    business_impact: int      # 1-5
    urgency: int              # 1-5
    affected_users: int       # count
    is_security: bool
    financial_impact: float   # USD
    sla_hours_remaining: float  # hours (-ve = breached)
    department_criticality: int  # 1-5


@dataclass
class PriorityResult:
    score: float              # 0-100
    priority: Priority
    factors: List[dict]
    explanation: str
    recommended_action: str


def calculate_priority(inp: PriorityInput) -> PriorityResult:
    factors = []
    score = 0.0

    # Business impact (0-25 pts)
    impact_score = (inp.business_impact / 5) * 25
    score += impact_score
    factors.append({
        "name": "Business Impact",
        "value": inp.business_impact,
        "max": 5,
        "contribution": round(impact_score, 1),
        "weight": "25%"
    })

    # Urgency (0-20 pts)
    urgency_score = (inp.urgency / 5) * 20
    score += urgency_score
    factors.append({
        "name": "Urgency",
        "value": inp.urgency,
        "max": 5,
        "contribution": round(urgency_score, 1),
        "weight": "20%"
    })

    # Affected users (0-15 pts)
    if inp.affected_users >= 100:
        user_score = 15.0
    elif inp.affected_users >= 50:
        user_score = 12.0
    elif inp.affected_users >= 20:
        user_score = 9.0
    elif inp.affected_users >= 10:
        user_score = 6.0
    elif inp.affected_users >= 5:
        user_score = 4.0
    else:
        user_score = 2.0
    score += user_score
    factors.append({
        "name": "Affected Users",
        "value": inp.affected_users,
        "max": "100+",
        "contribution": round(user_score, 1),
        "weight": "15%"
    })

    # Security implication (0-15 pts)
    security_score = 15.0 if inp.is_security else 0.0
    score += security_score
    if inp.is_security:
        factors.append({
            "name": "Security Risk",
            "value": "Yes",
            "max": "Yes",
            "contribution": round(security_score, 1),
            "weight": "15%"
        })

    # SLA pressure (0-15 pts)
    if inp.sla_hours_remaining < 0:
        sla_score = 15.0
    elif inp.sla_hours_remaining < 1:
        sla_score = 12.0
    elif inp.sla_hours_remaining < 4:
        sla_score = 8.0
    elif inp.sla_hours_remaining < 8:
        sla_score = 4.0
    else:
        sla_score = 0.0
    score += sla_score
    factors.append({
        "name": "SLA Pressure",
        "value": f"{inp.sla_hours_remaining:.1f}h remaining",
        "max": "Breached",
        "contribution": round(sla_score, 1),
        "weight": "15%"
    })

    # Department criticality (0-10 pts)
    dept_score = (inp.department_criticality / 5) * 10
    score += dept_score
    factors.append({
        "name": "Department Criticality",
        "value": inp.department_criticality,
        "max": 5,
        "contribution": round(dept_score, 1),
        "weight": "10%"
    })

    # Determine priority category
    if score >= 85:
        priority = Priority.CRITICAL
        recommended_action = "Escalate immediately. Assign senior engineer. Notify management."
    elif score >= 65:
        priority = Priority.HIGH
        recommended_action = "Assign within 1 hour. Provide regular updates every 30 minutes."
    elif score >= 40:
        priority = Priority.MEDIUM
        recommended_action = "Assign by end of business day. Standard SLA applies."
    else:
        priority = Priority.LOW
        recommended_action = "Queue for next available agent. Standard processing applies."

    # Build explanation
    top_factors = sorted(factors, key=lambda f: f["contribution"], reverse=True)[:3]
    factor_names = [f["name"] for f in top_factors]
    explanation = (
        f"Priority score of {score:.1f}/100 driven primarily by "
        f"{', '.join(factor_names)}. "
        f"{'Security implications elevate this significantly. ' if inp.is_security else ''}"
        f"{'SLA deadline pressure requires immediate attention. ' if sla_score > 8 else ''}"
        f"{inp.affected_users} user(s) affected."
    )

    return PriorityResult(
        score=round(score, 1),
        priority=priority,
        factors=factors,
        explanation=explanation,
        recommended_action=recommended_action
    )
