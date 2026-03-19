# ⚡ GigInsure — AI-Powered Parametric Insurance for Delivery Workers

Protects gig delivery workers (Swiggy, Zomato, Blinkit) from income loss caused by rain, pollution, and traffic disruptions using real-time environmental data and AI risk prediction.

---

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│  React Frontend │───▶│  Node/Express API │───▶│  MongoDB Atlas  │
│   (Vercel)      │    │    (Render)       │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                               │
                    ┌──────────┴──────────┐
                    │   FastAPI AI Service │
                    │  (AWS/Docker)        │
                    │  Random Forest Model │
                    └─────────────────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                ▼                ▼
       OpenWeather API     WAQI AQI API    TomTom Traffic API
```

---

## 📁 Project Structure

```
gig-insurance/
├── backend/                  # Node.js + Express API
│   ├── models/               # MongoDB schemas
│   │   ├── Worker.js
│   │   ├── InsurancePolicy.js
│   │   ├── Shift.js
│   │   ├── DisruptionEvent.js
│   │   ├── Claim.js
│   │   └── WalletTransaction.js
│   ├── routes/               # REST API routes
│   │   ├── auth.js           # Register / Login
│   │   ├── workers.js        # Profile / Wallet
│   │   ├── insurance.js      # Activate / Status
│   │   ├── shifts.js         # Start / Stop / GPS
│   │   ├── disruptions.js    # Weather / AQI / Traffic
│   │   ├── claims.js         # Trigger / History
│   │   └── admin.js          # Analytics
│   ├── middleware/
│   │   └── auth.js           # JWT middleware
│   ├── services/
│   │   └── disruptionService.js  # Cron auto-payout
│   └── server.js
│
├── frontend/                 # React.js
│   └── src/
│       ├── pages/
│       │   ├── Login.js
│       │   ├── Register.js
│       │   ├── Dashboard.js
│       │   ├── Shift.js
│       │   ├── Insurance.js
│       │   ├── RiskMap.js    # Leaflet map
│       │   ├── Claims.js
│       │   ├── Wallet.js
│       │   └── Admin/AdminDashboard.js
│       ├── components/Navbar.js
│       ├── context/AuthContext.js
│       ├── services/api.js
│       └── utils/styles.js
│
└── ai-service/               # Python FastAPI
    ├── train_model.py        # Random Forest training
    ├── main.py               # FastAPI prediction endpoint
    ├── requirements.txt
    └── Dockerfile
```

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18+
- Python 3.11+
- MongoDB Atlas account
- API keys (see below)

### 2. Get API Keys
| Service | URL | Free Tier |
|---------|-----|-----------|
| OpenWeather | https://openweathermap.org/api | 1000 calls/day |
| WAQI (AQI) | https://aqicn.org/api/ | Free |
| TomTom Traffic | https://developer.tomtom.com | 2500 calls/day |

### 3. Backend Setup
```bash
cd backend
npm install
# Edit .env with your credentials
npm run dev
```

### 4. AI Service Setup
```bash
cd ai-service
pip install -r requirements.txt
python train_model.py        # Train and save model
uvicorn main:app --reload    # Start on port 8000
```

### 5. Frontend Setup
```bash
cd frontend
npm install
# Edit .env: REACT_APP_API_URL=http://localhost:5000/api
npm start
```

---

## 🔑 Environment Variables

### Backend `.env`
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/gig_insurance
JWT_SECRET=your_secret_key
OPENWEATHER_API_KEY=your_key
WAQI_API_KEY=your_key
TOMTOM_API_KEY=your_key
AI_SERVICE_URL=http://localhost:8000
```

### Frontend `.env`
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 📡 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register worker |
| POST | `/api/auth/login` | Login |

### Insurance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/insurance/activate` | Activate ₹20/week policy |
| GET | `/api/insurance/status` | Check active policy |
| POST | `/api/insurance/add-funds` | Top up wallet |

### Shifts
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/shifts/start` | Start shift with GPS |
| POST | `/api/shifts/stop` | End shift |
| POST | `/api/shifts/location` | Update GPS location |

### Claims
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/claims/trigger` | Manual claim trigger |
| GET | `/api/claims` | Claim history |

### AI Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/predict-risk` | Predict disruption risk |

**Request:**
```json
{ "rainfall": 35.0, "aqi": 320, "traffic_index": 75, "hour": 18 }
```
**Response:**
```json
{ "disruption_risk": "High", "confidence": 0.92 }
```

---

## 🤖 AI Model

- Algorithm: Random Forest Classifier (100 trees)
- Features: `rainfall`, `aqi`, `traffic_index`, `hour`
- Labels: `Low`, `Medium`, `High`
- Fallback: Rule-based prediction if model unavailable
- Accuracy: ~95% on synthetic training data

### Disruption Triggers
| Condition | Threshold |
|-----------|-----------|
| Rainfall | > 30 mm/hr |
| AQI | > 300 |
| Traffic Index | > 70% congestion |

---

## 💰 Compensation Logic

```
Normal daily income:  ₹600
Rain day income:      ₹200
Income loss:          ₹400
Compensation (50%):   ₹200 → credited to wallet instantly
```

---

## 🛡️ Fraud Detection

1. Worker must have **active shift** during disruption
2. Worker must have **active insurance policy**
3. Worker **GPS location** must be within 10km of disruption zone
4. **No duplicate claims** for same disruption event
5. Disruption risk must be **Medium or High**

---

## ☁️ Deployment

### Frontend → Vercel
```bash
cd frontend && npm run build
# Deploy via Vercel CLI or GitHub integration
```

### Backend → Render
- Connect GitHub repo to Render
- Set environment variables in Render dashboard
- Uses `render.yaml` for configuration

### AI Service → AWS EC2 / Docker
```bash
cd ai-service
docker build -t gig-insurance-ai .
docker run -p 8000:8000 gig-insurance-ai
```

### Database → MongoDB Atlas
- Create free M0 cluster at https://cloud.mongodb.com
- Whitelist Render/EC2 IPs
- Use connection string in `MONGO_URI`

---

## 👤 Admin Access

To create an admin account, set `is_admin: true` directly in MongoDB:
```js
db.workers.updateOne({ email: "admin@email.com" }, { $set: { is_admin: true } })
```

---

## 🔄 Auto-Payout Flow

```
Every 15 minutes (cron):
  For each city:
    1. Fetch weather, AQI, traffic data
    2. AI predicts disruption risk
    3. If risk is Medium/High:
       - Find all active shifts in that city
       - Check insurance policy validity
       - Verify GPS proximity (10km radius)
       - Check no duplicate claim
       - Credit ₹200 to worker wallet
       - Create claim record
```

---

## 🔐 Adversarial Defense & Anti-Spoofing Strategy

### The Threat Model

In a pool of 500 delivery partners, a coordinated fraud ring can:
- Spoof GPS to fake presence in a disruption zone without actually being there
- Register multiple fake worker accounts to multiply payouts
- Collude — a group of real + fake accounts all claiming simultaneously from the same device/IP/location

The challenge: **flag fraudsters without wrongly penalizing genuine workers caught in the same disruption zone.**

---

### Layer 1 — GPS Spoofing Detection

Fake GPS has tell-tale physical impossibilities. We check every location update against these signals:

| Signal | What it catches | How |
|--------|----------------|-----|
| Teleportation | Worker jumps 15km in 2 minutes | Speed = distance/time > 80 km/h on foot |
| Mock Location Flag | Android `isMockLocation` API | App reads device flag and sends it with each GPS ping |
| GPS Accuracy Radius | Spoofed GPS often reports suspiciously perfect accuracy (0–1m) | Flag accuracy < 5m as anomalous |
| Altitude Consistency | Spoofers rarely fake altitude; it stays flat at 0m | Cross-check altitude variance over a shift |
| Cell Tower / Wi-Fi Mismatch | Device's network triangulation disagrees with GPS | Compare GPS coords vs IP geolocation (city-level) |

**Action:** Any single signal → `gps_suspicion_score += 1`. Score ≥ 2 within a shift → shift flagged, claim held for review.

---

### Layer 2 — Behavioral Anomaly Detection

Even if GPS looks clean, behavior patterns expose fraud rings:

**Per-worker signals:**
- Claim rate: worker claims on >80% of disruption events → statistical outlier
- Shift timing: shift always starts exactly when a disruption is detected (within 1 min) → reactive fraud
- Shift duration: shift ends immediately after claim is credited → no genuine work pattern
- Location entropy: worker's GPS trail is a straight line or stationary — no organic movement

**Cross-worker signals (ring detection):**
- Same device ID (`device_fingerprint`) used by multiple worker accounts
- Same IP address submitting GPS pings for 3+ workers simultaneously
- Cluster of workers all at the exact same GPS coordinate (within 50m) during a claim
- Wallet withdrawal to the same UPI/bank account across multiple worker profiles

```
Fraud Ring Signature:
  ≥ 3 workers share: same IP  OR  same device  OR  same withdrawal account
  AND all filed claims in the same disruption event window
  → Flag entire cluster for manual review
```

---

### Layer 3 — Trust Score System

Every worker carries a **Trust Score (0–100)**, initialized at 70 for new accounts.

| Event | Score Change |
|-------|--------------|
| Shift completed, no anomalies | +1 |
| Claim paid, GPS verified clean | +2 |
| GPS suspicion flag triggered | −10 |
| Mock location detected | −25 |
| Linked to fraud ring cluster | −40 |
| Manual review cleared (innocent) | +15 |

**Score thresholds:**

| Score | Status | Action |
|-------|--------|--------|
| 70–100 | ✅ Trusted | Auto-pay claims instantly |
| 40–69 | ⚠️ Watch | Claims paid after 24h delay + soft review |
| 10–39 | 🔶 Suspicious | Claims held, manual review required |
| 0–9 | ❌ Blocked | Account suspended, no payouts |

This ensures **genuine workers are never blocked** — they stay in the 70–100 band naturally. Only repeated anomalies push a score down.

---

### Layer 4 — Safe Flagging (Protecting Innocent Workers)

The biggest risk is false positives — punishing real workers. These rules prevent that:

1. **No single-strike bans.** A worker needs a Trust Score < 10 before susp       ension. One bad GPS ping never blocks an account.
2. **Disruption zone density check.** If 200+ workers are legitimately in a flooded area, a cluster of 50 nearby workers is *expected* — not a fraud ring. Ring detection only fires if the cluster is statistically improbable given the disruption zone size.
3. **Appeal window.** Any held claim can be appealed by the worker via the app. Admin reviews GPS trail + shift history within 48h.
4. **Graduated response.** Suspicious workers get a 24h delay, not a ban. Only confirmed fraud (manual review + ring linkage) leads to suspension.
5. **Audit log.** Every flag, score change, and decision is logged immutably in MongoDB with timestamp + reason. Workers can see their own flag history.

---

### Layer 5 — Fraud Ring Takedown

Once a ring is identified:

```
Ring Confirmed When:
  - ≥ 3 accounts share device/IP/bank
  - All accounts have Trust Score < 40
  - Claims overlap on ≥ 2 disruption events

Action:
  1. Freeze all ring accounts simultaneously (prevent fund withdrawal)
  2. Reverse unverified payouts from last 7 days
  3. Flag phone numbers + UPI IDs in a blocklist (prevent re-registration)
  4. Generate admin alert with full ring graph (who is linked to whom)
```

---

### Data Used for Fraud Detection

| Data Point | Source | Used For |
|------------|--------|----------|
| GPS coordinates + timestamp | App (every 30s during shift) | Teleportation, location entropy |
| `isMockLocation` flag | Android OS API | Direct spoof detection |
| GPS accuracy radius | Device sensor | Suspiciously perfect accuracy |
| Device fingerprint | App on login | Multi-account detection |
| IP address | API request headers | Cross-worker IP clustering |
| Shift start/end times | Shift model | Reactive fraud timing |
| Claim history | Claim model | Abnormal claim rate |
| Wallet withdrawal account | WalletTransaction model | Shared bank/UPI detection |
| Worker GPS trail shape | Shift GPS history | Stationary/linear movement |

---

### Summary Flow

```
GPS ping received
       │
       ├─ Mock location flag? ──────────────────► −25 Trust Score
       ├─ Speed > 80 km/h? ─────────────────────► −10 Trust Score
       ├─ Accuracy < 5m? ───────────────────────► suspicion_score +1
       │
Claim triggered
       │
       ├─ Trust Score < 40? ────────────────────► Hold claim, manual review
       ├─ Same IP/device as 2+ others? ─────────► Flag as potential ring
       ├─ Shift started within 1 min of event? ─► Behavioral flag
       │
       ├─ All checks pass + Score ≥ 70 ─────────► ✅ Auto-pay ₹200
       └─ Ring confirmed ────────────────────────► ❌ Freeze + reverse payouts
```

---

## 🚀 Phase 1: Market Crash Solution — Advanced Anti-Fraud Strategy

### 🔍 Problem Understanding

The system is under coordinated attack by:
- **Fake GPS** — location spoofing to fake presence in disruption zones
- **Fraud rings** — organized groups of real + fake accounts claiming simultaneously
- **Large-scale manipulation** — 500+ users involved, making pattern detection critical

Goal: **Detect fraud accurately without affecting genuine workers.**

---

### 🧩 1. GPS Spoofing Detection

| Technique | What it catches |
|-----------|----------------|
| Speed Validation | Jump of 5km in 2 min → physically impossible → 🚩 Flag |
| Route Consistency | Compare movement against real road geometry |
| Location Drift Check | Fake GPS shows unnatural straight-line movement |
| Sensor Cross-Check | GPS vs Accelerometer vs Network location mismatch |

**Flag triggers:**
- Sudden teleportation between coordinates
- Unrealistic travel speed
- Static GPS location during an active delivery

---

### 📊 2. Behavioral Analysis

**Tracked signals:**
- Delivery patterns and route history
- Login/logout timing relative to disruption events
- Order acceptance and completion time

**Suspicious patterns:**
- Same repeated delivery routes with no variation
- Completions that are too fast or too perfect
- 24/7 activity with no human rest patterns

---

### 🕸️ 3. Fraud Ring Detection (Graph-Based)

Model workers as a network graph:
- **Nodes** → Delivery partners
- **Edges** → Shared behaviors (same routes, locations, devices, IPs)

**Ring detection triggers:**
- Clusters of users behaving identically across multiple events
- Same pickup/drop points used repeatedly by different accounts
- Same IP or device fingerprint across multiple worker accounts

```
Ring Confirmed:
  ≥ 3 accounts share device / IP / bank
  AND claims overlap on ≥ 2 disruption events
  → Freeze cluster + escalate to admin
```

---

### ⚖️ 4. Fairness Layer (Protecting Genuine Workers)

- Use **confidence scoring** instead of direct banning
- Require **multi-signal confirmation** before any action
- Graduated response system:
  - ⚠️ Warning first
  - 🕐 Temporary flagging + 24h delay
  - 🔍 Manual review for edge cases
  - ❌ Suspension only after confirmed fraud

---

### 📈 5. Fraud Score System

Each worker gets a **Fraud Score (0–100)** computed from weighted signals:

| Signal | Weight |
|--------|--------|
| GPS anomalies | +30 |
| Behavioral anomalies | +25 |
| Network / fraud ring links | +45 |

**Action thresholds:**

| Score | Status | Action |
|-------|--------|--------|
| 0–30 | ✅ Safe | Auto-pay instantly |
| 31–70 | ⚠️ Monitor | Soft review, 24h delay |
| 71–100 | 🚨 Flagged | Hold claim, manual review |

---

### 🔐 6. Anti-Spoofing Enhancements

- **Device fingerprinting** — IMEI, OS version, hardware patterns
- **Mock location app detection** — flag known spoofing apps installed on device
- **Random OTP / location verification** — periodic spot-checks during active shifts
- **Background integrity checks** — silent server-side validation of GPS plausibility

---

### 🏁 Why This Works

- Not dependent on any single signal → much harder to bypass
- Detects both **individual fraud** and **organized ring attacks**
- Combines real-time detection + historical pattern analysis + network intelligence
- Protects honest workers through graduated responses and appeal windows

```
Detection Stack:
  Real-time GPS checks
       +
  Historical behavioral patterns
       +
  Cross-worker graph analysis
       =
  High fraud detection rate + Low false positives
```
