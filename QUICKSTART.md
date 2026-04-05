# Quick Start Guide — FinSpark

Get up and running in 5 minutes 🚀

## Option 1: Automatic Setup (Recommended)

### Prerequisites
- Python 3.9+
- Node.js 16+
- 2GB RAM

### Run Setup Script

```bash
cd /home/ehtesham/github/finspark
chmod +x setup.sh
./setup.sh
```

The script will:
- ✅ Install Python dependencies
- ✅ Create SQLite database
- ✅ Seed sample data (3 tenants, 600+ events)
- ✅ Install Node dependencies
- ✅ Create .env file

---

## Option 2: Manual Setup (Step-by-Step)

### Step 1: Backend Setup

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Initialize database
python seed_data.py

# Run backend
uvicorn main:app --reload --port 8000
```

**Expected Output:**
```
✅ Seeded: 3 tenants, 600+ events, 80 journeys
INFO:     Uvicorn running on http://0.0.0.0:8000
```

**Test Backend:**
```bash
curl http://localhost:8000/health
```

Expected response:
```json
{"status":"ok","service":"FinSpark API","version":"1.0.0"}
```

### Step 2: Frontend Setup

In a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

**Expected Output:**
```
  VITE v5.0.8  ready in 125 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Step 3: Access Dashboard

Open browser:
```
http://localhost:5173
```

You should see:
- ✅ FinSpark logo + navigation menu
- ✅ 3 tenants in dropdown (Acme Bank, Rural Coop, FinCorp)
- ✅ Dashboard with KPIs, adoption chart, AI insights

---

## 🧪 Verify All Components

### API Endpoints

```bash
# Health check
curl http://localhost:8000/health

# List tenants
curl http://localhost:8000/api/tenants

# Get KPIs
curl http://localhost:8000/api/analytics/kpi?tenant_id=t1

# Get feature adoption
curl http://localhost:8000/api/analytics/feature-adoption?tenant_id=t1

# Get funnel analysis
curl http://localhost:8000/api/analytics/funnel?tenant_id=t1

# Ask AI
curl -X POST http://localhost:8000/api/insights/ask \
  -H "Content-Type: application/json" \
  -d '{"question":"Which features are unused?", "tenant_id":"t1"}'
```

### Frontend Pages

| URL | Feature |
|-----|---------|
| http://localhost:5173 | Dashboard (KPIs) |
| http://localhost:5173/heatmap | Feature adoption heatmap |
| http://localhost:5173/funnel | User journey funnel |
| http://localhost:5173/tenants | Multi-tenant comparison |
| http://localhost:5173/compliance | Compliance controls |
| http://localhost:5173/ask | AI insights chat |

---

## 📊 Sample Data Overview

**Pre-seeded with:**

### Tenants
- **t1**: Acme Bank (Cloud, GDPR Compliant)
- **t2**: Rural Cooperative (On-Premise, Partial PII)
- **t3**: FinCorp Global (Cloud, No masking)

### Features (10 total)
- **High Usage** (>70%):
  - loan_application: 1240 calls
  - credit_bureau_check: 1089 calls
  - kyc_verification: 876 calls

- **Medium Usage** (20-50%):
  - repayment_schedule: 654 calls
  - api_gateway: 543 calls

- **🔴 Zombie Features** (<5%):
  - collections_module: 12 calls
  - bulk_disbursement: 5 calls
  - mobile_checkout: 2 calls

### Journeys
- 80 loan application journeys
- Realistic drop-offs:
  - Step 1→2: 15% drop-off
  - Step 3→4: 18% drop-off (critical)
  - Overall completion: 43.2% → **Optimization opportunity!**

---

## 🎯 What to Try First

### 1. Explore Dashboard
- Click "Acme Bank" in tenant dropdown
- See KPI cards (10 features, 456 active users, 3 unused)
- Scroll down to see full feature table

### 2. View Heatmap
- Color intensity shows adoption rate
- Red tiles = unused features (click for details)
- You'll notice mobile_checkout and collections_module in red

### 3. Analyze Funnel
- See loan application funnel
- Notice 18% drop-off at "kyc_verification" step
- Click "Analyze" for AI explanation

### 4. Compare Tenants
- Switch to Tenants page
- Select different features
- See adoption radar chart
- Notice Cloud vs On-Prem modes

### 5. Ask AI
- Type: "Which features should we deprecate?"
- AI will suggest collections_module, bulk_disbursement, mobile_checkout

### 6. Check Compliance
- View audit log
- Toggle consent on/off
- Change PII masking level

---

## 🐛 Troubleshooting

### Backend won't start
```
Error: Address already in use
→ Port 8000 is taken
→ Kill existing process: lsof -i :8000 | kill
→ Or use different port: uvicorn main:app --port 8001
```

### Frontend shows "Cannot connect to API"
```
Make sure backend is running on port 8000
- Check: curl http://localhost:8000/health
- If fails, restart backend
- Frontend will auto-fallback to dummy data if API unavailable
```

### Database errors
```
Delete existing DB:
  rm backend/finspark.db

Then re-seed:
  python backend/seed_data.py
```

### npm install failures
```
Clear cache and reinstall:
  cd frontend
  rm -rf node_modules package-lock.json
  npm install --force
```

---

## 📚 Project Structure

```
finspark/
├── README.md                    # Main documentation
├── SYSTEM_DESIGN.md             # Architecture + compliance docs
├── setup.sh                     # Automated setup
├── .env.local                   # Configuration template
│
├── backend/                     # FastAPI + SQLAlchemy
│   ├── main.py                  # API endpoints
│   ├── models.py                # Database schemas
│   ├── analytics.py             # Analytics queries
│   ├── compliance.py            # Privacy + audit
│   ├── ai_insights.py           # AI engine (mock)
│   ├── seed_data.py             # Sample data
│   └── requirements.txt         # Dependencies
│
├── frontend/                    # React + Vite
│   ├── index.html               # Entry point
│   ├── package.json             # npm dependencies
│   ├── vite.config.js           # Vite config
│   ├── tailwind.config.js       # Tailwind config
│   └── src/
│       ├── main.jsx             # React root
│       ├── App.jsx              # Router + sidebar
│       ├── index.css            # Global styles
│       ├── api/
│       │   └── client.js        # API calls + dummy data
│       └── pages/
│           ├── Dashboard.jsx    # KPIs + adoption
│           ├── Heatmap.jsx      # Feature health
│           ├── Funnel.jsx       # Journey analysis
│           ├── Tenants.jsx      # Multi-tenant view
│           ├── Compliance.jsx   # Audit + controls
│           └── AskAI.jsx        # Chat interface
│
└── sdk/                        # Python SDK (optional)
    ├── __init__.py
    ├── telemetry_sdk.py        # Main SDK class
    └── taxonomy.py             # Feature definitions
```

---

## 🚀 Next Steps

### For Demo:
1. ✅ Frontend + Backend running locally
2. ✅ Switch between 3 tenants
3. ✅ Show heatmap "Unused Features" alert
4. ✅ Show funnel with 18% drop-off at KYC
5. ✅ Ask AI "Why is KYC_verification dropping?"
6. ✅ Show compliance audit log

### For Production:
- [ ] Add PostgreSQL (replace SQLite)
- [ ] Deploy backend to AWS/GCP/Azure
- [ ] Deploy frontend to CDN
- [ ] Add ANTHROPIC_API_KEY for real AI
- [ ] Setup Docker for on-prem deployment

### For Development:
- Add more features to SDK
- Implement real Claude AI integration
- Add export to CSV/PDF
- Build mobile app
- Add Slack notifications

---

## 📞 Quick Help

| Command | Purpose |
|---------|---------|
| `python seed_data.py` | Reset database with fresh sample data |
| `npm run build` | Build frontend for production |
| `curl localhost:8000/health` | Check backend status |
| `npm run dev` | Start dev server with hot reload |

---

## 🎓 Learning Resources

- **`README.md`**: Full feature documentation
- **`SYSTEM_DESIGN.md`**: Architecture + compliance details
- **`backend/`**: FastAPI + SQLAlchemy patterns
- **`frontend/src/pages/`**: React component examples

---

**⏱️ Estimated Setup Time: 5 minutes**

**🎉 You're ready to demo FinSpark!**
