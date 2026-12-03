"""NexusOps AI — FastAPI Backend Entry Point."""
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from database.database import init_db
from database.seed import seed_database
from database.database import SessionLocal

from routers.tickets import router as tickets_router
from routers.analytics import router as analytics_router
from routers.incidents import router as incidents_router
from routers.ask_nexus import router as ask_nexus_router
from routers.workforce import router as workforce_router
from routers.agents_router import router as agents_router

app = FastAPI(
    title="NexusOps AI",
    description="Autonomous Enterprise Service Intelligence Platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tickets_router, prefix="/api/v1")
app.include_router(analytics_router, prefix="/api/v1")
app.include_router(incidents_router, prefix="/api/v1")
app.include_router(ask_nexus_router, prefix="/api/v1")
app.include_router(workforce_router, prefix="/api/v1")
app.include_router(agents_router, prefix="/api/v1")


@app.on_event("startup")
def startup():
    init_db()
    db = SessionLocal()
    try:
        seed_database(db)
        # Train ML classifier on startup
        from ml.classifier import train_classifier
        train_classifier()
    except Exception as e:
        print(f"Startup warning: {e}")
    finally:
        db.close()


@app.get("/")
def root():
    return {"name": "NexusOps AI", "version": "1.0.0", "status": "operational"}


@app.get("/health")
def health():
    return {"status": "healthy", "service": "nexusops-backend"}


@app.get("/api/v1/departments")
def list_departments():
    db = SessionLocal()
    try:
        from database.models import Department
        depts = db.query(Department).all()
        return [{"id": d.id, "name": d.name, "code": d.code, "criticality": d.criticality} for d in depts]
    finally:
        db.close()


@app.get("/api/v1/notifications")
def get_notifications():
    db = SessionLocal()
    try:
        from database.models import Notification
        from sqlalchemy import desc
        notifs = db.query(Notification).order_by(desc(Notification.created_at)).limit(20).all()
        return [
            {"id": n.id, "type": n.type, "title": n.title, "message": n.message,
             "priority": n.priority, "is_read": n.is_read,
             "created_at": n.created_at.isoformat()}
            for n in notifs
        ]
    finally:
        db.close()


@app.patch("/api/v1/notifications/{notif_id}/read")
def mark_read(notif_id: str):
    db = SessionLocal()
    try:
        from database.models import Notification
        n = db.query(Notification).filter(Notification.id == notif_id).first()
        if n:
            n.is_read = True
            db.commit()
        return {"ok": True}
    finally:
        db.close()
