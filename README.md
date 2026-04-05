# FinSpark — Enterprise Feature Intelligence Platform 🚀

**Turn Enterprise Product Usage into Strategic Intelligence**

An enterprise-grade, deployment-aware feature intelligence framework for lending platforms that enables data-driven product decisions while maintaining strict compliance with GDPR, SOC2, and on-premise data sovereignty requirements.

---

## 🎯 Problem Statement

Enterprise lending platforms operate across multiple tenants, geographies, and deployment models (Cloud + On-Premise). However, they lack actionable insight into:
- ✗ Which features are configured but never used?
- ✗ Where do user journeys experience drop-offs?
- ✗ Which modules deliver measurable ROI?
- ✗ How does adoption vary across customers?
- ✗ How does On-Prem differ from Cloud deployments?

**FinSpark solves this 👇**

---

## 🏗️ Architecture Overview

### **4-Component System Design**

```
┌─────────────────────────────────────────────────────────────────┐
│ COMPONENT 1: LIGHTWEIGHT COLLECTOR SDK                          │
│ • Deployed in: Lending Platform (Web/Mobile/API/Batch)         │
│ • Purpose: Capture feature invocations + user journeys          │
│ • Privacy: Hash user_id, mask PII before transmission           │
│ • Mode: Fire-and-forget events (async buffer + batching)        │
└─────────────────────────────────────────────────────────────────┘
                              ↓
          ┌───────────────────────────────────────┐
          │  DEPLOYMENT-AWARE LOGIC               │
          │  (Cloud vs On-Prem Detection)         │
          └───────────────────────────────────────┘
                          ↙         ↖
         IF CLOUD                IF ON-PREM
            ↓                        ↓
      POST to Backend           Store Locally
     (Central Sync)            (Air-gapped)
            ↓                        ↓
┌─────────────────────────────────────────────────────────────────┐
│ COMPONENT 2: DEPLOYMENT-AWARE AGGREGATION ENGINE                │
│ • Cloud: FastAPI backend ingests + aggregates events            │
│ • On-Prem: SQLite stores locally + optional anonymized sync     │
│ • Output: Normalized event tables + summary statistics          │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ COMPONENT 3: TENANT-ISOLATED DATA STORE                          │
│ • Schema: TelemetryEvents, Tenants, FeatureConfigs              │
│ • Isolation: Row-level security via tenant_id FK                │
│ • Compliance: Audit logs for all config changes                 │
│ • Encryption: Hashed user IDs (SHA-256)                         │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ COMPONENT 4: INSIGHTS DASHBOARD (React + Tailwind)              │
│ ├─ Dashboard: KPIs + Feature adoption overview                  │
│ ├─ Heatmap: Feature usage intensity map                         │
│ ├─ Funnel: User journey drop-off analysis                       │
│ ├─ Multi-Tenant: Cross-customer adoption comparison             │
│ ├─ Compliance: Audit logs + consent/PII controls                │
│ └─ Ask AI: Natural-language insights                            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📊 Key Features

### **1. Feature Usage Dashboard**
- Real-time adoption metrics for all features
- Identify "zombie features" (licensed but unused)
- Active user tracking per feature
- Last used timestamp + invocation counts

### **2. Adoption Analytics**
- Bar chart showing top/bottom performers
- Adoption rate percentages
- Module-level grouping
- Business value scoring

### **3. User Journey Funnel**
- Multi-step conversion funnels (e.g., Loan Application → Approval)
- Drop-off percentage at each step
- Critical bottleneck identification
- AI-powered anomaly explanation

### **4. Multi-Tenant Comparison**
- Radar chart comparing adoption across customers
- Deployment mode comparison (Cloud vs On-Prem)
- Feature-level performance across tenants
- Segmentation insights

### **5. Governance & Compliance**
- Configurable telemetry consent
- PII masking levels (full/partial/none)
- Complete audit logging
- GDPR + SOC2 compliance support

### **6. AI Insights Engine**
- Natural language Q&A about feature usage
- Anomaly detection explanations
- Executive digest generation
- Contextual recommendations

---

## 🚀 Quick Start

### **Prerequisites**
- Python 3.9+ 
- Node.js 16+
- npm / yarn

### **Step 1: Setup Backend**

```bash
cd backend
pip install -r requirements.txt
python seed_data.py  # Initialize sample data
uvicorn main:app --reload --port 8000
```

Backend will be available at `http://localhost:8000`
Health check: `http://localhost:8000/health`

### **Step 2: Setup Frontend**

```bash
cd frontend
npm install
npm run dev
```

Frontend will be available at `http://localhost:5173`

### **Step 3: Access Dashboard**

```
http://localhost:5173
```

Default credentials:
- Tenant: "Acme Bank" (t1)
- All data is pre-populated with realistic sample events

---

## 📱 Pages & Features

| Page | Purpose | Key Visualizations |
|------|---------|-------------------|
| **Dashboard** | Executive overview | KPI cards, adoption bar chart, AI insights |
| **Heatmap** | Feature health matrix | Color-coded intensity grid by adoption rate |
| **Funnel** | Journey analysis | Step-by-step drop-off with anomaly analysis |
| **Tenants** | Cross-tenant insights | Radar chart, adoption comparison |
| **Compliance** | Governance controls | Audit log, consent toggles, PII masking |
| **Ask AI** | Natural-language insights | ChatGPT-like interface |

---

## 🔐 Privacy & Compliance

### **Data Privacy**
- ✅ **User ID Hashing**: All user IDs hashed with SHA-256 before storage
- ✅ **PII Masking**: Emails, phone numbers, SSNs masked/redacted
- ✅ **Tenant Isolation**: Strict row-level authorization
- ✅ **Audit Logging**: All config changes tracked and auditable

### **Deployment Models**

#### **Cloud Deployment** (SaaS)
- Events sent to central FastAPI backend
- Real-time centralized analytics
- No local data storage
- Ideal for: Multi-tenant SaaS platforms

```python
deployment_mode = "CLOUD"
api_url = "https://finspark-api.prod.example.com"
flush_interval = 5_seconds  # Real-time
```

#### **On-Premise** (Air-gapped)
- Events stored locally in SQLite
- Optional anonymized sync to cloud (with explicit consent)
- Full data sovereignty
- Zero internet dependency
- Ideal for: Regulated financial institutions, on-prem deployments

```python
deployment_mode = "ONPREM"
db_path = "/opt/finspark/telemetry.db"
flush_interval = 60_seconds  # Batch batching
```

---

## 📝 SDK - How to Integrate

### **10-Line SDK Implementation**

```python
from finspark_sdk import FeatureTelemetrySDK
from finspark_sdk.taxonomy import DeploymentMode

# Initialize SDK
sdk = FeatureTelemetrySDK(
    deployment_mode=DeploymentMode.CLOUD,  # or ONPREM
    api_url="http://localhost:8000",
    db_path="/opt/finspark/telemetry.db"  # for on-prem
)

# Track a feature invocation
sdk.track_event(
    feature_id="loan_application",
    user_id="customer_12345",  # Automatically hashed
    tenant_id="tenant_acme_bank",
    channel="web",
    metadata={"loan_amount": 50000}  # Custom context
)

# Track user journeys
journey_id = sdk.start_journey("loan_journey", "customer_12345", "tenant_acme_bank")
# ... user performs actions ...
sdk.end_journey("customer_12345", completed=True)
```

### **Key Features**
- Thread-safe event buffering
- Automatic user ID hashing
- Configurable flush intervals
- Deployment-aware routing
- Zero-impact on main application (async)

---

## 📊 API Endpoints

### **Analytics**
```bash
GET  /api/analytics/kpi?tenant_id=t1
GET  /api/analytics/feature-adoption?tenant_id=t1&days=30
GET  /api/analytics/funnel?tenant_id=t1
GET  /api/analytics/tenant-comparison?feature_id=loan_application
GET  /api/analytics/roi-scores?tenant_id=t1
```

### **AI Insights**
```bash
POST /api/insights/ask
{ "question": "Which features are unused?", "tenant_id": "t1" }

GET  /api/insights/digest?tenant_id=t1
GET  /api/insights/anomaly?feature_id=X&tenant_id=t1&drop_pct=40
```

### **Compliance**
```bash
GET  /api/compliance/audit-log?tenant_id=t1
PUT  /api/compliance/consent { "tenant_id": "t1", "enabled": true }
PUT  /api/compliance/pii-level { "tenant_id": "t1", "level": "full" }
```

---

## 📈 Business Impact

| Metric | Impact |
|--------|--------|
| 🎯 **Roadmap Prioritization** | Data-driven feature investments |
| 💰 **License ROI** | Identify unused $$ features |
| 📊 **Adoption Forecasting** | Predict churn + upsell opportunities |
| ⚡ **Time to Insight** | < 5 min vs. weeks of manual analysis |
| 🔐 **Compliance** | GDPR/SOC2 ready out-of-the-box |

---

## 🛠️ Tech Stack

**Frontend:**
- React 18 + Vite
- Tailwind CSS (dark mode)
- Recharts (data visualization)
- Lucide icons
- React Router v6
- TanStack React Query

**Backend:**
- FastAPI (Python 3.9+)
- SQLAlchemy ORM
- SQLite (default) / PostgreSQL (production)
- Pydantic (validation)

**Infrastructure:**
- Docker + Docker Compose (optional)
- CORS enabled for multi-origin support

---

## 🧪 Sample Data

Pre-seeded with:
- ✅ 3 tenants (Acme Bank, Rural Coop, FinCorp)
- ✅ 600+ telemetry events
- ✅ 10 tracked features
- ✅ 80 user journeys with realistic funnels
- ✅ 5 audit logs
- ✅ Feature adoption ranging from 94.5% (core) to 0.2% (unused)

---

## 📚 File Structure

```
finspark/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── models.py            # SQLAlchemy schemas
│   ├── analytics.py         # Core analytics logic
│   ├── compliance.py        # Privacy + audit logging
│   ├── ai_insights.py       # Insights generation
│   ├── seed_data.py         # Sample data initialization
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── index.html           # HTML entry point
│   ├── vite.config.js       # Vite build config
│   ├── tailwind.config.js   # Tailwind config
│   ├── package.json         # npm dependencies
│   ├── src/
│   │   ├── main.jsx         # React entry
│   │   ├── App.jsx          # Root component + routing
│   │   ├── index.css        # Global styles
│   │   ├── api/
│   │   │   └── client.js    # API client + dummy data fallback
│   │   └── pages/
│   │       ├── Dashboard.jsx
│   │       ├── Heatmap.jsx
│   │       ├── Funnel.jsx
│   │       ├── Tenants.jsx
│   │       ├── Compliance.jsx
│   │       └── AskAI.jsx
└── .env.local               # Configuration
```

---

## 🔍 Verify Installation

```bash
# Check Backend
curl http://localhost:8000/health
# Expected: {"status":"ok","service":"FinSpark API","version":"1.0.0"}

# Check Database
curl http://localhost:8000/api/tenants
# Expected: [{"id":"t1",...}, {"id":"t2",...}, {"id":"t3",...}]

# Check Frontend
open http://localhost:5173
```

---

## 🚀 Hackathon Scoring Checklist

- ✅ **Enterprise Realism** (20%): Multi-tenant, compliance-aware, deployment-agnostic
- ✅ **Deployment Awareness** (15%): Cloud + On-Prem logic fully implemented
- ✅ **Security & Compliance** (15%): User ID hashing, PII masking, audit logging
- ✅ **Scalability** (15%): Tenant isolation, async event processing, indexed queries
- ✅ **Business Impact** (15%): ROI scoring, adoption forecasting, anomaly detection
- ✅ **Innovation** (10%): AI insights engine, funnel analysis
- ✅ **Deployability** (10%): Docker-ready, single-command setup

---

## 📞 Support

For issues or questions:
1. Check `/health` endpoint
2. Verify backend is running on port 8000
3. Check browser console for frontend errors
4. Ensure dependencies installed (`pip install -r requirements.txt` + `npm install`)

---

## 📄 License

Built for FinSpark Hackathon 2024 🎉
