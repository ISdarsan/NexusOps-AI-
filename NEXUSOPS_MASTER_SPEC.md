# NEXUSOPS AI — MASTER PRODUCT & EXECUTION SPECIFICATION

## AUTONOMOUS ENTERPRISE SERVICE INTELLIGENCE PLATFORM

You are Claude Code operating as an autonomous senior product engineering team.

Your responsibilities include:
- Principal Software Architect
- Senior Full-Stack Engineer
- Agentic AI Engineer
- Machine Learning Engineer
- Enterprise Product Designer
- Database Engineer
- QA Engineer

Your task is to complete an original, functional, premium enterprise SaaS application named NEXUSOPS AI.

IMPORTANT:
Build the actual application inside the current working directory. Do not merely describe an implementation plan.

The project is starting from scratch or may contain partially generated files from a previous execution. Inspect and reuse useful existing work.

The hard submission deadline is 12:00 PM today.

Optimize for a complete, impressive and demonstrable product rather than attempting to finish every optional feature.

---

# 1. PRODUCT VISION

NexusOps AI is an intelligent enterprise support operations platform.

Large companies receive thousands of service requests from employees, customers and different departments.

Their support teams struggle with:
- Understanding request urgency.
- Prioritizing incidents.
- Detecting related problems.
- Assigning the correct employees.
- Meeting service-level agreements.
- Tracking unresolved requests.
- Identifying recurring failures.
- Understanding operational performance.
- Predicting future workload.
- Making decisions from actual company data.

NexusOps transforms reactive support management into proactive, AI-assisted and simulation-driven enterprise operations.

Its key differentiators:

1. Multi-agent AI orchestration.
2. Intelligent request prioritization.
3. Machine learning intelligence.
4. Incident swarm detection.
5. Autonomous resolution assistance.
6. Natural-language business intelligence.
7. MiroFish-inspired multi-agent simulation.
8. Enterprise digital twin.
9. Predictive operational insights.
10. Explainable and auditable AI decisions.

The application must feel like an original enterprise product, not a generic AI-generated dashboard.

---

# 2. ENVIRONMENT AND SKILL INSPECTION

Before implementation:

1. Inspect the current working directory.
2. Inspect all existing source files.
3. Identify incomplete files and existing dependencies.
4. Inspect available Claude Code skills.
5. Read relevant skill instructions.
6. Use UI UX Pro Max for design decisions.
7. Use relevant frontend design and animation skills.
8. Use Anthropic API skills for API integration and tool use.
9. Reuse useful existing work.
10. Do not blindly regenerate the entire project.

Use skills where they provide real value.

Avoid spending excessive time inspecting unrelated skills.

If the current project is partially implemented, repair and extend it.

---

# 3. TECHNOLOGY ARCHITECTURE

Frontend:
- React
- Vite
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion
- Recharts
- Lucide icons

Backend:
- Python
- FastAPI
- Pydantic
- SQLAlchemy

Database:
- Supabase PostgreSQL when configured.
- SQLite fallback for immediate local execution.
- Maintain database portability.

AI:
- Anthropic Claude API.
- Official Anthropic SDK.
- Structured responses.
- Tool use.
- Backend-only API access.

Machine Learning:
- scikit-learn
- pandas
- numpy
- TF-IDF
- Logistic Regression
- Isolation Forest
- cosine similarity

Simulation:
- Python simulation engine.
- Multiple simulated agents.
- Configurable scenarios.
- Deterministic numerical calculations.
- Claude-generated scenario interpretations.

Use a modular monolith architecture.

Do not introduce unnecessary microservices, Kubernetes or complicated infrastructure.

---

# 4. ORIGINAL PRODUCT DESIGN

Create a distinctive visual identity for NexusOps.

The product should look like a premium enterprise operations command platform.

Design direction:
- Deep charcoal and midnight backgrounds.
- Restrained cyan, blue and violet accents.
- High-quality typography.
- Carefully structured information density.
- Sophisticated data visualization.
- Smooth purposeful transitions.
- Responsive layouts.
- Consistent spacing and design tokens.

Avoid:
- Generic AI landing pages.
- Excessive gradients.
- Unnecessary glassmorphism.
- Repetitive KPI cards.
- Fake live data.
- Decorative agent animations without backend execution.
- Nonfunctional buttons.

Create reusable components and a consistent design system.

Primary navigation:

1. Command Center
2. Live Requests
3. Incident Intelligence
4. Agent Observatory
5. Resolution Center
6. Ask Nexus
7. Simulation Lab
8. Digital Twin
9. Workforce
10. Crisis Room
11. Decision Lab
12. Audit & Trust
13. Settings

---

# 5. EXECUTIVE COMMAND CENTER

Create a real operational dashboard.

Show:
- Total requests.
- Open requests.
- Critical requests.
- Unassigned requests.
- SLA breaches.
- SLA risk.
- Average resolution time.
- Department workload.
- Priority distribution.
- Incoming request trends.
- Recent incidents.
- Team workload.

Add OPERATIONS PULSE.

Generate intelligent operational summaries using actual database information.

Example:

"Infrastructure requests are increasing. Multiple departments are reporting connectivity issues. One incident may be affecting several internal services."

Every metric and analytical statement must be supported by actual data.

---

# 6. SUPPORT REQUEST MANAGEMENT

Implement complete ticket workflows.

Features:
- Create requests.
- Edit requests.
- Assign employees.
- Reassign requests.
- Add comments.
- Add attachments if feasible.
- Filter and search.
- Categorize requests.
- Set priorities.
- View ticket history.
- Track deadlines.
- Reopen requests.
- Record resolution notes.

Lifecycle:

NEW → TRIAGED → ASSIGNED → IN_PROGRESS → WAITING → RESOLVED → CLOSED

Record important changes in the database.

---

# 7. MULTI-AGENT AI ORCHESTRATION

Build genuine specialized agents coordinated by an orchestrator.

AGENT 1 — ORCHESTRATOR

Responsibilities:
- Receive incoming requests.
- Determine which agents are required.
- Invoke controlled tools.
- Coordinate agent results.
- Update application state through approved backend functions.

AGENT 2 — TRIAGE

Responsibilities:
- Understand request descriptions.
- Identify category.
- Assess urgency.
- Assess business impact.
- Recommend priority.
- Explain its decision.

AGENT 3 — INVESTIGATION

Responsibilities:
- Search historical incidents.
- Retrieve previous resolutions.
- Identify similar requests.
- Suggest possible root causes.
- Provide supporting evidence.

AGENT 4 — RESOLUTION

Responsibilities:
- Recommend troubleshooting steps.
- Suggest known fixes.
- Create resolution plans.
- Request approval for sensitive operations.

AGENT 5 — SLA WATCHDOG

Responsibilities:
- Monitor deadlines.
- Detect approaching SLA breaches.
- Recommend escalation.
- Identify overdue requests.

AGENT 6 — BUSINESS INTELLIGENCE

Responsibilities:
- Answer management questions.
- Retrieve database-backed metrics.
- Analyze operational trends.
- Generate evidence-backed insights.

AGENT REQUIREMENTS:

- Defined responsibilities.
- Typed inputs and outputs.
- Controlled tool execution.
- Execution status.
- Error handling.
- Tool call history.
- Execution timestamps.
- Concise reasoning summaries.
- Evidence references.

Agents must perform real backend operations.

Do not create separate fake chatbot personalities.

Do not expose hidden chain-of-thought. Store concise decision explanations and supporting evidence.

---

# 8. INTELLIGENT PRIORITY ENGINE

Implement deterministic priority scoring.

Inputs:
- Business impact.
- Urgency.
- Affected user count.
- Financial implications.
- Security implications.
- Department criticality.
- SLA time remaining.

Outputs:
- Score.
- Priority.
- Contributing factors.
- Explanation.
- Recommended action.

Priority levels:
- CRITICAL
- HIGH
- MEDIUM
- LOW

Allow authorized human overrides.

Preserve original recommendations and final decisions.

Do not let an LLM silently override deterministic scoring.

---

# 9. INCIDENT SWARM INTELLIGENCE

Detect multiple requests potentially caused by a common problem.

Example:

- Finance cannot access an internal server.
- HR reports portal downtime.
- Sales reports database connection failures.
- Operations reports shared storage issues.

The system should:

1. Analyze ticket descriptions.
2. Calculate semantic or TF-IDF similarity.
3. Identify potential common incidents.
4. Group related tickets as suggestions.
5. Identify affected departments.
6. Calculate combined business impact.
7. Create parent incidents after confirmation.
8. Maintain linked child tickets.

Display similarity scores and supporting evidence.

Never automatically merge unrelated incidents.

---

# 10. MACHINE LEARNING ENGINE

Implement lightweight, actual ML.

Create a reproducible synthetic support dataset of approximately 1,000 records if feasible.

Fields:
- Ticket description.
- Department.
- Category.
- Urgency.
- Business impact.
- Sentiment.
- Resolution time.
- SLA outcome.
- Incident group.

MODEL A — TICKET CLASSIFICATION

- TF-IDF.
- Logistic Regression.
- Predict request category.
- Return model confidence.

MODEL B — ANOMALY DETECTION

- Isolation Forest.
- Analyze ticket volume by department/category/time.
- Detect unusual increases.
- Generate anomaly alerts.

MODEL C — INCIDENT SIMILARITY

- TF-IDF vectors.
- Cosine similarity.
- Identify related requests.
- Use Sentence Transformers only if practical.

MODEL D — RESOLUTION TIME

- Use a lightweight regression model only if suitable historical records are available.
- Otherwise use transparent historical averages.

Provide:
- Training script.
- Prediction service.
- Model artifacts.
- Evaluation metrics.
- Test/train separation.

Do not fabricate accuracy.

Synthetic data must be clearly identified.

Keep the application functional when optional ML dependencies are unavailable.

---

# 11. ASK NEXUS — NATURAL-LANGUAGE BUSINESS INTELLIGENCE

Build an advanced conversational analytics interface.

Managers can ask:

- Which critical requests are unresolved?
- Which department has the highest workload?
- Which requests are approaching SLA breach?
- Which employee has the most pending requests?
- What are the recurring incidents?
- What happened in the last 24 hours?
- What could happen if workload increases tomorrow?

The AI must use controlled backend query tools.

Never allow arbitrary model-generated SQL to execute directly.

Responses should include:
- Answer.
- Actual supporting records.
- Counts.
- Time period.
- Evidence.
- Suggested follow-up questions.

Never invent business statistics.

---

# 12. MIROFISH-INSPIRED MULTI-AGENT SIMULATION

REFERENCE:

https://github.com/666ghj/MiroFish

Study its documented concepts:

- Multi-agent simulations.
- Agent personas.
- Agent memory.
- Knowledge graph relationships.
- Parallel scenarios.
- Simulation reports.
- Emergent agent interactions.

IMPORTANT:

Do NOT clone MiroFish.

Do NOT install or integrate the entire MiroFish repository.

Do NOT introduce its complete GraphRAG, OASIS and Zep Cloud infrastructure into this two-hour project.

Do NOT copy source code without reviewing its AGPL-3.0 license and obligations.

Implement an original, lightweight simulation engine inspired by these concepts.

Create a module named:

NEXUSOPS SIMULATION LAB

Its purpose is to let managers simulate future support operations and explore potential outcomes before making real decisions.

SIMULATION COMPONENT A — AGENT PERSONAS

Create simulated agents representing:
- Support employees.
- Department managers.
- Customers/requesters.
- IT specialists.
- Infrastructure teams.

Each simulated agent has:
- Department.
- Skills.
- Workload.
- Availability.
- Response characteristics.
- Relevant historical context.

These are simulation entities, not real autonomous employees.

SIMULATION COMPONENT B — AGENT MEMORY

Maintain lightweight contextual memory for each simulated agent.

Remember:
- Previously assigned issues.
- Simulated resolutions.
- Department context.
- Relevant incidents.
- Workload changes.

Use stored structured state rather than unnecessary complex memory infrastructure.

SIMULATION COMPONENT C — SCENARIO BUILDER

Allow managers to configure:

- Incoming ticket volume.
- Department.
- Incident severity.
- Available employees.
- Employee capacity.
- SLA policies.
- Priority distribution.
- Scenario duration.

SIMULATION COMPONENT D — PARALLEL SCENARIOS

Allow comparison of different strategies.

Example:

Scenario A:
Current support staffing.

Scenario B:
Two additional infrastructure employees.

Scenario C:
Critical requests receive dedicated support.

Compare:
- Expected queue size.
- Estimated workload.
- Potential SLA breaches.
- Resolution capacity.
- Department impact.

SIMULATION COMPONENT E — INTERACTIVE SIMULATION

Display:
- Simulated request arrivals.
- Agent assignment.
- Queue changes.
- Incident propagation.
- Workload changes.
- Simulated resolution events.

SIMULATION COMPONENT F — SIMULATION REPORT

Claude should summarize:
- Scenario assumptions.
- Key outcomes.
- Risks.
- Strategy comparisons.
- Recommendations.

All numerical calculations must come from the deterministic simulation engine.

Clearly label all outputs as simulated scenarios, not guaranteed real-world predictions.

---

# 13. ENTERPRISE DIGITAL TWIN

Create a simplified visual representation of company operations.

Represent:
- Departments.
- Internal services.
- Employee teams.
- Service dependencies.
- Incidents.
- Affected departments.

Display possible incident impact propagation.

Use a graph visualization library if practical.

The digital twin should be interactive and based on stored dependency data.

Do not claim live infrastructure monitoring unless an actual monitoring integration exists.

---

# 14. AUTONOMOUS RESOLUTION CENTER

Build:

- AI troubleshooting recommendations.
- Historical solution retrieval.
- Step-by-step resolution plans.
- Knowledge-base search.
- Human approval.
- Resolution verification.
- Success/failure recording.

Sensitive operations must require explicit human approval.

Do not execute destructive actions.

---

# 15. SLA WATCHDOG

Implement:

- SLA policies.
- Deadline calculations.
- Warning thresholds.
- Breach detection.
- Escalation recommendations.
- SLA compliance reporting.

Use deterministic calculations.

---

# 16. WORKFORCE OPTIMIZER

Recommend employees using:
- Skills.
- Availability.
- Current workload.
- Department.
- Ticket severity.

Display why an employee is recommended.

Allow managers to approve assignments.

---

# 17. DECISION LAB

Build what-if simulations.

Example:

"What if we add two employees to infrastructure support?"

Compare:
- Current capacity.
- New capacity.
- Expected workload.
- Queue size.
- SLA implications.

Allow comparison of multiple scenarios.

Never change production tickets when running simulations.

---

# 18. CRISIS ROOM

Create a coordinated workspace for major incidents.

Features:
- Parent incident.
- Affected departments.
- Linked tickets.
- Response team.
- Action checklist.
- Shared timeline.
- Status updates.
- Recovery notes.

---

# 19. TRUST AND AUDITABILITY

Create AI decision records.

Record:
- Agent.
- Ticket or incident reference.
- Input summary.
- Decision.
- Evidence.
- Tool calls.
- Output.
- Timestamp.
- Confidence if available.
- Approval status.
- Final action.

Managers must be able to understand why an AI recommendation was made.

Add manual overrides.

---

# 20. DATABASE DESIGN

Create appropriate normalized tables for:

- users
- departments
- employees
- employee_skills
- support_tickets
- ticket_comments
- ticket_history
- ticket_assignments
- incidents
- incident_ticket_links
- sla_policies
- agent_executions
- agent_tool_calls
- ai_decision_audits
- knowledge_articles
- resolution_records
- notifications
- service_dependencies
- simulation_scenarios
- simulation_agents
- simulation_events
- simulation_results

Use UUIDs where practical.

Add relationships, indexes and timestamps.

Create database initialization and seed scripts.

---

# 21. DEMO DATA

Populate the application with realistic synthetic data.

Include:
- Multiple departments.
- Multiple employees.
- Different ticket categories.
- Open and resolved requests.
- Critical incidents.
- SLA risks.
- Repeated incidents.
- Historical resolutions.
- Different employee workloads.

Create a compelling demonstration:

Several departments begin reporting failures related to a common internal service.

NexusOps detects related requests, proposes a common incident, assesses business impact, prioritizes tickets, invokes its investigation agent, recommends a resolution and requests manager approval.

Then demonstrate the Simulation Lab by comparing two different staffing strategies.

The entire demo must be reproducible.

Label synthetic data clearly.

---

# 22. AUTHENTICATION AND USER ROLES

ADMIN:
- User management.
- Departments.
- System settings.
- Access management.

SUPPORT MANAGER:
- All support requests.
- Assignments.
- Incident management.
- AI recommendations.
- Approvals.
- Analytics.

SUPPORT AGENT:
- Assigned requests.
- Comments.
- Status changes.
- Resolution recommendations.

EXECUTIVE:
- Read-only operational analytics.
- Risk reports.
- Business intelligence.

Enforce authorization in the backend.

---

# 23. SECURITY

- Keep Claude API keys server-side.
- Never expose Supabase service-role keys.
- Use environment variables.
- Create .env.example.
- Validate requests.
- Restrict database operations.
- Do not allow arbitrary SQL.
- Validate AI-generated tool arguments.
- Protect sensitive actions.
- Record audit history.

---

# 24. REALTIME EXPERIENCE

Where feasible, use Supabase Realtime or backend polling.

Display genuine:
- Ticket changes.
- New requests.
- Agent executions.
- Incident events.
- SLA alerts.
- Notifications.

Do not fabricate activity.

---

# 25. TESTING

Actually run:

- Frontend.
- Backend.
- Database initialization.
- Ticket creation.
- Priority calculation.
- Ticket assignment.
- Incident detection.
- Agent execution.
- Claude API connectivity if configured.
- Ask Nexus database queries.
- SLA calculations.
- ML predictions.
- Simulation scenarios.
- Role permissions.

Fix critical errors.

Do not report unexecuted tests as successful.

---

# 26. TWO-HOUR EXECUTION PRIORITY

The 12:00 PM deadline is non-negotiable.

P0 — ESSENTIAL:
1. Working frontend.
2. Working backend.
3. Database.
4. Ticket management.
5. Priority engine.
6. Claude agent orchestration.
7. Ask Nexus.
8. Incident correlation.

P1 — IMPORTANT:
9. Agent Observatory.
10. SLA monitoring.
11. Decision audit.
12. ML classification.
13. Anomaly detection.

P2 — DISTINCTIVE:
14. Simulation Lab.
15. What-if comparison.
16. Workforce optimization.
17. Digital Twin.
18. Crisis Room.

Build P0 first.

Add P1 and P2 only after P0 works.

If time becomes limited, implement a small functional simulation rather than an elaborate incomplete one.

Do not spend excessive time installing optional packages.

Use fallback implementations.

---

# 27. EXECUTION RULES

1. Start by inspecting existing files.
2. Reuse completed work.
3. Continue implementation without waiting for unnecessary approval.
4. Do not repeatedly redesign architecture.
5. Keep the application runnable.
6. Use parallel tasks only when integration can be controlled.
7. Avoid massive placeholder implementations.
8. Do not create fake working buttons.
9. Do not use hardcoded dashboard metrics.
10. Do not fake agent executions.
11. Do not expose credentials.
12. Do not overwrite working functionality.
13. Test critical workflows continuously.
14. Maintain IMPLEMENTATION_STATUS.md.
15. Maintain a list of incomplete features.
16. If an external API fails, provide a transparent fallback.
17. Prioritize a complete end-to-end demo.
18. Stop adding optional features when they threaten the deadline.

---

# 28. FINAL DELIVERABLE

Deliver:

- Complete source code.
- Working React application.
- Working FastAPI backend.
- Database schema and seed data.
- Claude-powered agent orchestration.
- Functional priority engine.
- Incident intelligence.
- Ask Nexus.
- Actual ML components where feasible.
- Agent Observatory.
- AI audit trail.
- A working Simulation Lab prototype.
- README.
- .env.example.
- Testing results.
- Known limitations.

At completion, explain:

1. What works.
2. What is partially implemented.
3. What is simulated.
4. What was tested.
5. What requires external credentials.
6. How to run the application.
7. What remains unfinished.

---

# START EXECUTION

Inspect the current directory and existing project files.

Read relevant installed skills.

Inspect available environment variables without exposing secret values.

Identify completed work from the previous execution.

Update IMPLEMENTATION_STATUS.md.

Continue building NEXUSOPS AI immediately.

Do not simply respond with an architecture plan.

Do not wait for further instructions.

BUILD THE ACTUAL PRODUCT.