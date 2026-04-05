import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
import uuid

from models import Base, engine, get_db, TelemetryEvent, Tenant, FeatureConfig
from analytics import (
    get_feature_adoption, get_funnel, get_tenant_comparison,
    get_roi_scores, get_kpi_summary
)
from compliance import (
    get_audit_logs, update_consent, update_pii_level, log_action, hash_user_id
)
from ai_insights import (
    answer_question, generate_anomaly_explanation, generate_weekly_digest
)
from seed_data import seed

# Initialize database and seed data
Base.metadata.create_all(bind=engine)
seed()

app = FastAPI(
    title="FinSpark Feature Intelligence API",
    version="1.0.0",
    description="Enterprise Feature Intelligence & Usage Analytics Framework"
)

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Pydantic Schemas ──────────────────────────────────────
class EventPayload(BaseModel):
    id: Optional[str] = None
    feature_id: str
    hashed_user_id: str
    tenant_id: str
    channel: str = "web"
    journey_id: Optional[str] = None
    timestamp: str
    metadata: Optional[str] = "{}"
    deployment_mode: str = "cloud"

class IngestRequest(BaseModel):
    events: List[EventPayload]

class AskRequest(BaseModel):
    question: str
    tenant_id: str

class ConsentUpdate(BaseModel):
    tenant_id: str
    enabled: bool
    actor: str = "admin"

class PIIUpdate(BaseModel):
    tenant_id: str
    level: str
    actor: str = "admin"

# ── Health ────────────────────────────────────────────────
@app.get("/health")
def health():
    return {"status": "ok", "service": "FinSpark API", "version": "1.0.0"}

# ── Telemetry Ingestion ───────────────────────────────────
@app.post("/api/telemetry/ingest")
def ingest_events(payload: IngestRequest, db: Session = Depends(get_db)):
    """Ingest telemetry events from SDK"""
    saved = 0
    for e in payload.events:
        # Verify tenant exists
        tenant = db.query(Tenant).filter_by(id=e.tenant_id).first()
        if not tenant:
            raise HTTPException(404, f"Tenant {e.tenant_id} not found")
        
        # Check consent
        if not tenant.consent_enabled:
            continue
        
        # Create event record
        event = TelemetryEvent(
            id=e.id or str(uuid.uuid4()),
            feature_id=e.feature_id,
            hashed_user_id=e.hashed_user_id,
            tenant_id=e.tenant_id,
            channel=e.channel,
            journey_id=e.journey_id,
            timestamp=e.timestamp,
            metadata_json=e.metadata,
            deployment_mode=e.deployment_mode
        )
        db.add(event)
        saved += 1
    
    db.commit()
    return {"saved": saved, "received": len(payload.events)}

# ── Analytics Endpoints ───────────────────────────────────
@app.get("/api/analytics/kpi")
def kpi(tenant_id: str, db: Session = Depends(get_db)):
    """Get KPI summary for a tenant"""
    return get_kpi_summary(db, tenant_id)

@app.get("/api/analytics/feature-adoption")
def feature_adoption(tenant_id: str, days: int = 30, db: Session = Depends(get_db)):
    """Get feature adoption metrics"""
    return get_feature_adoption(db, tenant_id, days)

@app.get("/api/analytics/funnel")
def funnel(tenant_id: str, journey: str = "loan_application", db: Session = Depends(get_db)):
    """Get funnel analysis for a journey"""
    return get_funnel(db, tenant_id, journey)

@app.get("/api/analytics/tenant-comparison")
def tenant_comparison(feature_id: str, db: Session = Depends(get_db)):
    """Compare feature adoption across tenants"""
    return get_tenant_comparison(db, feature_id)

@app.get("/api/analytics/roi-scores")
def roi_scores(tenant_id: str, db: Session = Depends(get_db)):
    """Get ROI scores for features"""
    return get_roi_scores(db, tenant_id)

# ── AI Insights ───────────────────────────────────────────
@app.post("/api/insights/ask")
def ask_ai(payload: AskRequest, db: Session = Depends(get_db)):
    """Ask AI for insights about feature usage"""
    return answer_question(payload.question, payload.tenant_id, db)

@app.get("/api/insights/digest")
def weekly_digest(tenant_id: str, db: Session = Depends(get_db)):
    """Get weekly digest for a tenant"""
    return {"digest": generate_weekly_digest(tenant_id, db)}

@app.get("/api/insights/anomaly")
def anomaly(feature_id: str, tenant_id: str, drop_pct: float = 40.0, db: Session = Depends(get_db)):
    """Analyze feature usage anomaly"""
    explanation = generate_anomaly_explanation(feature_id, tenant_id, drop_pct, db)
    return {"feature_id": feature_id, "drop_pct": drop_pct, "explanation": explanation}

# ── Tenants ───────────────────────────────────────────────
@app.get("/api/tenants")
def list_tenants(db: Session = Depends(get_db)):
    """List all tenants"""
    return [{
        "id": t.id,
        "name": t.name,
        "deployment_mode": t.deployment_mode,
        "consent_enabled": t.consent_enabled,
        "pii_masking_level": t.pii_masking_level
    } for t in db.query(Tenant).all()]

# ── Compliance ────────────────────────────────────────────
@app.get("/api/compliance/audit-log")
def audit_log(tenant_id: str, db: Session = Depends(get_db)):
    """Get audit log for a tenant"""
    logs = get_audit_logs(db, tenant_id)
    return [{
        "id": l.id,
        "action": l.action,
        "actor": l.actor,
        "tenant_id": l.tenant_id,
        "timestamp": l.timestamp.isoformat(),
        "detail": l.detail
    } for l in logs]

@app.put("/api/compliance/consent")
def set_consent(payload: ConsentUpdate, db: Session = Depends(get_db)):
    """Update telemetry consent for a tenant"""
    t = update_consent(db, payload.tenant_id, payload.enabled, payload.actor)
    if not t:
        raise HTTPException(404, "Tenant not found")
    return {"status": "updated", "consent_enabled": t.consent_enabled}

@app.put("/api/compliance/pii-level")
def set_pii(payload: PIIUpdate, db: Session = Depends(get_db)):
    """Update PII masking level for a tenant"""
    t = update_pii_level(db, payload.tenant_id, payload.level, payload.actor)
    if not t:
        raise HTTPException(404, "Tenant not found")
    return {"status": "updated", "pii_masking_level": t.pii_masking_level}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
