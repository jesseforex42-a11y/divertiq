# DivertIQ — Waste-Stream Audit, MRF Contamination Forensics & EPA WARM v16 Carbon-Diversion Engine

> **Track:** Arbiter Hacks V1 — **Theme: Rethinking Waste** | **Author:** AlphaRail Studio (`AlphaRail Studio <jesseforex42@gmail.com>`)
> **Engine Grounding:** U.S. EPA Waste Reduction Model (**WARM v16**, `MTCO2e / short ton`) + Single-Stream MRF `12.0%` Contamination Rejection Cliff Economics.

## Judge-Ready Links & Live Proof Surface

| Surface | URL / Command | Status |
| :--- | :--- | :--- |
| **Live Web App (GitHub Pages)** | https://jesseforex42-a11y.github.io/divertiq/ | Live (`200 OK` · connected to Cloud Run API) |
| **1080p Narrated Demo Video** | https://youtu.be/kPzB4Z2yOPU | Public YouTube HD (`94.7s` · `-14.0 LUFS`) |
| **Live Cloud Run API (`us-west1`)** | https://divertiq-api-2xae7isffa-uw.a.run.app | Live (`200 OK` · `/health` & `/api/judge-trace`) |
| **Live Judge Trace Telemetry** | https://divertiq-api-2xae7isffa-uw.a.run.app/api/judge-trace | Deterministic 4-scenario telemetry |
| **GitHub Repository** | https://github.com/jesseforex42-a11y/divertiq | Public (`main`) |
| **Interactive Web App (Local)** | http://127.0.0.1:8080/ | Ready (`npm start`) |
| **Automated Test Suite** | `npm test` (`node --test backend/test/*.test.mjs`) | 12 suites / 91 assertions passing |
| **Static Client Parity Fallback** | `./docs/engine-browser.mjs` | Byte-synced deterministic ESM fallback |

---

## Rethinking Waste: Problem Measurement & Baseline vs. Diverted Methodology

Most commercial and municipal recycling programs fail **not** because materials lack recyclability, but because **upstream wish-cycling and food/liquid contamination cross the Material Recovery Facility (MRF) `12.0%` rejection cliff**:
- **Below `12.0%` contamination:** Recyclables are processed at standard MRF tipping fees (`$45/ton` baseline) and capture full **EPA WARM v16** carbon displacement credits (e.g., `-9.13 MTCO2e/ton` for aluminum cans, `-3.14 MTCO2e/ton` for corrugated cardboard).
- **Above `12.0%` contamination (`12.1%+`):** The entire single-stream load is rejected at the MRF tipping floor, downgraded to MSW landfill (`$82/ton`), and assessed a `+$85/ton` contamination surcharge (`$167/ton` effective cost) while erasing 100% of recyclable carbon offsets.

### Measured Scenario Impact (`GET /api/judge-trace`)

| Facility Scenario | Annual Tons | Baseline Contamination | Post-Intervention Contamination | Diversion Rate (Before → After) | Carbon Prevented (`MTCO2e/yr`) | Annual Hauling Savings | Payback |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Regional Hospital Cafeteria** | `429.6 t` | `18.21%` (Rejected) | `9.38%` (Passed) | `3.72%` → **`65.00%`** (`+61.28%`) | **`527.99 MTCO2e`** | **`$29,827 / yr`** | `12.75 mo` |
| **University Commons Dining** | `690.0 t` | `14.81%` (Rejected) | `1.16%` (Passed) | `5.22%` → **`72.82%`** (`+67.60%`) | **`938.98 MTCO2e`** | **`$37,271 / yr`** | `13.43 mo` |
| **Commercial Tech Office HQ** | `245.0 t` | `13.11%` (Rejected) | `8.90%` (Passed) | `1.63%` → **`58.64%`** (`+57.01%`) | **`457.24 MTCO2e`** | **`$20,352 / yr`** | `12.79 mo` |
| **Municipal Curbside District** | `9,692.0 t` | `15.38%` (Rejected) | `2.40%` (Passed) | `7.22%` → **`67.80%`** (`+60.58%`) | **`11,395.90 MTCO2e`** | **`$476,451 / yr`** | `1.08 mo` |

---

## System Architecture

```mermaid
flowchart LR
  UI["Static Frontend (docs/index.html + app.js)"] -->|"Live HTTP JSON / CSV"| API["Node 22 Server (backend/src/server.mjs)"]
  UI -.->|"Automatic Zero-Downtime Fallback"| FALLBACK["Synced Browser ESM (docs/engine-browser.mjs)"]
  API --> ENGINE["Deterministic Audit & Cliff Engine (backend/src/engine.mjs)"]
  ENGINE --> WARM["EPA WARM v16 Factors & Tipping Physics (epaWarmData.mjs)"]
  ENGINE --> SCENARIOS["4 Facility Scenarios (scenarios.mjs)"]
  ENGINE --> CSV["CSV Hauler Manifest Parser & Safe Exporter"]
```

---

## EPA WARM v16 Material Coverage (12 Categories)

Every calculation emits traceable `[src:EPA-WARM-v16|...]` citations:
- **Fiber:** Corrugated Cardboard (`-3.14` recycled / `+0.18` landfill), Mixed Paper (`-3.55` recycled / `+0.07` landfill)
- **Plastics:** PET #1 (`-1.03` recycled / `+0.02` landfill), HDPE #2 (`-0.77` recycled / `+0.02` landfill)
- **Metals & Glass:** Aluminum Cans (`-9.13` recycled), Steel Cans (`-1.83` recycled), Glass Containers (`-0.28` recycled)
- **Organics:** Food Waste (`-0.12` composted / `+0.55` landfill CH4), Yard Trimmings (`-0.05` composted / `+0.16` landfill)
- **Special & Residual:** E-Waste Mixed Electronics (`-1.47` recycled), Construction Wood (`-2.47` recovered / `-1.02` landfill), Residual Trash (`+0.58` landfill)

---

## Local Quickstart & Verification

```bash
# 1. Run all unit, physics-cliff, CSV, parity, and live HTTP integration tests
npm test

# 2. Start the Node 22 API & Static Frontend Server (http://127.0.0.1:8080)
npm start

# 3. Query live judge trace telemetry
curl -s http://127.0.0.1:8080/api/judge-trace
```

### REST API Endpoints
- `GET /health` — Service health, EPA WARM version, material & scenario counts.
- `GET /api/judge-trace` — Full Before/After deterministic telemetry across all 4 facility scenarios.
- `GET /api/scenarios` — Returns 4 scenarios, 12 EPA WARM v16 material profiles, and 5 intervention definitions.
- `POST /api/audit` — Audits a `scenarioId` or custom `streams` payload + returns the `0%–24%` MRF cliff sensitivity curve.
- `POST /api/simulate` — Evaluates composable interventions (`liquidPourStations`, `smartBinSorting`, `organicsComposting`, `occBaler`, `ewasteWoodRecovery`) and slider overrides with capex payback calculation.
- `POST /api/import-csv` — Validates & audits raw CSV waste-hauler manifests.
- `GET /api/export.csv` / `POST /api/export.csv` — Exports mass-balanced audit ledger with spreadsheet formula-injection sanitization.
