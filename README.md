# NexusOps AI
### Autonomous Enterprise Service Intelligence Platform

A complete, premium enterprise support operations platform powered by Claude AI, ML, and multi-agent orchestration.

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend
```bash
cd backend
pip install -r requirements.txt psycopg2-binary
# Configure .env (see .env.example)
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend
```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

**Frontend:** http://localhost:5173  
**API Docs:** http://localhost:8000/docs

## Features

| Module | Status | Description |
|--------|--------|-------------|
| Command Center | ✅ | Real-time metrics, Operations Pulse |
| Live Requests | ✅ | Full ticket management lifecycle |
| Incident Intelligence | ✅ | Swarm detection, correlation |
| Agent Observatory | ✅ | AI execution logs, decision audit |
| Ask Nexus | ✅ | NL business intelligence |
| Simulation Lab | ✅ | Multi-scenario planning |
| Digital Twin | ✅ | Dependency visualization |
| Workforce | ✅ | Capacity management |

## Environment

```env
ANTHROPIC_API_KEY=your_key
DATABASE_URL=postgresql://...  # or sqlite:///./nexusops.db
```

> Never commit .env to source control.
