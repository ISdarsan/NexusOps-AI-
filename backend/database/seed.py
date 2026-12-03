"""Seed realistic synthetic enterprise data for NexusOps demo."""
import uuid
import random
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from database.models import (
    Department, User, Employee, SupportTicket, TicketComment,
    TicketHistory, TicketAssignment, Incident, SLAPolicy,
    KnowledgeArticle, Notification, TicketStatus, Priority, UserRole, IncidentStatus
)


def gen_uuid():
    return str(uuid.uuid4())


def seed_database(db: Session):
    # Check if already seeded
    if db.query(Department).count() > 0:
        return

    print("Seeding NexusOps database...")

    # --- SLA Policies ---
    sla_policies = [
        SLAPolicy(id=gen_uuid(), name="Critical SLA", priority=Priority.CRITICAL,
                  response_hours=1, resolution_hours=4, escalation_hours=2),
        SLAPolicy(id=gen_uuid(), name="High SLA", priority=Priority.HIGH,
                  response_hours=4, resolution_hours=8, escalation_hours=6),
        SLAPolicy(id=gen_uuid(), name="Medium SLA", priority=Priority.MEDIUM,
                  response_hours=8, resolution_hours=24, escalation_hours=16),
        SLAPolicy(id=gen_uuid(), name="Low SLA", priority=Priority.LOW,
                  response_hours=24, resolution_hours=72, escalation_hours=48),
    ]
    db.add_all(sla_policies)

    # --- Departments ---
    dept_data = [
        ("Infrastructure", "INFRA", 5, 45),
        ("Finance", "FIN", 4, 30),
        ("Human Resources", "HR", 3, 20),
        ("Sales", "SALES", 4, 60),
        ("Operations", "OPS", 5, 40),
        ("IT Security", "SEC", 5, 15),
        ("Customer Success", "CS", 4, 35),
        ("Product Engineering", "ENG", 4, 50),
    ]
    departments = {}
    for name, code, criticality, headcount in dept_data:
        d = Department(id=gen_uuid(), name=name, code=code, criticality=criticality, head_count=headcount)
        departments[code] = d
        db.add(d)

    # --- Employees ---
    employee_data = [
        ("Alex Chen", "alex.chen@nexus.corp", "INFRA", "Infrastructure Lead", ["networking", "linux", "cloud"], True),
        ("Maria Santos", "maria.santos@nexus.corp", "INFRA", "DevOps Engineer", ["docker", "kubernetes", "ci-cd"], True),
        ("James Wilson", "james.wilson@nexus.corp", "SEC", "Security Analyst", ["security", "compliance", "firewall"], True),
        ("Priya Patel", "priya.patel@nexus.corp", "ENG", "Backend Engineer", ["python", "api", "databases"], True),
        ("David Kim", "david.kim@nexus.corp", "INFRA", "Network Engineer", ["networking", "vpn", "routing"], False),
        ("Sarah Johnson", "sarah.johnson@nexus.corp", "CS", "Support Specialist", ["customer-support", "crm"], True),
        ("Michael Brown", "michael.brown@nexus.corp", "FIN", "Finance Analyst", ["finance", "reporting", "erp"], True),
        ("Emma Davis", "emma.davis@nexus.corp", "HR", "HR Systems Admin", ["hr-systems", "payroll"], True),
        ("Carlos Martinez", "carlos.martinez@nexus.corp", "OPS", "Operations Manager", ["operations", "logistics"], True),
        ("Lisa Zhang", "lisa.zhang@nexus.corp", "ENG", "Frontend Engineer", ["react", "typescript", "ui"], True),
    ]
    employees = {}
    for name, email, dept_code, role_title, skills, available in employee_data:
        e = Employee(
            id=gen_uuid(), name=name, email=email,
            department_id=departments[dept_code].id,
            role_title=role_title, skills=skills,
            is_available=available, max_concurrent_tickets=5
        )
        employees[email] = e
        db.add(e)

    # --- Users ---
    user_data = [
        ("admin@nexus.corp", "System Admin", UserRole.ADMIN),
        ("manager@nexus.corp", "Sarah Mitchell", UserRole.SUPPORT_MANAGER),
        ("agent1@nexus.corp", "Alex Chen", UserRole.SUPPORT_AGENT),
        ("executive@nexus.corp", "Robert Hayes", UserRole.EXECUTIVE),
    ]
    for email, name, role in user_data:
        u = User(id=gen_uuid(), email=email, name=name, role=role)
        db.add(u)

    # --- Knowledge Articles ---
    kb_articles = [
        KnowledgeArticle(
            id=gen_uuid(), title="VPN Connectivity Troubleshooting",
            content="Step-by-step guide to diagnose and fix VPN connection issues.",
            category="Infrastructure", tags=["vpn", "networking", "connectivity"],
            solution_steps=["Check VPN client version", "Verify credentials", "Test DNS resolution", "Contact IT if persists"],
            success_count=47
        ),
        KnowledgeArticle(
            id=gen_uuid(), title="ERP System Access Issues",
            content="Guide for resolving ERP login and access problems.",
            category="Finance", tags=["erp", "access", "login"],
            solution_steps=["Clear browser cache", "Reset password", "Check account status", "Verify MFA"],
            success_count=31
        ),
        KnowledgeArticle(
            id=gen_uuid(), title="Email Service Outage Response",
            content="Procedures for handling email service disruptions.",
            category="Infrastructure", tags=["email", "outage", "communication"],
            solution_steps=["Check mail server status", "Verify DNS records", "Review mail logs", "Failover to backup"],
            success_count=23
        ),
        KnowledgeArticle(
            id=gen_uuid(), title="Database Connection Pool Exhaustion",
            content="Diagnosis and resolution of database connection pool issues.",
            category="Infrastructure", tags=["database", "performance", "connections"],
            solution_steps=["Check connection count", "Identify long-running queries", "Increase pool size", "Kill idle connections"],
            success_count=15
        ),
    ]
    db.add_all(kb_articles)
    db.flush()

    # --- Create the DEMO INCIDENT SCENARIO ---
    # Multiple departments reporting shared infrastructure failure
    incident_id = gen_uuid()
    demo_incident = Incident(
        id=incident_id,
        incident_number="INC-2024-001",
        title="Critical Internal Network Storage Outage",
        description="Multiple departments reporting inability to access internal file servers, shared storage, and application databases. Root cause suspected to be network-layer failure in primary data center.",
        status=IncidentStatus.INVESTIGATING,
        severity=Priority.CRITICAL,
        affected_departments=["Infrastructure", "Finance", "HR", "Sales", "Operations"],
        root_cause="Network switch failure in rack B-12 causing cascading storage inaccessibility",
        response_team=["Alex Chen", "Maria Santos", "James Wilson"],
        action_checklist=[
            {"task": "Identify failed switch", "done": True},
            {"task": "Reroute traffic to backup switch", "done": True},
            {"task": "Restore file server access", "done": False},
            {"task": "Notify all affected teams", "done": False},
            {"task": "Post-incident review", "done": False},
        ],
        timeline=[
            {"time": (datetime.utcnow() - timedelta(hours=3)).isoformat(), "event": "First report received from Finance team"},
            {"time": (datetime.utcnow() - timedelta(hours=2, minutes=45)).isoformat(), "event": "NexusOps incident correlation triggered"},
            {"time": (datetime.utcnow() - timedelta(hours=2, minutes=30)).isoformat(), "event": "Infrastructure team engaged"},
            {"time": (datetime.utcnow() - timedelta(hours=2)).isoformat(), "event": "Root cause identified: network switch B-12"},
            {"time": (datetime.utcnow() - timedelta(hours=1, minutes=30)).isoformat(), "event": "Backup routing activated"},
        ],
        detected_at=datetime.utcnow() - timedelta(hours=3)
    )
    db.add(demo_incident)

    # --- Tickets for demo incident ---
    now = datetime.utcnow()
    demo_tickets = [
        {
            "title": "Cannot access internal file server - Finance applications down",
            "description": "Our entire finance team is unable to access the internal file server. ERP application is showing database connection errors. Payroll processing is at risk as we have a deadline in 2 hours.",
            "dept": "FIN", "requester": "Michael Brown", "email": "mbrown@nexus.corp",
            "status": TicketStatus.IN_PROGRESS, "priority": Priority.CRITICAL,
            "score": 95.0, "affected": 30, "impact": 5, "urgency": 5,
            "hours_ago": 3, "category": "Infrastructure", "is_demo": True,
            "incident_id": incident_id,
        },
        {
            "title": "HR system inaccessible - shared storage unavailable",
            "description": "HR management system is completely unavailable. We cannot process today's new employee onboarding. Shared document storage is returning connection refused errors.",
            "dept": "HR", "requester": "Emma Davis", "email": "edavis@nexus.corp",
            "status": TicketStatus.ASSIGNED, "priority": Priority.CRITICAL,
            "score": 91.0, "affected": 20, "impact": 4, "urgency": 5,
            "hours_ago": 2.8, "category": "Infrastructure", "is_demo": True,
            "incident_id": incident_id,
        },
        {
            "title": "Sales CRM database connection failing intermittently",
            "description": "Sales team unable to access customer database. CRM is throwing SQL connection errors every 2-3 minutes. Active deals at risk. Customer calls on hold.",
            "dept": "SALES", "requester": "Carlos Martinez", "email": "cmart@nexus.corp",
            "status": TicketStatus.TRIAGED, "priority": Priority.HIGH,
            "score": 87.0, "affected": 60, "impact": 5, "urgency": 4,
            "hours_ago": 2.5, "category": "Infrastructure", "is_demo": True,
            "incident_id": incident_id,
        },
        {
            "title": "Operations: Shared storage completely inaccessible",
            "description": "All shared network drives are inaccessible from operations floor. Can't access critical logistics documentation, delivery manifests, or warehouse management system.",
            "dept": "OPS", "requester": "Carlos Martinez", "email": "cmart@nexus.corp",
            "status": TicketStatus.TRIAGED, "priority": Priority.HIGH,
            "score": 85.0, "affected": 40, "impact": 4, "urgency": 4,
            "hours_ago": 2.2, "category": "Infrastructure", "is_demo": True,
            "incident_id": incident_id,
        },
    ]

    ticket_numbers_used = set()
    all_tickets = []

    def make_ticket_number():
        while True:
            n = f"TKT-{random.randint(10000, 99999)}"
            if n not in ticket_numbers_used:
                ticket_numbers_used.add(n)
                return n

    for t in demo_tickets:
        sla_hours = 4 if t["priority"] == Priority.CRITICAL else 8
        created = now - timedelta(hours=t["hours_ago"])
        ticket = SupportTicket(
            id=gen_uuid(),
            ticket_number=make_ticket_number(),
            title=t["title"], description=t["description"],
            status=t["status"], priority=t["priority"],
            priority_score=t["score"],
            department_id=departments[t["dept"]].id,
            requester_name=t["requester"], requester_email=t["email"],
            category=t["category"], affected_users=t["affected"],
            business_impact=t["impact"], urgency=t["urgency"],
            is_demo=True, incident_id=t.get("incident_id"),
            sla_deadline=created + timedelta(hours=sla_hours),
            sla_breached=(created + timedelta(hours=sla_hours)) < now,
            created_at=created, updated_at=created,
        )
        db.add(ticket)
        all_tickets.append(ticket)
        db.flush()

        # Add history
        db.add(TicketHistory(
            id=gen_uuid(), ticket_id=ticket.id,
            action="created", new_value=t["status"].value,
            changed_by="System", created_at=created
        ))

    # --- Historical tickets (non-demo) ---
    historical_data = [
        ("VPN connectivity issue for remote workers", "Multiple remote users unable to connect via VPN. Authentication failing with error code 691.", "INFRA", "Remote Worker", "rworker@nexus.corp", TicketStatus.RESOLVED, Priority.HIGH, 72.0, 8, 4, 4, 48, "Network", False),
        ("Laptop performance degradation post-update", "Following the latest Windows update, several machines running at 100% CPU. Applications freezing.", "ENG", "Dev Team Lead", "devlead@nexus.corp", TicketStatus.RESOLVED, Priority.MEDIUM, 55.0, 12, 3, 3, 24, "Hardware", False),
        ("Email delivery delays over 4 hours", "Outgoing emails taking 4+ hours to deliver. Clients reporting not receiving confirmations.", "CS", "Account Manager", "acct@nexus.corp", TicketStatus.RESOLVED, Priority.HIGH, 76.0, 35, 4, 4, 36, "Email", False),
        ("Payroll system login failures", "Payroll team unable to log into the payroll management system. LDAP authentication errors.", "HR", "HR Manager", "hr@nexus.corp", TicketStatus.RESOLVED, Priority.CRITICAL, 92.0, 5, 5, 5, 72, "Authentication", False),
        ("Application server 502 bad gateway", "Production application returning 502 errors intermittently. 20% error rate on API calls.", "ENG", "Product Manager", "pm@nexus.corp", TicketStatus.RESOLVED, Priority.CRITICAL, 93.0, 200, 5, 5, 48, "Infrastructure", False),
        ("New employee equipment request", "Need laptop and peripherals for 3 new joiners starting Monday.", "HR", "HR Coordinator", "hrcoord@nexus.corp", TicketStatus.CLOSED, Priority.LOW, 25.0, 3, 2, 2, 120, "Equipment", False),
        ("Microsoft Teams screen sharing not working", "Cannot share screen in Teams meetings. Issue affecting 5 users in the marketing office.", "OPS", "Marketing Lead", "mktg@nexus.corp", TicketStatus.RESOLVED, Priority.MEDIUM, 48.0, 5, 3, 3, 24, "Collaboration", False),
        ("Database query performance degradation", "Main reporting database running queries 10x slower than baseline. BI dashboards timing out.", "FIN", "Finance Director", "fin.dir@nexus.corp", TicketStatus.RESOLVED, Priority.HIGH, 81.0, 20, 4, 4, 48, "Database", False),
        ("SSL certificate expiry warning", "Production API certificate expires in 7 days. Auto-renewal failed.", "SEC", "Security Team", "sec@nexus.corp", TicketStatus.ASSIGNED, Priority.CRITICAL, 88.0, 1000, 5, 4, 24, "Security", False),
        ("Cannot access SharePoint documents", "Unable to open SharePoint documents. Getting permissions errors.", "SALES", "Sales Rep", "srep@nexus.corp", TicketStatus.IN_PROGRESS, Priority.MEDIUM, 51.0, 8, 3, 3, 24, "Access", False),
        ("Printer drivers not installing on new machines", "New laptops cannot connect to department printers. Driver installation fails.", "HR", "Office Manager", "offmgr@nexus.corp", TicketStatus.RESOLVED, Priority.LOW, 22.0, 4, 2, 2, 72, "Hardware", False),
        ("Zoom audio issues during all-hands", "Zoom audio dropping for 30% of attendees during weekly all-hands meetings.", "CS", "IT Support", "it@nexus.corp", TicketStatus.RESOLVED, Priority.MEDIUM, 43.0, 150, 3, 3, 8, "Collaboration", False),
        ("Password reset not sending emails", "Users reporting password reset emails not arriving. Multiple departments affected.", "INFRA", "Help Desk", "helpdesk@nexus.corp", TicketStatus.IN_PROGRESS, Priority.HIGH, 78.0, 45, 4, 4, 8, "Authentication", False),
        ("Backup job failing for 3 consecutive nights", "Nightly database backup failing silently. 3 days of backups missing.", "INFRA", "DBA", "dba@nexus.corp", TicketStatus.ASSIGNED, Priority.CRITICAL, 90.0, 1, 5, 4, 12, "Database", False),
        ("CRM data export corrupted", "Monthly customer data export producing malformed CSV files.", "SALES", "Sales Director", "salesdir@nexus.corp", TicketStatus.TRIAGED, Priority.HIGH, 72.0, 5, 4, 3, 16, "Data", False),
        ("Security alert: unusual login attempts", "WAF detecting brute-force login attempts from 3 suspicious IPs.", "SEC", "Security Analyst", "secanalyst@nexus.corp", TicketStatus.IN_PROGRESS, Priority.CRITICAL, 96.0, 1, 5, 5, 4, "Security", True),
        ("Mobile app crashing on iOS 17", "iOS app crashes immediately on launch for users on iOS 17.2+. 200+ affected.", "ENG", "Mobile Lead", "mobile@nexus.corp", TicketStatus.IN_PROGRESS, Priority.HIGH, 83.0, 200, 4, 5, 8, "Mobile", False),
        ("License renewal needed for design software", "Adobe licenses expiring in 14 days. 15 designers affected.", "ENG", "Design Lead", "design@nexus.corp", TicketStatus.NEW, Priority.MEDIUM, 45.0, 15, 3, 3, 72, "Licensing", False),
        ("API rate limiting causing integration failures", "Third-party payment API returning 429 errors. Order processing affected.", "FIN", "Platform Eng", "plateng@nexus.corp", TicketStatus.IN_PROGRESS, Priority.HIGH, 82.0, 500, 5, 4, 8, "Integration", False),
        ("New employee can't access any systems", "Day-1 employee has no access to any internal systems. AD account issue.", "HR", "HR Admin", "hradmin@nexus.corp", TicketStatus.ASSIGNED, Priority.MEDIUM, 55.0, 1, 3, 4, 24, "Access", False),
    ]

    employee_list = list(employees.values())
    for idx, (title, desc, dept, req_name, req_email, status, priority, score, affected, impact, urgency, resolved_hours_ago, category, is_security) in enumerate(historical_data):
        hours_created = random.randint(1, 168)
        created = now - timedelta(hours=hours_created)
        resolved_at = None
        if status in (TicketStatus.RESOLVED, TicketStatus.CLOSED):
            resolved_at = created + timedelta(hours=random.randint(1, min(resolved_hours_ago, hours_created)))

        sla_hours_map = {Priority.CRITICAL: 4, Priority.HIGH: 8, Priority.MEDIUM: 24, Priority.LOW: 72}
        sla_hours = sla_hours_map[priority]
        sla_deadline = created + timedelta(hours=sla_hours)

        ticket = SupportTicket(
            id=gen_uuid(),
            ticket_number=make_ticket_number(),
            title=title, description=desc,
            status=status, priority=priority, priority_score=score,
            department_id=departments[dept].id,
            requester_name=req_name, requester_email=req_email,
            category=category, affected_users=affected,
            business_impact=impact, urgency=urgency,
            is_security=is_security, is_demo=False,
            sla_deadline=sla_deadline,
            sla_breached=sla_deadline < now and status not in (TicketStatus.RESOLVED, TicketStatus.CLOSED),
            created_at=created, updated_at=created + timedelta(hours=random.randint(0, 2)),
            resolved_at=resolved_at,
            ml_category=category, ml_confidence=round(random.uniform(0.72, 0.98), 2),
        )
        db.add(ticket)
        all_tickets.append(ticket)
        db.flush()

        # Assign some tickets
        if status in (TicketStatus.ASSIGNED, TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED, TicketStatus.CLOSED):
            agent = random.choice(employee_list)
            db.add(TicketAssignment(
                id=gen_uuid(), ticket_id=ticket.id,
                employee_id=agent.id, assigned_by="System",
                created_at=created + timedelta(minutes=random.randint(5, 60))
            ))

        # Add a comment to some tickets
        if random.random() > 0.5:
            db.add(TicketComment(
                id=gen_uuid(), ticket_id=ticket.id,
                author_name="Support Team", author_role="Support Agent",
                content=f"Issue acknowledged. Investigating the root cause. Will update in 30 minutes.",
                is_internal=False,
                created_at=created + timedelta(minutes=random.randint(10, 90))
            ))

    # --- Notifications ---
    notifications = [
        Notification(id=gen_uuid(), type="SLA_BREACH", title="SLA Breach Detected",
                     message="Finance ticket TKT-critical has breached SLA deadline", priority="critical",
                     created_at=now - timedelta(minutes=15)),
        Notification(id=gen_uuid(), type="INCIDENT_DETECTED", title="Major Incident Detected",
                     message="NexusOps detected a potential infrastructure incident across 4 departments",
                     priority="critical", created_at=now - timedelta(hours=2, minutes=45)),
        Notification(id=gen_uuid(), type="AGENT_COMPLETE", title="Triage Agent Complete",
                     message="AI triage completed for 3 new tickets in the last hour",
                     priority="medium", created_at=now - timedelta(hours=1)),
        Notification(id=gen_uuid(), type="SLA_RISK", title="SLA Risk Warning",
                     message="2 tickets approaching SLA deadline within 2 hours",
                     priority="high", created_at=now - timedelta(minutes=30)),
    ]
    db.add_all(notifications)

    db.commit()
    print(f"Seeded: {len(all_tickets)} tickets, {len(departments)} departments, {len(employees)} employees")
