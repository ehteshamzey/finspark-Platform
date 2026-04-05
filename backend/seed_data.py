import uuid
import random
from datetime import datetime, timedelta
import sys
import os

# Add parent directory to path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models import TelemetryEvent, Tenant, FeatureConfig, AuditLog, SessionLocal, Base, engine

TENANTS = [
    {"id": "t1", "name": "Acme Bank", "deployment_mode": "cloud", "consent_enabled": True, "pii_masking_level": "full"},
    {"id": "t2", "name": "Rural Cooperative", "deployment_mode": "onprem", "consent_enabled": True, "pii_masking_level": "partial"},
    {"id": "t3", "name": "FinCorp Global", "deployment_mode": "cloud", "consent_enabled": False, "pii_masking_level": "none"},
]

FEATURES = [
    "loan_application", "credit_bureau_check", "kyc_verification", "document_upload",
    "repayment_schedule", "collections_module", "reporting_dashboard",
    "bulk_disbursement", "api_gateway", "mobile_checkout"
]

MODULES = {
    "loan_application": "Lending Core",
    "credit_bureau_check": "Risk Engine",
    "kyc_verification": "Compliance",
    "document_upload": "Lending Core",
    "repayment_schedule": "Servicing",
    "collections_module": "Collections",
    "reporting_dashboard": "Analytics",
    "bulk_disbursement": "Operations",
    "api_gateway": "Infrastructure",
    "mobile_checkout": "Mobile"
}

CHANNELS = ["web", "mobile", "api", "batch"]
JOURNEY_STEPS = [
    "loan_application", "document_upload", "credit_bureau_check",
    "kyc_verification", "repayment_schedule"
]

def seed():
    """Seed database with sample data"""
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Don't reseed if data already exists
    if db.query(Tenant).count() > 0:
        print("✅ Database already seeded, skipping...")
        db.close()
        return

    print("🌱 Seeding database...")

    # Add tenants
    for t in TENANTS:
        db.add(Tenant(**t))

    # Add feature configs for all tenants
    for tenant in TENANTS:
        for feature in FEATURES:
            db.add(FeatureConfig(
                feature_id=feature,
                tenant_id=tenant["id"],
                licensed=True,
                module=MODULES.get(feature, "Other"),
                description=f"Feature: {feature}"
            ))

    # Generate telemetry events with realistic patterns
    now = datetime.utcnow()
    events = []
    
    # High-usage features (loan_application, credit_bureau_check, kyc_verification)
    high_usage = {"loan_application": 1240, "credit_bureau_check": 1089, "kyc_verification": 876, "repayment_schedule": 654, "api_gateway": 543}
    
    # Medium-usage features
    med_usage = {"reporting_dashboard": 345, "document_upload": 234}
    
    # Low/unused features
    low_usage = {"collections_module": 12, "bulk_disbursement": 5, "mobile_checkout": 2}
    
    all_usage = {**high_usage, **med_usage, **low_usage}
    
    for feature_id, count in all_usage.items():
        for i in range(count):
            tenant = random.choice(TENANTS)
            user_hash = f"user_{random.randint(100, 500):04d}"[:16]
            
            events.append(TelemetryEvent(
                id=str(uuid.uuid4()),
                feature_id=feature_id,
                hashed_user_id=user_hash,
                tenant_id=tenant["id"],
                channel=random.choice(CHANNELS),
                timestamp=now - timedelta(days=random.randint(0, 29)),
                metadata_json='{"source": "api", "version": "1.0"}',
                deployment_mode=tenant["deployment_mode"]
            ))

    # Generate journey funnels with realistic drop-offs
    for i in range(80):
        tenant = random.choice(TENANTS)
        journey_id = f"loan_journey_{uuid.uuid4().hex[:8]}"
        user_hash = f"user_{random.randint(100, 500):04d}"[:16]
        
        # 100% start loan_application
        events.append(TelemetryEvent(
            id=str(uuid.uuid4()),
            feature_id="loan_application",
            hashed_user_id=user_hash,
            tenant_id=tenant["id"],
            channel=random.choice(CHANNELS),
            journey_id=journey_id,
            timestamp=now - timedelta(days=random.randint(0, 29)),
            metadata_json='{"step": 1}',
            deployment_mode=tenant["deployment_mode"]
        ))
        
        # 85% continue to document_upload
        if random.random() < 0.85:
            events.append(TelemetryEvent(
                id=str(uuid.uuid4()),
                feature_id="document_upload",
                hashed_user_id=user_hash,
                tenant_id=tenant["id"],
                channel=random.choice(CHANNELS),
                journey_id=journey_id,
                timestamp=now - timedelta(days=random.randint(0, 29)),
                metadata_json='{"step": 2}',
                deployment_mode=tenant["deployment_mode"]
            ))
            
            # 72% continue to credit_bureau_check
            if random.random() < 0.72:
                events.append(TelemetryEvent(
                    id=str(uuid.uuid4()),
                    feature_id="credit_bureau_check",
                    hashed_user_id=user_hash,
                    tenant_id=tenant["id"],
                    channel=random.choice(CHANNELS),
                    journey_id=journey_id,
                    timestamp=now - timedelta(days=random.randint(0, 29)),
                    metadata_json='{"step": 3}',
                    deployment_mode=tenant["deployment_mode"]
                ))
                
                # 54% continue to kyc_verification (18% drop-off here!)
                if random.random() < 0.54:
                    events.append(TelemetryEvent(
                        id=str(uuid.uuid4()),
                        feature_id="kyc_verification",
                        hashed_user_id=user_hash,
                        tenant_id=tenant["id"],
                        channel=random.choice(CHANNELS),
                        journey_id=journey_id,
                        timestamp=now - timedelta(days=random.randint(0, 29)),
                        metadata_json='{"step": 4}',
                        deployment_mode=tenant["deployment_mode"]
                    ))
                    
                    # 43.2% complete with repayment_schedule
                    if random.random() < 0.43:
                        events.append(TelemetryEvent(
                            id=str(uuid.uuid4()),
                            feature_id="repayment_schedule",
                            hashed_user_id=user_hash,
                            tenant_id=tenant["id"],
                            channel=random.choice(CHANNELS),
                            journey_id=journey_id,
                            timestamp=now - timedelta(days=random.randint(0, 29)),
                            metadata_json='{"step": 5}',
                            deployment_mode=tenant["deployment_mode"]
                        ))

    # Add audit logs
    audit_entries = [
        {"action": "consent_enabled", "actor": "admin@acmebank.com", "tenant_id": "t1", "detail": "Enabled telemetry consent"},
        {"action": "pii_level_changed", "actor": "admin@acmebank.com", "tenant_id": "t1", "detail": "Changed PII masking to full"},
        {"action": "dashboard_access", "actor": "analyst@acmebank.com", "tenant_id": "t1", "detail": "Accessed feature heatmap"},
    ]
    for entry in audit_entries:
        db.add(AuditLog(**entry, timestamp=datetime.utcnow()))

    db.add_all(events)
    db.commit()
    db.close()
    
    print(f"✅ Seeded: {len(TENANTS)} tenants, {len(events)} events, {len(audit_entries)} audit logs")

if __name__ == "__main__":
    seed()
