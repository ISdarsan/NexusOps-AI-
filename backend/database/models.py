import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, Text,
    ForeignKey, Enum as SAEnum, JSON
)
from sqlalchemy.orm import relationship, DeclarativeBase
import enum


class Base(DeclarativeBase):
    pass


def gen_uuid():
    return str(uuid.uuid4())


class TicketStatus(str, enum.Enum):
    NEW = "NEW"
    TRIAGED = "TRIAGED"
    ASSIGNED = "ASSIGNED"
    IN_PROGRESS = "IN_PROGRESS"
    WAITING = "WAITING"
    RESOLVED = "RESOLVED"
    CLOSED = "CLOSED"


class Priority(str, enum.Enum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"


class UserRole(str, enum.Enum):
    ADMIN = "ADMIN"
    SUPPORT_MANAGER = "SUPPORT_MANAGER"
    SUPPORT_AGENT = "SUPPORT_AGENT"
    EXECUTIVE = "EXECUTIVE"


class IncidentStatus(str, enum.Enum):
    DETECTED = "DETECTED"
    INVESTIGATING = "INVESTIGATING"
    MITIGATING = "MITIGATING"
    RESOLVED = "RESOLVED"


class Department(Base):
    __tablename__ = "departments"
    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, nullable=False)
    code = Column(String, unique=True, nullable=False)
    criticality = Column(Integer, default=3)  # 1-5
    head_count = Column(Integer, default=10)
    created_at = Column(DateTime, default=datetime.utcnow)
    tickets = relationship("SupportTicket", back_populates="department")
    employees = relationship("Employee", back_populates="department")


class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=gen_uuid)
    email = Column(String, unique=True, nullable=False)
    name = Column(String, nullable=False)
    role = Column(SAEnum(UserRole), default=UserRole.SUPPORT_AGENT)
    department_id = Column(String, ForeignKey("departments.id"), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Employee(Base):
    __tablename__ = "employees"
    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, nullable=False)
    email = Column(String, unique=True)
    department_id = Column(String, ForeignKey("departments.id"))
    role_title = Column(String)
    skills = Column(JSON, default=list)
    max_concurrent_tickets = Column(Integer, default=5)
    is_available = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    department = relationship("Department", back_populates="employees")
    assignments = relationship("TicketAssignment", back_populates="employee")


class SupportTicket(Base):
    __tablename__ = "support_tickets"
    id = Column(String, primary_key=True, default=gen_uuid)
    ticket_number = Column(String, unique=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    status = Column(SAEnum(TicketStatus), default=TicketStatus.NEW)
    priority = Column(SAEnum(Priority), default=Priority.MEDIUM)
    priority_score = Column(Float, default=50.0)
    priority_override = Column(Boolean, default=False)
    priority_override_reason = Column(Text)
    department_id = Column(String, ForeignKey("departments.id"))
    requester_name = Column(String, nullable=False)
    requester_email = Column(String)
    category = Column(String)
    tags = Column(JSON, default=list)
    affected_users = Column(Integer, default=1)
    business_impact = Column(Integer, default=3)  # 1-5
    urgency = Column(Integer, default=3)  # 1-5
    is_security = Column(Boolean, default=False)
    financial_impact = Column(Float, default=0.0)
    sla_deadline = Column(DateTime)
    sla_breached = Column(Boolean, default=False)
    is_demo = Column(Boolean, default=False)
    incident_id = Column(String, ForeignKey("incidents.id"), nullable=True)
    ml_category = Column(String)
    ml_confidence = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    resolved_at = Column(DateTime)
    department = relationship("Department", back_populates="tickets")
    comments = relationship("TicketComment", back_populates="ticket", cascade="all, delete-orphan")
    history = relationship("TicketHistory", back_populates="ticket", cascade="all, delete-orphan")
    assignments = relationship("TicketAssignment", back_populates="ticket", cascade="all, delete-orphan")
    incident = relationship("Incident", back_populates="linked_tickets", foreign_keys=[incident_id])


class TicketComment(Base):
    __tablename__ = "ticket_comments"
    id = Column(String, primary_key=True, default=gen_uuid)
    ticket_id = Column(String, ForeignKey("support_tickets.id"))
    author_name = Column(String, nullable=False)
    author_role = Column(String)
    content = Column(Text, nullable=False)
    is_internal = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    ticket = relationship("SupportTicket", back_populates="comments")


class TicketHistory(Base):
    __tablename__ = "ticket_history"
    id = Column(String, primary_key=True, default=gen_uuid)
    ticket_id = Column(String, ForeignKey("support_tickets.id"))
    action = Column(String, nullable=False)
    old_value = Column(String)
    new_value = Column(String)
    changed_by = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    ticket = relationship("SupportTicket", back_populates="history")


class TicketAssignment(Base):
    __tablename__ = "ticket_assignments"
    id = Column(String, primary_key=True, default=gen_uuid)
    ticket_id = Column(String, ForeignKey("support_tickets.id"))
    employee_id = Column(String, ForeignKey("employees.id"))
    assigned_by = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    ticket = relationship("SupportTicket", back_populates="assignments")
    employee = relationship("Employee", back_populates="assignments")


class Incident(Base):
    __tablename__ = "incidents"
    id = Column(String, primary_key=True, default=gen_uuid)
    incident_number = Column(String, unique=True)
    title = Column(String, nullable=False)
    description = Column(Text)
    status = Column(SAEnum(IncidentStatus), default=IncidentStatus.DETECTED)
    severity = Column(SAEnum(Priority), default=Priority.HIGH)
    affected_departments = Column(JSON, default=list)
    root_cause = Column(Text)
    resolution_notes = Column(Text)
    response_team = Column(JSON, default=list)
    action_checklist = Column(JSON, default=list)
    timeline = Column(JSON, default=list)
    detected_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    linked_tickets = relationship("SupportTicket", back_populates="incident", foreign_keys=[SupportTicket.incident_id])


class SLAPolicy(Base):
    __tablename__ = "sla_policies"
    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, nullable=False)
    priority = Column(SAEnum(Priority), unique=True)
    response_hours = Column(Float, nullable=False)
    resolution_hours = Column(Float, nullable=False)
    escalation_hours = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)


class AgentExecution(Base):
    __tablename__ = "agent_executions"
    id = Column(String, primary_key=True, default=gen_uuid)
    agent_name = Column(String, nullable=False)
    ticket_id = Column(String, ForeignKey("support_tickets.id"), nullable=True)
    status = Column(String, default="running")  # running, completed, failed
    input_summary = Column(Text)
    output_summary = Column(Text)
    reasoning = Column(Text)
    tool_calls = Column(JSON, default=list)
    execution_time_ms = Column(Integer)
    error = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime)


class AiDecisionAudit(Base):
    __tablename__ = "ai_decision_audits"
    id = Column(String, primary_key=True, default=gen_uuid)
    agent_name = Column(String, nullable=False)
    ticket_id = Column(String, ForeignKey("support_tickets.id"), nullable=True)
    decision_type = Column(String)
    input_data = Column(JSON)
    decision = Column(Text)
    evidence = Column(JSON, default=list)
    confidence = Column(Float)
    human_approved = Column(Boolean)
    human_override = Column(Boolean, default=False)
    final_action = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)


class KnowledgeArticle(Base):
    __tablename__ = "knowledge_articles"
    id = Column(String, primary_key=True, default=gen_uuid)
    title = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    category = Column(String)
    tags = Column(JSON, default=list)
    solution_steps = Column(JSON, default=list)
    success_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)


class Notification(Base):
    __tablename__ = "notifications"
    id = Column(String, primary_key=True, default=gen_uuid)
    type = Column(String, nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text)
    ticket_id = Column(String)
    is_read = Column(Boolean, default=False)
    priority = Column(String, default="medium")
    created_at = Column(DateTime, default=datetime.utcnow)
