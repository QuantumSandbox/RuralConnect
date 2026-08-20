# RuralConnect — AI-Optimized Rural Last-Mile Network

> **Transparent, fair, and perishability-aware delivery orchestration for rural India.**
> Dynamically combines heterogeneous vehicles + Community Pickup Points (CPPs) with an explainable priority engine that never deprioritizes small producers.

Built for **SOA Ideathon S14 — Koraput Pilot (Odisha)**. A monorepo with a **FastAPI** optimization engine and a **React + Vite** ops dashboard.

---

## 📸 Working Demo

Full clickable pilot running on seeded Koraput/Jeypore/Semiliguda/Laxmipur data — 12 vehicles, 4 hubs, 18 requests.

### 1. Dashboard — Real-time network overview
KPIs (Active routes, In transit, Avg delivery, Fairness score) + Delivery performance (Delivered vs Spoiled) + Request categories donut + Fairness by community + Pending requests queue.

![Dashboard](./assets/dashboard.png)

### 2. Requests — Priority-ranked fulfillment queue
Search/filter by status & category. Cards show spoilage countdown, small-producer badge, skip count, and priority score. Actions: `Assign` → `Start transit` → `Mark delivered`. New requests via `+ New request` modal (category, urgency, weight, spoilage window, geo coordinates, vulnerability flag).

![Requests](./assets/request.png)

### 3. Vehicles — Heterogeneous fleet registry
12 vehicles across 5 types (Truck, Tempo, Rickshaw, Two-Wheeler, Van). Each card shows capacity (kg/m³), cost/km, road-condition score, driver, rating, daily deliveries, and live `Available / Busy` status. Fleet filters: Total / Available / Busy.

![Vehicles](./assets/vehicles.png)

### 4. Pickup Points — Community hubs (CPPs)
4 active hubs: Doddapadar Community Hub, Jeypore Town Center, Semiliguda Store Point, Laxmipur Panchayat Hub. Capacity bars (e.g., 12/50 — 24% utilized), operator details, and contact.

![Pickup Points](./assets/pickup-points.png)

### 5. Route Map — Live geography (Leaflet + OpenStreetMap)
Markers: **P** Pickup (teal), **D** Drop (red), **V** Vehicle (amber), **H** Hub (indigo). Right panel: Legend, Active routes list (with priority), Network stats (Total 18 / Assigned 11 / Available vehicles 10). Auto-fit bounds.

![Route Map](./assets/map.png)

### 6. Analytics — Spoilage, fairness & throughput
KPIs (Total requests, Vehicles, Avg fairness, Spoilage rate) + Weekly delivery performance (bar) + Spoilage vs Fairness 6-month trend (line: 12%→3% spoilage, 72%→92% fairness) + Category distribution (donut) + Urgency breakdown (horizontal bar).

![Analytics](./assets/analytics.png)

### 7. Fairness Log — Explainable allocation audit
Per-community fairness cards (Koraput 58%, Laxmipur 38%, Semiliguda 93%, Jeypore 80%) with Total/Fulfilled/Skipped counts. Community fairness comparison bar chart. `Allocation decision history` logs every auto-assignment with scoring breakdown (`perishability`, `urgency`, `vulnerability`, `fairness_boost`, `distance_penalty`, `road_condition`) and human-readable reason (e.g., `Assigned to Tata Ace: high spoilage risk (18h left); small producer; skipped 3 times`).

![Fairness Log](./assets/log.png)

### 8. Delivery History — Immutable archive
6 delivered records with search & category filter. Stats: Delivered 6, Distance 81.7km, Avg duration 1.6h, On-time 100%. Each card: item/category, requester, pickup→drop, vehicle & hub, distance/duration/cost, on-time badge, delivered timestamp, freshness status (`Fresh on arrival`).

![Delivery History](./assets/history.png)

---

## ✨ Features

| Area | Capability |
|---|---|
| **Matching Engine** | Nearest feasible vehicle (capacity + availability) + nearest CPP with spare load (`backend/engine.py:55` & `70`) via Haversine (`backend/engine.py:22`) |
| **Priority Scoring** | `0.30*spoilage + 0.25*urgency + 0.20*vulnerability + 0.15*fairness + 0.10*distance` — small-producer floor 60, aging `skip_count*20` (`backend/engine.py:15`, `31`) |
| **Explainability** | Per-allocation `scoring_breakdown` + `reason` string logged to `/api/allocations` (`backend/engine.py:114`) |
| **Route Optimizer** | Pickup → Hub → Drop stops, total distance, ETA @25km/h, cost = distance×cost/km, road-quality score & spoilage risk tier (`backend/engine.py:149`) |
| **Request Lifecycle** | `pending` → `matched` (auto-assign) → `in_transit` → `delivered` (history + vehicle freed) via `/api/requests/{id}/assign` & `/api/requests/{id}/status` (`backend/main.py:439`, `452`) |
| **Fleet** | 5 vehicle types, road-condition aware, per-vehicle `is_available` toggle |
| **CPP Hubs** | Capacity-constrained mini-hubs that consolidate last-mile loads |
| **Dashboards** | Recharts-powered KPIs, bar/line/pie trends, vertical fairness bars |
| **Map** | Leaflet with divIcon markers, fitBounds, popups for every entity |

---

## 🧱 Tech Stack

| Layer | Tech |
|---|---|
| Backend | Python 3.11+, **FastAPI 0.104.1**, Uvicorn, Pydantic 2.5, SQLAlchemy, aiosqlite |
| Frontend | React 19, React Router 7, Vite 8, Tailwind CSS 4 (`@tailwindcss/vite`), Axios, Leaflet + react-leaflet, Recharts 3, lucide-react |
| Maps | OpenStreetMap tiles + Leaflet (`frontend/index.html:8`) |
| Design | `Plus Jakarta Sans` + `Inter`, `JetBrains Mono` for scores, tokens `--primary #0F766E`, `--accent #6366F1` (`design.md:14`) |

---

## 📂 Project Structure

```
SOAIDEATHON-S14/
├── assets/                     # Demo screenshots (8 images)
│   ├── dashboard.png
│   ├── request.png
│   ├── vehicles.png
│   ├── pickup-points.png
│   ├── map.png
│   ├── analytics.png
│   ├── log.png
│   └── history.png
├── backend/
│   ├── main.py                 # FastAPI app, seed data (12V/4CPP/18req), all routes (backend/main.py:1)
│   ├── models.py               # Pydantic schemas: DeliveryRequest, Vehicle, PickupPoint, AllocationDecision… (backend/models.py:49)
│   ├── engine.py               # Priority score, nearest search, allocation & route optimization (backend/engine.py:1)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Router + Sidebar + 8 routes (frontend/src/App.jsx:12)
│   │   ├── api.js              # Axios client proxied to :8014 (frontend/src/api.js:3)
│   │   ├── hooks.js            # useDashboard, useRequests, useVehicles…
│   │   ├── components/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Requests.jsx
│   │   │   ├── Vehicles.jsx
│   │   │   ├── PickupPoints.jsx
│   │   │   ├── RouteMap.jsx
│   │   │   ├── Analytics.jsx
│   │   │   ├── FairnessLog.jsx
│   │   │   ├── History.jsx
│   │   │   └── Sidebar.jsx
│   │   └── main.jsx
│   ├── vite.config.js          # dev port 3014, proxy /api → localhost:8014 (frontend/vite.config.js:7)
│   ├── package.json
│   └── index.html
├── plan.md                     # Hackathon execution plan (scoring formula, timeline, pitch deck)
├── design.md                   # Design system v2 (colours, spacing, motion, flicker fix)
├── .gitignore
└── README.md
```

---

## 🚀 Run Instructions

### Prerequisites

- **Python 3.10+** (3.11 recommended) + `pip`
- **Node.js 18+** + `npm` (or `pnpm`/`yarn`)
- Git + a modern browser

> No external DB required — backend uses in-memory dicts seeded on startup (`backend/main.py:20`, `seed_data()`). Data resets on server restart.

### 1. Clone

```bash
git clone <your-repo-url>
cd SOAIDEATHON-S14
```

### 2. Backend — FastAPI (port `8014`)

```powershell
# Windows PowerShell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8014
```

```bash
# macOS / Linux
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8014
```

Verify:

- API root → http://localhost:8014/ → `{"message":"RuralConnect API","version":"1.0.0"}` (`backend/main.py:362`)
- Docs (Swagger) → http://localhost:8014/docs
- Dashboard data → http://localhost:8014/api/dashboard

> Seeded on launch: 12 vehicles (v1–v12), 4 pickup points (p1–p4), 18 requests (7 pending / 5 in_transit / 6 delivered), 4 fairness entries, 6 history records. See `backend/main.py:20`.

### 3. Frontend — React + Vite (port `3014`)

In a **second terminal** (keep backend running):

```powershell
# Windows PowerShell — from repo root
cd frontend
npm install
npm run dev
```

```bash
# macOS / Linux
cd frontend
npm install
npm run dev
```

Vite will print:

```
VITE v8.x  ready in 300 ms
➜  Local:   http://localhost:3014/
➜  Network: http://<lan-ip>:3014/
```

The dev server proxies all `/api/*` calls to `http://localhost:8014` (`frontend/vite.config.js:11`), so no extra env config is needed.

Open **http://localhost:3014** — you should see the Dashboard. Sidebar routes: `/`, `/requests`, `/vehicles`, `/pickup-points`, `/routes`, `/analytics`, `/fairness`, `/history` (`frontend/src/App.jsx:19`).

### 4. Production build (optional)

```bash
cd frontend
npm run build   # outputs to frontend/dist/
npm run preview # preview on 4173
```

---

## 🔌 API Reference

Base URL (dev): `http://localhost:8014`

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Health / version |
| `GET` | `/api/dashboard` | KPI aggregates (active_routes, in_transit, pending, delivered, avg_delivery_time, fairness_score) (`backend/main.py:366`) |
| `GET` | `/api/requests?status=&category=` | List, priority-sorted (`backend/main.py:389`) |
| `GET` | `/api/requests/{id}` | Single request |
| `POST` | `/api/requests` | Create (auto-scores priority) (`backend/main.py:407`) |
| `PUT` | `/api/requests/{id}` | Full update |
| `DELETE` | `/api/requests/{id}` | Delete + history cleanup |
| `POST` | `/api/requests/{id}/assign` | Auto-assign nearest vehicle + CPP (`backend/main.py:439`) |
| `POST` | `/api/requests/{id}/status` | Transition `matched`→`in_transit`→`delivered` (`backend/main.py:452`) |
| `GET` | `/api/vehicles?available=` | List vehicles |
| `GET` | `/api/vehicles/{id}` | Single vehicle |
| `POST` | `/api/vehicles` | Create vehicle |
| `GET` | `/api/pickup-points` | List CPPs |
| `GET` | `/api/pickup-points/{id}` | Single CPP |
| `POST` | `/api/pickup-points` | Create CPP |
| `GET` | `/api/routes` | List optimized routes |
| `POST` | `/api/routes/optimize/{requestId}` | Optimize route for assigned request (`backend/main.py:548`) |
| `GET` | `/api/fairness` | Per-community fairness scores |
| `GET` | `/api/allocations` | Allocation audit log |
| `GET` | `/api/history?category=&search=` | Delivered archive |
| `GET` | `/api/stats` | Category / urgency / status counts (`backend/main.py:605`) |

CORS is wide-open (`allow_origins=["*"]`) for local dev (`backend/main.py:11`).

---

## 🧠 How the Engine Works

### Priority Score (`backend/engine.py:31`)

```python
spoilage   = min(100, (48 / time_to_spoil_hours) * 30)   # 8h fish → ~100, 72h medicine → ~20
urgency    = {low:15, medium:40, high:70, critical:100}[req.urgency]
vulnerability = vulnerability_factor*100, floor 60 if is_small_producer
fairness   = min(100, skip_count*20 + fairness_boost)     # aging — 5 skips → 100

priority = 0.30*spoilage + 0.25*urgency + 0.20*vulnerability + 0.15*fairness + 0.10*50
```

Weights declared at `backend/engine.py:15`.

### Allocation (`backend/engine.py:85`)

1. Find nearest `is_available` vehicle with `capacity_kg >= req.weight_kg` (`find_nearest_vehicle`)
2. Find nearest `is_active` CPP with `current_load < capacity` (`find_nearest_cpp`)
3. Build `scoring_breakdown` dict + human `reason` (spoilage/urgency/vulnerability/skip phrasing)
4. Write `AllocationDecision`, set `req.status="matched"`, mark vehicle `is_available=False`

### Route (`backend/engine.py:149`)

`pickup → hub (if any) → drop` — sums Haversine legs, `ETA = distance/25km/h`, `cost = distance*cost_per_km`, `spoilage_risk` tiers based on `ETA / time_to_spoil_hours`.

---

## 🔧 Configuration

| File | Key | Default |
|---|---|---|
| `frontend/vite.config.js:8` | `server.port` | `3014` |
| `frontend/vite.config.js:12` | `proxy /api →` | `http://localhost:8014` |
| `frontend/src/api.js:3` | `axios baseURL` | `/api` (proxy) |
| `backend/main.py:12` | CORS | `*` |

To change ports, update both `vite.config.js` and the `uvicorn --port` flag.

---

## 🗺️ Roadmap

- Postgres + PostGIS + ONDC/e-NAM sync, OSRM routing, SMS/USSD fallback, ML demand forecast, IoT spoilage sensors, CRDT offline queue (`plan.md:80`).

---

## 📄 License

MIT License — see below.

```
MIT License

Copyright (c) 2026 RuralConnect

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Acknowledgements

- OpenStreetMap & Leaflet for rural-grade offline-friendly maps.
- Koraput pilot communities and data in `backend/main.py:22` seed — Tata Ace, E-Rickshaw, Mini Truck, Bolero, Eeco Van, and 4 CPP hubs powering the demo.

> **v1.0 · Koraput Pilot** — Online · Synced · All changes are synced to the network.
