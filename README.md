# DivertIQ — Waste-Stream Audit, MRF Contamination Forensics & Open Agentic Web MVP 0.3 Engine

> **Track:** Arbiter Hacks V1 & Cognizant Open Agentic Web MVP 0.3 | **Author:** AlphaRail Studio (`AlphaRail Studio <jesseforex42@gmail.com>`)
> **Engine Grounding:** U.S. EPA Waste Reduction Model (**WARM v16**, `MTCO2e / short ton`) + Single-Stream MRF `12.0%` Contamination Rejection Cliff Economics + **Neuro SAN Browser Runtime (MVP 0.3)**.

## Judge-Ready Links & Live Proof Surface

| Surface | URL / Command | Status |
| :--- | :--- | :--- |
| **Live Web App (GitHub Pages)** | https://jesseforex42-a11y.github.io/divertiq/ | Live (`200 OK` · connected to Cloud Run API) |
| **Agentic Web Manifest** | https://jesseforex42-a11y.github.io/divertiq/agent-manifest.json | Open Agentic Web MVP 0.3 (`CORS *`) |
| **Portable Network Definition** | https://jesseforex42-a11y.github.io/divertiq/divertiq.network.json | Neuro SAN 2-agent network (`divertiq_auditor` + `mrf_economics_specialist`) |
| **Cross-Site Action Bridge** | https://jesseforex42-a11y.github.io/divertiq/bridge/action-bridge.html | Shares read-only EPA WARM v16 + scenario baseline tool |
| **1080p Narrated Demo Video** | https://youtu.be/kPzB4Z2yOPU | Public YouTube HD (`94.7s` · `-14.0 LUFS`) |
| **Live Cloud Run API (`us-west1`)** | https://divertiq-api-2xae7isffa-uw.a.run.app | Live (`200 OK` · `/health` & `/api/judge-trace`) |
| **GitHub Repository** | https://github.com/jesseforex42-a11y/divertiq | Public (`main`) |
| **Interactive Web App (Local)** | http://127.0.0.1:8080/ | Ready (`npm start`) |
| **Automated Test Suite** | `npm test` (`node --test backend/test/*.test.mjs docs/tests/*.test.mjs`) | 18 tests passing (`12` engine/HTTP + `6` agentic MVP 0.3) |
| **Static Client Parity Fallback** | `./docs/engine-browser.mjs` | Byte-synced deterministic ESM fallback |

---

## Open Agentic Web MVP 0.3 Architecture

DivertIQ publishes a portable, browser-executed **Neuro SAN** multi-agent network (`docs/divertiq.hocon` → `docs/divertiq.network.json`) compliant with **Cognizant Open Agentic Web MVP 0.3**:

- **Two-Agent Network (`divertiq`):**
  - `divertiq_auditor` (front agent): Grounds all responses in `website_*` tool outputs, manages scenario switching, intervention simulation, hauler CSV ingestion, CRUSE generative UI (`cruse.version: 1`), and visitor-confirmed CSV exports.
  - `mrf_economics_specialist`: Handles deep EPA WARM v16 emission-factor comparisons, MRF `12.0%` tipping-fee math, and capex payback ROI breakdowns via plain delegation.
- **Shared State & Typed `website_*` Actions (`docs/site-actions.js` → `App.page` in `docs/app.js`):**
  - `website_get_facility_audit_state` (`read`): Returns `stateVersion`, EPA WARM v16 material factors, 4 scenarios, 5 interventions, current MRF cliff KPIs, and latest export status.
  - `website_select_facility_scenario` (`write`): Switches among the 4 preset facilities and increments `stateVersion`.
  - `website_simulate_interventions` (`write`): Applies intervention checkboxes, contamination/capture sliders, and tipping-fee overrides with identical engine math to the UI.
  - `website_load_sample_hauler_csv` (`write`): Loads the built-in sample commercial hauler CSV or validates & audits a pasted CSV manifest.
  - `website_export_audit_csv` (`irreversible`): Requires a fresh `expectedVersion` and opens a visitor confirmation dialog (`docs/site.js`) before downloading a formula-safe CSV.
- **Cross-Site Network & Bridge (`https://jesseforex42-a11y.github.io/divertiq/divertiq`):**
  - External agent websites can call DivertIQ's published network URL (`divertiq`). Through `docs/bridge/action-bridge.html` and `docs/bridge/bridge-actions.js`, callers receive only the read-only `get_facility_audit_state` catalog (EPA WARM v16 factors and 4 preset scenarios), with zero access to page-local writes or visitor exports; for edits or exports, their assistant directs visitors to DivertIQ's page.
- **Pluggable Inference & Privacy Notice:**
  - The embedded assistant runs in the visitor's browser with **BYOK** (`llm_router.mock: false`, Otari default + OpenRouter / Google AI Studio / Groq / OpenAI / Anthropic). Messages and page audit data read by tools are sent only to the LLM provider the visitor selects in **⚙ AI model settings**. If you enter an API key locally, use a low spending limit, click **Delete setup** under **Advanced settings (optional)** when done, and close the tab.

### Agentic & Static Bundle Files (`docs/`)
- `docs/divertiq.hocon` & generated `docs/divertiq.network.json` — Portable Neuro SAN agent graph
- `docs/agent-manifest.json`, `docs/agent-mcp.json`, `docs/links.json`, `docs/.well-known/nsdeploy*.json` — MVP 0.3 discovery & peer-policy metadata (`peer_policy.mode: "closed"`)
- `docs/site-actions.js` & `docs/site.js` — Typed `website_*` tool registry & confirmation dialog mount (`AssistantMount`)
- `docs/assistant-section.html` & `docs/assistant.css` — Warm mineral-paper (`#F5F4EF`) & pine (`#14532D`) UI integration
- `docs/bridge/action-bridge.html`, `docs/bridge/agent-manifest.json`, `docs/bridge/bridge-actions.js` — Cross-site read-only bridge
- `docs/runtime/` — Unmodified Open Agentic Web browser runtime
- `docs/tests/` — Automated Node integration tests (`agentified.test.mjs`) with DOM stubs and `ScriptedModel`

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
  AGENT["Open Agentic Web Runtime (docs/runtime/ + site.js)"] -->|"Typed website_* Tools"| PAGE["Shared App.page Controller (docs/app.js)"]
  BRIDGE["Cross-Site Bridge (docs/bridge/action-bridge.html)"] -->|"Read-Only EPA WARM v16"| FALLBACK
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
# 1. Run all 18 backend, physics-cliff, CSV, parity, HTTP, and Open Agentic Web MVP 0.3 tests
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
