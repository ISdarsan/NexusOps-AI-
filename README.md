# NexusOps AI
## Enterprise Support Intelligence & Autonomous Operations Platform

> **Hackathon Submission** — An AI-powered enterprise support operations platform combining multi-agent orchestration, machine learning, and intelligent workflow automation.

---

## 1. Problem Statement

Large enterprises receive thousands of support requests daily from employees across departments. Traditional ticketing systems fail because they:

- Cannot intelligently prioritize critical issues from routine ones
- Miss patterns when multiple departments report the same underlying failure
- Assign tickets manually, ignoring agent skills, workload, and availability
- Breach SLA deadlines due to lack of proactive monitoring
- Cannot answer operational questions from actual data without manual reporting
- Force managers to react to problems rather than anticipate them

The result is slower resolution times, preventable SLA breaches, overloaded support teams, and recurring incidents that go undetected until they escalate.

---

## 2. Our Thought Process

We recognized that enterprise support management is fundamentally an intelligence problem, not just a workflow problem. The bottleneck is not the ticketing software — it is the absence of meaningful signal in the noise of incoming requests.

We asked: what if a support platform could automatically understand what a ticket means, correlate it with related problems across departments, calculate its true business impact, and provide managers with an AI assistant that answers operational questions using real data?

This led us to design NexusOps as an **AI-first operations center** where every workflow decision is informed by data, not intuition.

---

## 3. Our Proposed Solution

NexusOps AI combines:

1. **Intelligent ticket management** — full lifecycle from submission to resolution
2. **ML-powered classification** — TF-IDF + Logistic Regression to categorize tickets automatically
3. **Deterministic priority scoring** — 7-factor weighted algorithm ensuring consistent prioritization
4. **Multi-agent AI orchestration** — specialized Claude-powered agents for triage, investigation, and resolution
5. **Incident swarm detection** — TF-IDF cosine similarity to identify when multiple tickets share one root cause
6. **Ask Nexus BI assistant** — conversational interface backed by controlled database queries
7. **Simulation Lab** — deterministic what-if scenario planning before committing real resources
8. **Human-in-the-loop approvals** — every AI decision can be reviewed, approved, or overridden

---

## 4. Our Approach

### Complete Workflow

```
Support Request Submitted
        ↓
ML Classification (TF-IDF + Logistic Regression)
        ↓
Deterministic Priority Scoring (7 factors)
        ↓
AI Triage Agent (Claude Haiku via tool use)
        ↓
Investigation Agent (similarity search + AI analysis)
        ↓
Resolution Agent (knowledge base + step generation)
        ↓
SLA Deadline Tracking (deterministic calculation)
        ↓
Incident Correlation (cosine similarity clustering)
        ↓
Manager Review + Human Approval
        ↓
Assignment to Best-fit Employee
        ↓
Resolution Recording → PostgreSQL
```

Every step is backed by real database records. No hardcoded metrics, no fabricated AI responses.

---

## 5. System Architecture

```mermaid
graph TB
    Browser["Browser\nReact + TypeScript\nlocalhost:5173"]
    Vite["Vite Dev Server\nProxy /api/* → :8000"]
    FastAPI["FastAPI Backend\nlocalhost:8000"]
    PG["PostgreSQL\nSupabase / SQLite fallback"]
    Claude["Claude API\nAnthropic (Haiku)"]
    ML["ML Engine\nscikit-learn"]

    Browser --> Vite
    Vite --> FastAPI
    FastAPI --> PG
    FastAPI --> Claude
    FastAPI --> ML

    subgraph Frontend ["Frontend (React)"]
        Browser
        Vite
    end

    subgraph Backend ["Backend (Python)"]
        FastAPI
        ML
    end

    subgraph Data ["Data Layer"]
        PG
    end

    subgraph AI ["AI Services"]
        Claude
    end
```

**Frontend:** React 18 + TypeScript + Vite + Tailwind CSS + Framer Motion + Recharts  
**Backend:** Python 3.10 + FastAPI + SQLAlchemy + Pydantic  
**Database:** PostgreSQL (Supabase) with SQLite fallback  
**AI:** Anthropic Claude API (claude-haiku-4-5) with tool use  
**ML:** scikit-learn, numpy, pandas

---

## 6. Machine Learning Approach

### Model A — Ticket Classification (Implemented ✅)
- **Algorithm:** TF-IDF vectorizer + Logistic Regression pipeline
- **Training data:** 60 labeled examples across 12 support categories
- **Categories:** Infrastructure, Security, Access, Performance, Database, Email, Hardware, Software, Integration, Collaboration, Data, Mobile
- **Output:** Predicted category + confidence score
- **Training:** Runs at application startup; model saved to `backend/ml/models/classifier.pkl`

### Model B — Priority Scoring (Implemented ✅)
- **Algorithm:** Deterministic weighted formula (not ML)
- **Inputs:** Business impact (25%), urgency (20%), affected users (15%), security flag (15%), SLA pressure (15%), department criticality (10%)
- **Output:** Score 0–100 → CRITICAL / HIGH / MEDIUM / LOW
- **Why deterministic:** Ensures consistent, auditable, explainable decisions without LLM override

### Model C — Incident Similarity (Implemented ✅)
- **Algorithm:** TF-IDF cosine similarity
- **Purpose:** Cluster open tickets by textual similarity to detect when multiple reports share one root cause
- **Threshold:** 0.20–0.30 similarity score
- **Output:** Candidate incident clusters with confidence and affected departments

### Model D — Anomaly Detection (Implemented ✅)
- **Algorithm:** Isolation Forest on ticket volume metrics
- **Purpose:** Detect unusual surges in support requests
- **Status:** Engine built in `backend/ml/classifier.py`; API endpoint integration pending

### Model E — Resolution Time Estimation (Not ML)
- **Implementation:** Rule-based historical baseline by priority level
- **Reason:** Training data volume insufficient for regression; clearly labeled as estimate, not prediction

---

## 7. Multi-Agent AI Architecture

All agents use the **Anthropic Claude API (claude-haiku-4-5)** with structured tool use. Each agent has a defined purpose, controlled tool access, and stores execution records in the database. A deterministic fallback activates when the API is unavailable.

```
ORCHESTRATOR
├── Coordinates all agents
├── Decides which agents to invoke
└── Aggregates structured results
    ├── TRIAGE AGENT
    │   ├── Identifies support category
    │   ├── Assesses urgency (1–5) and business impact (1–5)
    │   └── Recommends priority with reasoning
    ├── INVESTIGATION AGENT
    │   ├── Searches historical incidents using text similarity
    │   ├── Identifies possible root causes
    │   └── Produces evidence-backed investigation summary
    └── RESOLUTION AGENT
        ├── Retrieves knowledge base articles
        ├── Generates step-by-step resolution plan
        └── Flags sensitive actions for human approval
```

**Additional agents:**
- **SLA Watchdog:** Deterministic deadline tracking with escalation recommendations
- **Business Intelligence Agent:** Powers Ask Nexus via controlled backend query tools (no raw SQL)

---

## 8. Manager Workflow

Managers use NexusOps to:

1. **Monitor** the Command Center dashboard — real metrics from live database queries
2. **Review** new tickets in Live Requests — search, filter, sort by priority score
3. **Trigger AI analysis** on individual tickets — one click runs all agents
4. **Inspect AI reasoning** — view triage category, priority factors, investigation findings
5. **Approve or override** AI recommendations in Decision Lab
6. **Assign employees** using workload-aware recommendations from Workforce module
7. **Manage incidents** in Incident Intelligence — confirm correlated clusters into parent incidents
8. **Ask operational questions** in Ask Nexus — "Which department has the highest workload?"
9. **Simulate scenarios** in Simulation Lab — compare staffing strategies before committing
10. **Monitor SLA** deadlines with real-time breach detection

---

## 9. Key Features (Implemented)

| Feature | Status | Details |
|---------|--------|---------|
| Ticket management (full lifecycle) | ✅ | NEW → TRIAGED → ASSIGNED → IN_PROGRESS → WAITING → RESOLVED → CLOSED |
| ML ticket classification | ✅ | TF-IDF + Logistic Regression, 12 categories |
| Deterministic priority scoring | ✅ | 7-factor weighted algorithm, 0–100 score |
| AI triage agent | ✅ | Claude Haiku with tool use + deterministic fallback |
| AI investigation agent | ✅ | Similarity search + AI analysis |
| AI resolution agent | ✅ | Knowledge base + step generation |
| Incident correlation detection | ✅ | TF-IDF cosine similarity clustering |
| Ask Nexus (BI assistant) | ✅ | 6 controlled query tools, Claude-powered |
| Simulation Lab | ✅ | Deterministic 3-scenario engine |
| Digital Twin visualization | ✅ | SVG dependency map with incident overlay |
| SLA monitoring | ✅ | Deadline calculation, breach detection |
| Workforce management | ✅ | Capacity tracking, assignment recommendations |
| Crisis Room | ✅ | Incident command with checklist and timeline |
| Agent Observatory | ✅ | Execution logs, decision audit trail |
| Human approval workflow | ✅ | Approve/reject AI decisions with audit record |
| Operations Pulse | ✅ | AI-generated insights from real data |
| PostgreSQL integration | ✅ | Supabase connection with SQLite fallback |
| Realistic demo data | ✅ | 26 tickets, 8 departments, 10 employees, 1 major incident |

---

## 10. Technology Stack

**Frontend**
- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3
- Framer Motion (animations)
- Recharts (data visualizations)
- Lucide React (icons)
- Zustand (state management)
- Radix UI (accessible primitives)

**Backend**
- Python 3.10
- FastAPI 0.111
- SQLAlchemy 2.0
- Pydantic 2.7
- Uvicorn
- psycopg2-binary (PostgreSQL driver)

**AI & ML**
- Anthropic Python SDK 0.28
- scikit-learn 1.4
- numpy 1.26
- pandas 2.2

**Database**
- PostgreSQL 17 (Supabase)
- SQLite (fallback, auto-detected)

---

## 11. Database Design

Key entities and relationships:

```
departments ──< employees
departments ──< support_tickets
support_tickets ──< ticket_comments
support_tickets ──< ticket_history
support_tickets ──< ticket_assignments >── employees
support_tickets >── incidents
incidents ──< support_tickets (linked_tickets)
sla_policies (one per priority level)
agent_executions (one per agent run)
ai_decision_audits (one per AI decision)
knowledge_articles (reference library)
notifications (system alerts)
```

All tables use UUID primary keys and include `created_at`/`updated_at` timestamps. The schema is initialized automatically on startup via SQLAlchemy.

---

## 12. Installation and Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL (or use SQLite fallback)

### Backend Setup

```bash
# 1. Clone the repository
git clone https://github.com/ISdarsan/NexusOps-AI-.git
cd NexusOps-AI-

# 2. Create virtual environment
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt psycopg2-binary

# 4. Configure environment
cp .env.example .env
# Edit .env with your credentials (see Environment Variables section)

# 5. Start the backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend Setup

```bash
# From project root
cd frontend
npm install --legacy-peer-deps
npm run dev
```

### Access the Application

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |

---

## 13. Environment Variables

Create `backend/.env` based on `backend/.env.example`:

```env
# Required: Anthropic Claude API
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Database: PostgreSQL (recommended) or SQLite (default fallback)
DATABASE_URL=postgresql://user:password@host:5432/dbname
# SQLite fallback (no config needed):
# DATABASE_URL=sqlite:///./nexusops.db

# Optional: Supabase
SUPABASE_URL=your_supabase_url_here
SUPABASE_ANON_KEY=your_supabase_anon_key_here

# Application
SECRET_KEY=change_this_to_a_random_secret_key
ENVIRONMENT=development
```

**Never commit actual credentials to source control.**

If `ANTHROPIC_API_KEY` is not set, all AI features fall back to deterministic rule-based implementations. The application remains fully functional without it.

---

## 14. Demo Scenario

The seeded database includes a **live major incident scenario**:

> Four departments (Finance, HR, Sales, Operations) have all reported failures related to internal storage and application access within the past 3 hours.

**To reproduce the demo:**

1. Open **Incident Intelligence** — the system shows a detected correlation between 4 related tickets
2. Click **Detect Correlations** — NexusOps finds the cluster with 85–95% confidence
3. Click **Confirm Incident** — creates parent incident INC-2024-001
4. Open any linked ticket → **Run AI Orchestration** — agents investigate and propose resolution
5. Open **Ask Nexus** — ask "Which critical tickets need immediate attention?"
6. Open **Simulation Lab** — compare current staffing vs. +2 infrastructure agents
7. Open **Crisis Room** — view the full incident command panel with checklist and timeline

---

## 15. Challenges and Limitations

| Challenge | Current State |
|-----------|---------------|
| ML training data volume | 60 manually curated examples — confidence scores are lower than production would yield |
| Sentence Transformers | Not installed (too large for hackathon environment) — TF-IDF used instead |
| Real-time streaming | Uses polling (30-second interval) rather than WebSocket streaming |
| User authentication | UI shows "Manager" role; backend has role model but no JWT middleware |
| File attachments | Model supports it; upload endpoint not implemented |
| Supabase Realtime | Not integrated; standard PostgreSQL queries only |
| Resolution time prediction | Rule-based estimate only; insufficient training data for regression model |
| Anomaly detection API | Engine built; no API endpoint exposed yet |

---

## 16. Future Enhancements

- **Improved ML models:** Train ticket classifier on 1,000+ real support tickets; add resolution time regression
- **Sentence Transformers:** Replace TF-IDF similarity with dense vector embeddings for more accurate incident correlation
- **Real-time events:** Supabase Realtime or WebSocket for live ticket arrival, SLA breach alerts, and agent status updates
- **Authentication:** JWT-based role-aware auth with per-role UI and API protection
- **Predictive SLA:** Forecast breach risk based on historical resolution patterns
- **Email integration:** Ingest support requests directly from email
- **Mobile responsive:** Optimize for tablet and mobile operations management
- **Knowledge base search:** RAG-based retrieval from historical resolutions
- **Production deployment:** Docker Compose with Nginx reverse proxy

---

## 17. Team Contributions

> *[Team members: add your names and contributions here before submission]*

---

## 18. Conclusion

NexusOps AI demonstrates that enterprise support operations can be transformed from reactive ticket handling into proactive, AI-assisted intelligence. By combining deterministic priority scoring with AI agents, ML classification, and incident correlation, NexusOps gives support teams the tools to resolve issues faster, prevent SLA breaches, and understand their operations in real time.

The platform is designed to be honest about what AI can and cannot do — every recommendation is explainable, every AI decision is auditable, and humans remain in control of critical actions. This combination of automation and accountability is what makes NexusOps suitable for real enterprise deployment.

---

*Built with React, FastAPI, PostgreSQL, scikit-learn, and the Anthropic Claude API.*
