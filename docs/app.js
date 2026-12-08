import { DIVERTIQ_CONFIG } from "./config.js";
import {
  FACILITY_SCENARIOS,
  INTERVENTION_CATALOG,
  MATERIAL_LIST,
  MATERIALS,
  formatAuditAsCsv,
  parseWasteManifestCsv,
  simulateInterventions,
} from "./engine-browser.mjs";

const state = {
  apiOnline: false,
  scenarios: FACILITY_SCENARIOS,
  activeScenarioId: DIVERTIQ_CONFIG.defaultScenarioId,
  manifest: structuredClone(FACILITY_SCENARIOS[0].manifest),
  selectedInterventions: new Set(FACILITY_SCENARIOS[0].recommendedInterventions),
  extraContaminationReductionPct: 0,
  extraCaptureBoostPct: 0,
  economicsConfig: {
    landfillTippingFeePerTon: 82,
    contaminationSurchargePerTon: 85,
  },
  lastSimulation: null,
};

const els = {
  runtimeBadge: document.getElementById("runtime-badge"),
  runtimeLabel: document.getElementById("runtime-label"),
  scenarioSwitcher: document.getElementById("scenario-switcher"),
  interventionList: document.getElementById("intervention-list"),
  materialTbody: document.getElementById("material-tbody"),
  citationsGrid: document.getElementById("citations-grid"),
  cliffSvg: document.getElementById("cliff-svg"),
  cliffNarrative: document.getElementById("cliff-narrative"),
  cliffStatusPill: document.getElementById("cliff-status-pill"),
  kpiDiversionAfter: document.getElementById("kpi-diversion-after"),
  kpiDiversionDelta: document.getElementById("kpi-diversion-delta"),
  kpiDiversionBefore: document.getElementById("kpi-diversion-before"),
  kpiDivertedTons: document.getElementById("kpi-diverted-tons"),
  kpiTotalTons: document.getElementById("kpi-total-tons"),
  kpiCo2Saved: document.getElementById("kpi-co2-saved"),
  kpiCo2Before: document.getElementById("kpi-co2-before"),
  kpiCo2After: document.getElementById("kpi-co2-after"),
  kpiSurchargeBadge: document.getElementById("kpi-surcharge-badge"),
  kpiCostSavings: document.getElementById("kpi-cost-savings"),
  kpiCostBefore: document.getElementById("kpi-cost-before"),
  kpiCostAfter: document.getElementById("kpi-cost-after"),
  kpiPayback: document.getElementById("kpi-payback"),
  kpiCapex: document.getElementById("kpi-capex"),
  kpiContamBefore: document.getElementById("kpi-contam-before"),
  kpiContamAfter: document.getElementById("kpi-contam-after"),
  sliderContam: document.getElementById("slider-contam"),
  sliderContamVal: document.getElementById("slider-contam-val"),
  sliderCapture: document.getElementById("slider-capture"),
  sliderCaptureVal: document.getElementById("slider-capture-val"),
  inputLandfillFee: document.getElementById("input-landfill-fee"),
  inputSurcharge: document.getElementById("input-surcharge"),
  resetRecommendedBtn: document.getElementById("reset-recommended-btn"),
  exportCsvBtn: document.getElementById("export-csv-btn"),
  exportJsonBtn: document.getElementById("export-json-btn"),
  csvFileInput: document.getElementById("csv-file-input"),
  csvDropzone: document.getElementById("csv-dropzone"),
  csvTextarea: document.getElementById("csv-textarea"),
  parseCsvBtn: document.getElementById("parse-csv-btn"),
  loadSampleCsvBtn: document.getElementById("load-sample-csv-btn"),
  csvStatus: document.getElementById("csv-status"),
};

function fmtNum(n, digits = 1) {
  return Number(n).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function fmtUsd(n) {
  const sign = n < 0 ? "-" : "";
  return `${sign}$${Math.round(Math.abs(n)).toLocaleString("en-US")}`;
}

async function probeApiHealth() {
  const base = DIVERTIQ_CONFIG.apiBaseUrl;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), DIVERTIQ_CONFIG.requestTimeoutMs);
    if (!base) {
      const pageRes = await fetch(window.location.pathname || "./", {
        method: "GET",
        signal: controller.signal,
      });
      const srvHeader = (pageRes.headers.get("server") || "").toLowerCase();
      if (srvHeader.includes("simplehttp") || srvHeader.includes("github")) {
        clearTimeout(timer);
        state.apiOnline = false;
        els.runtimeBadge.classList.add("fallback");
        els.runtimeLabel.textContent = "Client Engine";
        return;
      }
    }
    const res = await fetch(`${base}/health`, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      state.apiOnline = true;
      els.runtimeBadge.classList.remove("fallback");
      els.runtimeLabel.textContent = "Live Node API";
      return;
    }
  } catch {
    // Fallback to client-side deterministic engine
  }
  state.apiOnline = false;
  els.runtimeBadge.classList.add("fallback");
  els.runtimeLabel.textContent = "Client Engine";
}

async function runSimulation() {
  const payload = {
    manifest: state.manifest,
    interventions: Array.from(state.selectedInterventions),
    extraContaminationReductionPct: state.extraContaminationReductionPct,
    extraCaptureBoostPct: state.extraCaptureBoostPct,
    economicsConfig: state.economicsConfig,
  };

  let sim = null;
  if (state.apiOnline) {
    try {
      const res = await fetch(`${DIVERTIQ_CONFIG.apiBaseUrl}/api/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        sim = await res.json();
      }
    } catch {
      state.apiOnline = false;
      els.runtimeBadge.classList.add("fallback");
      els.runtimeLabel.textContent = "Client Engine";
    }
  }

  if (!sim) {
    sim = simulateInterventions(
      payload.manifest,
      {
        interventions: payload.interventions,
        extraContaminationReductionPct: payload.extraContaminationReductionPct,
        extraCaptureBoostPct: payload.extraCaptureBoostPct,
      },
      payload.economicsConfig
    );
  }

  state.lastSimulation = sim;
  renderSimulation(sim);
}

function renderScenarioTabs() {
  els.scenarioSwitcher.innerHTML = "";
  for (const sc of state.scenarios) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `scenario-tab ${sc.id === state.activeScenarioId ? "active" : ""}`;
    btn.innerHTML = `
      <div class="scenario-sector">${sc.sector}</div>
      <div class="scenario-name">${sc.name}</div>
    `;
    btn.addEventListener("click", () => {
      state.activeScenarioId = sc.id;
      state.manifest = structuredClone(sc.manifest);
      state.selectedInterventions = new Set(sc.recommendedInterventions);
      state.extraContaminationReductionPct = 0;
      state.extraCaptureBoostPct = 0;
      els.sliderContam.value = "0";
      els.sliderContamVal.textContent = "0%";
      els.sliderCapture.value = "0";
      els.sliderCaptureVal.textContent = "0%";
      renderScenarioTabs();
      renderInterventions();
      renderMaterialTable();
      runSimulation();
    });
    els.scenarioSwitcher.appendChild(btn);
  }
}

function renderInterventions() {
  els.interventionList.innerHTML = "";
  for (const item of Object.values(INTERVENTION_CATALOG)) {
    const checked = state.selectedInterventions.has(item.id);
    const label = document.createElement("label");
    label.className = `intervention-item ${checked ? "active" : ""}`;
    label.innerHTML = `
      <input type="checkbox" ${checked ? "checked" : ""} />
      <div>
        <div class="int-title-row">
          <span>${item.name}</span>
          <span class="int-capex">${fmtUsd(item.capexUsd)} Capex</span>
        </div>
        <div class="int-desc">${item.description}</div>
      </div>
    `;
    const checkbox = label.querySelector("input");
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        state.selectedInterventions.add(item.id);
      } else {
        state.selectedInterventions.delete(item.id);
      }
      renderInterventions();
      runSimulation();
    });
    els.interventionList.appendChild(label);
  }
}

function getStreamRow(materialId) {
  let row = state.manifest.streams.find((s) => s.materialId === materialId);
  if (!row) {
    row = {
      materialId,
      tonsToLandfill: 0,
      tonsToRecycling: 0,
      tonsToCompost: 0,
      tonsToSpecialRecovery: 0,
    };
    state.manifest.streams.push(row);
  }
  return row;
}

function renderMaterialTable() {
  els.materialTbody.innerHTML = "";
  for (const mat of MATERIAL_LIST) {
    const stream = getStreamRow(mat.id);
    const tr = document.createElement("tr");
    tr.dataset.materialId = mat.id;

    const contamBadge = mat.contaminantInRecycling
      ? `<span class="contam-badge">MRF Contaminant</span>`
      : "";

    tr.innerHTML = `
      <td>
        <div class="mat-title">${mat.name}${contamBadge}</div>
        <span class="mat-cite">${mat.epaCitation}</span>
      </td>
      <td class="num"><input class="ton-input" data-field="tonsToLandfill" type="number" min="0" step="0.5" value="${stream.tonsToLandfill || 0}" /></td>
      <td class="num"><input class="ton-input" data-field="tonsToRecycling" type="number" min="0" step="0.5" value="${stream.tonsToRecycling || 0}" /></td>
      <td class="num"><input class="ton-input" data-field="tonsToCompost" type="number" min="0" step="0.5" value="${stream.tonsToCompost || 0}" ${mat.compostable ? "" : "disabled"} /></td>
      <td class="num"><input class="ton-input" data-field="tonsToSpecialRecovery" type="number" min="0" step="0.5" value="${stream.tonsToSpecialRecovery || 0}" /></td>
      <td class="num" data-cell="beforeDiv">--</td>
      <td class="num" data-cell="afterDiv">--</td>
      <td class="num" data-cell="afterCo2">--</td>
      <td class="num" data-cell="afterCost">--</td>
    `;

    tr.querySelectorAll(".ton-input").forEach((inp) => {
      inp.addEventListener("input", () => {
        const val = Math.max(0, Number(inp.value) || 0);
        stream[inp.dataset.field] = val;
        state.activeScenarioId = "custom";
        renderScenarioTabs();
        runSimulation();
      });
    });

    els.materialTbody.appendChild(tr);
  }
}

function updateTableOutputs(sim) {
  const beforeMap = new Map(sim.before.breakdown.map((b) => [b.materialId, b]));
  const afterMap = new Map(sim.after.breakdown.map((b) => [b.materialId, b]));

  els.materialTbody.querySelectorAll("tr").forEach((tr) => {
    const id = tr.dataset.materialId;
    const b = beforeMap.get(id);
    const a = afterMap.get(id);

    const bDiv = b
      ? b.effectiveRecycledTons + b.effectiveCompostedTons + b.effectiveAdTons + b.effectiveSpecialRecoveryTons
      : 0;
    const aDiv = a
      ? a.effectiveRecycledTons + a.effectiveCompostedTons + a.effectiveAdTons + a.effectiveSpecialRecoveryTons
      : 0;

    tr.querySelector('[data-cell="beforeDiv"]').textContent = fmtNum(bDiv, 1);
    tr.querySelector('[data-cell="afterDiv"]').textContent = fmtNum(aDiv, 1);
    tr.querySelector('[data-cell="afterCo2"]').textContent = a ? fmtNum(a.netEmissionsMTCO2e, 1) : "0.0";
    tr.querySelector('[data-cell="afterCost"]').textContent = a ? fmtUsd(a.annualCostUsd) : "$0";
  });
}

function renderCliffChart(sim) {
  const svg = els.cliffSvg;
  const pts = sim.contaminationCurve || [];
  if (pts.length === 0) return;

  const W = 720;
  const H = 340;
  const pad = { top: 28, right: 68, bottom: 44, left: 54 };
  const innerW = W - pad.left - pad.right;
  const innerH = H - pad.top - pad.bottom;

  const maxX = 24;
  const maxCost = Math.max(...pts.map((p) => p.annualCostUsd), 1000) * 1.1;

  const xScale = (pct) => pad.left + (Math.min(maxX, Math.max(0, pct)) / maxX) * innerW;
  const yDiv = (pct) => pad.top + innerH - (Math.min(100, Math.max(0, pct)) / 100) * innerH;
  const yCost = (usd) => pad.top + innerH - (Math.min(maxCost, Math.max(0, usd)) / maxCost) * innerH;

  const cliffX = xScale(sim.before.mrfBin.contaminationCliffPct);

  const divPath = pts
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${xScale(p.targetContaminationPct).toFixed(1)},${yDiv(p.diversionRatePct).toFixed(1)}`)
    .join(" ");

  const firstPt = pts[0];
  const lastPt = pts[pts.length - 1];
  const baseY = pad.top + innerH;
  const divAreaPath = `${divPath} L${xScale(lastPt.targetContaminationPct).toFixed(1)},${baseY.toFixed(1)} L${xScale(firstPt.targetContaminationPct).toFixed(1)},${baseY.toFixed(1)} Z`;

  const costPath = pts
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${xScale(p.targetContaminationPct).toFixed(1)},${yCost(p.annualCostUsd).toFixed(1)}`)
    .join(" ");

  const beforeX = xScale(sim.before.mrfBin.contaminationRatePct);
  const beforeY = yDiv(sim.before.diversionRatePct);
  const afterX = xScale(sim.after.mrfBin.contaminationRatePct);
  const afterY = yDiv(sim.after.diversionRatePct);

  // Smart non-overlapping label placement
  const beforeLabelText = `Before (${sim.before.mrfBin.contaminationRatePct}%)`;
  const afterLabelText = `After (${sim.after.mrfBin.contaminationRatePct}%)`;
  const beforeAnchorEnd = beforeX > W - 180;
  const beforeLabelX = beforeAnchorEnd ? beforeX - 11 : beforeX + 11;
  const beforeLabelAnchor = beforeAnchorEnd ? "end" : "start";
  const beforeLabelY = Math.min(baseY - 10, Math.max(beforeY - 12, pad.top + 38));

  const afterAnchorEnd = afterX > cliffX - 100 && afterX > pad.left + 120;
  const afterLabelX = afterAnchorEnd ? afterX - 11 : afterX + 11;
  const afterLabelAnchor = afterAnchorEnd ? "end" : "start";
  let afterLabelY = Math.max(afterY - 12, pad.top + 32);
  if (Math.abs(afterLabelY - beforeLabelY) < 20 && Math.abs(afterLabelX - beforeLabelX) < 125) {
    afterLabelY = Math.max(pad.top + 28, afterY - 24);
  }

  const yTicks = [0, 25, 50, 75, 100];
  const xTicks = [0, 4, 8, 12, 16, 20, 24];

  svg.innerHTML = `
    <defs>
      <linearGradient id="cliffZoneGrad" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="rgba(185, 28, 28, 0.13)" />
        <stop offset="100%" stop-color="rgba(185, 28, 28, 0.03)" />
      </linearGradient>
      <linearGradient id="divAreaGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="rgba(20, 83, 45, 0.14)" />
        <stop offset="100%" stop-color="rgba(20, 83, 45, 0.01)" />
      </linearGradient>
    </defs>

    <!-- Rejection Cliff Shaded Zone (>12%) -->
    <rect x="${cliffX}" y="${pad.top}" width="${pad.left + innerW - cliffX}" height="${innerH}" fill="url(#cliffZoneGrad)" />

    <!-- Grid Lines -->
    ${yTicks
      .map(
        (t) => `
      <line x1="${pad.left}" y1="${yDiv(t)}" x2="${pad.left + innerW}" y2="${yDiv(t)}" stroke="rgba(20, 32, 26, 0.09)" />
      <text x="${pad.left - 8}" y="${yDiv(t) + 4}" text-anchor="end" fill="#334155" font-size="11" font-family="JetBrains Mono, monospace" style="font-variant-numeric: tabular-nums">${t}%</text>
    `
      )
      .join("")}

    ${xTicks
      .map(
        (t) => `
      <line x1="${xScale(t)}" y1="${pad.top}" x2="${xScale(t)}" y2="${pad.top + innerH}" stroke="rgba(20, 32, 26, 0.06)" />
      <text x="${xScale(t)}" y="${pad.top + innerH + 18}" text-anchor="middle" fill="#334155" font-size="11" font-family="JetBrains Mono, monospace" style="font-variant-numeric: tabular-nums">${t}%</text>
    `
      )
      .join("")}

    <!-- 12% MRF Cliff Vertical Line -->
    <line x1="${cliffX}" y1="${pad.top}" x2="${cliffX}" y2="${pad.top + innerH}" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="5 4" />
    <rect x="${cliffX + 6}" y="${pad.top + 4}" width="114" height="19" rx="5" fill="#FDFCF9" stroke="rgba(185, 28, 28, 0.35)" />
    <text x="${cliffX + 12}" y="${pad.top + 17}" fill="#B91C1C" font-size="10.5" font-weight="600" font-family="JetBrains Mono, monospace">12.0% MRF CLIFF</text>

    <!-- Curves -->
    <path d="${divAreaPath}" fill="url(#divAreaGrad)" />
    <path d="${costPath}" fill="none" stroke="#B45309" stroke-width="2.1" stroke-dasharray="5 3" opacity="0.9" />
    <path d="${divPath}" fill="none" stroke="#14532D" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" />

    <!-- Before & After Facility State Dots -->
    <circle cx="${beforeX}" cy="${beforeY}" r="6.5" fill="#B91C1C" stroke="#FDFCF9" stroke-width="2.2" />
    <text x="${beforeLabelX}" y="${beforeLabelY}" text-anchor="${beforeLabelAnchor}" fill="#991B1B" font-size="11" font-weight="600" font-family="JetBrains Mono, monospace" style="font-variant-numeric: tabular-nums">
      ${beforeLabelText}
    </text>

    <circle cx="${afterX}" cy="${afterY}" r="7" fill="#14532D" stroke="#FDFCF9" stroke-width="2.2" />
    <text x="${afterLabelX}" y="${afterLabelY}" text-anchor="${afterLabelAnchor}" fill="#14532D" font-size="11" font-weight="600" font-family="JetBrains Mono, monospace" style="font-variant-numeric: tabular-nums">
      ${afterLabelText}
    </text>

    <!-- Axis Labels -->
    <text x="${pad.left + innerW / 2}" y="${H - 6}" text-anchor="middle" fill="#334155" font-size="11" font-weight="500" font-family="Plus Jakarta Sans, sans-serif">
      Single-Stream Recycling Bin Contamination (%)
    </text>
    <text x="${pad.left + innerW + 8}" y="${pad.top + 12}" fill="#B45309" font-size="10.5" font-weight="600" font-family="JetBrains Mono, monospace" style="font-variant-numeric: tabular-nums">
      $${Math.round(maxCost / 1000)}k
    </text>
  `;
}

function renderSimulation(sim) {
  const { before, after, delta } = sim;

  els.kpiDiversionAfter.textContent = `${fmtNum(after.diversionRatePct, 1)}%`;
  els.kpiDiversionDelta.textContent = `${delta.diversionGainPct >= 0 ? "+" : ""}${fmtNum(delta.diversionGainPct, 1)}%`;
  els.kpiDiversionBefore.textContent = `${fmtNum(before.diversionRatePct, 1)}%`;
  els.kpiDivertedTons.textContent = fmtNum(after.divertedTons, 1);
  els.kpiTotalTons.textContent = fmtNum(after.totalTons, 1);

  if (after.mrfBin.mrfRejected) {
    els.cliffStatusPill.textContent = `MRF REJECTED (${after.mrfBin.contaminationRatePct}%)`;
    els.cliffStatusPill.className = "cliff-pill cliff-rejected";
  } else {
    els.cliffStatusPill.textContent = `MRF PASSED (${after.mrfBin.contaminationRatePct}%)`;
    els.cliffStatusPill.className = "cliff-pill cliff-passed";
  }

  els.kpiCo2Saved.textContent = fmtNum(delta.mtco2ePreventedPerYear, 1);
  els.kpiCo2Before.textContent = fmtNum(before.emissions.netEmissionsMTCO2e, 1);
  els.kpiCo2After.textContent = fmtNum(after.emissions.netEmissionsMTCO2e, 1);

  els.kpiCostSavings.textContent = fmtUsd(delta.annualCostSavingsUsd);
  els.kpiCostBefore.textContent = fmtUsd(before.economics.annualCostUsd);
  els.kpiCostAfter.textContent = fmtUsd(after.economics.annualCostUsd);

  if (before.mrfBin.mrfSurchargeUsd > 0) {
    els.kpiSurchargeBadge.textContent = `Avoids ${fmtUsd(before.mrfBin.mrfSurchargeUsd)} Penalty`;
    els.kpiSurchargeBadge.className = after.mrfBin.mrfRejected ? "kpi-tag warning" : "kpi-tag";
  } else {
    els.kpiSurchargeBadge.textContent = "Clean Tipping Delta";
    els.kpiSurchargeBadge.className = "kpi-tag";
  }

  els.kpiPayback.textContent =
    delta.paybackMonths === null ? "N/A" : fmtNum(delta.paybackMonths, 1);
  els.kpiCapex.textContent = fmtUsd(sim.totalCapexUsd);
  els.kpiContamBefore.textContent = `${fmtNum(before.mrfBin.contaminationRatePct, 1)}%`;
  els.kpiContamAfter.textContent = `${fmtNum(after.mrfBin.contaminationRatePct, 1)}%`;

  els.cliffNarrative.classList.toggle("is-rejected", Boolean(after.mrfBin.mrfRejected));
  if (delta.cliffResolved) {
    els.cliffNarrative.innerHTML = `<span class="status-pass">Cliff Resolved:</span> Baseline single-stream bin contamination of <strong>${before.mrfBin.contaminationRatePct}%</strong> triggered full MRF rejection (+${fmtUsd(before.mrfBin.mrfSurchargeUsd)}/yr surcharge). Selected interventions drop contamination to <strong>${after.mrfBin.contaminationRatePct}%</strong>, restoring MRF recovery and avoiding <strong>${fmtNum(delta.mtco2ePreventedPerYear, 1)} MTCO2e/yr</strong>.`;
  } else if (after.mrfBin.mrfRejected) {
    els.cliffNarrative.innerHTML = `<span class="status-fail">MRF Rejection Active:</span> Post-intervention contamination (<strong>${after.mrfBin.contaminationRatePct}%</strong>) remains above the <strong>${after.mrfBin.contaminationCliffPct}%</strong> MRF threshold. Enable additional organics diversion or contamination reduction to cross back below 12.0%.`;
  } else {
    els.cliffNarrative.innerHTML = `<span class="status-pass">MRF Compliant:</span> Contamination is <strong>${after.mrfBin.contaminationRatePct}%</strong> (${fmtNum(after.mrfBin.headroomToCliffPct, 1)}% headroom below the 12.0% rejection cliff), delivering <strong>${fmtUsd(delta.annualCostSavingsUsd)}/yr</strong> net hauling savings.`;
  }

  updateTableOutputs(sim);
  renderCliffChart(sim);
}

function renderCitations() {
  els.citationsGrid.innerHTML = "";
  for (const mat of MATERIAL_LIST) {
    const div = document.createElement("div");
    div.className = "cite-card";
    div.innerHTML = `
      <strong>${mat.name}</strong>
      <div class="cite-meta">${mat.epaCitation}</div>
      <div class="cite-meta">Landfill: ${mat.factors.landfill} · Recycle: ${mat.factors.recycling ?? "N/A"} · Compost: ${mat.factors.composting ?? "N/A"} MTCO2e/t</div>
    `;
    els.citationsGrid.appendChild(div);
  }
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function handleCsvImport(csvText, sourceLabel = "Uploaded CSV Manifest") {
  try {
    const parsed = parseWasteManifestCsv(csvText, sourceLabel);
    state.manifest = parsed;
    state.activeScenarioId = "custom";
    els.csvStatus.textContent = `Loaded ${parsed.streams.length} material streams from ${sourceLabel}.`;
    els.csvStatus.classList.remove("error");
    renderScenarioTabs();
    renderMaterialTable();
    runSimulation();
  } catch (err) {
    els.csvStatus.textContent = err instanceof Error ? err.message : "Failed to parse CSV.";
    els.csvStatus.classList.add("error");
  }
}

function bindEvents() {
  els.sliderContam.addEventListener("input", () => {
    state.extraContaminationReductionPct = Number(els.sliderContam.value);
    els.sliderContamVal.textContent = `${state.extraContaminationReductionPct}%`;
    runSimulation();
  });

  els.sliderCapture.addEventListener("input", () => {
    state.extraCaptureBoostPct = Number(els.sliderCapture.value);
    els.sliderCaptureVal.textContent = `${state.extraCaptureBoostPct}%`;
    runSimulation();
  });

  els.inputLandfillFee.addEventListener("input", () => {
    state.economicsConfig.landfillTippingFeePerTon = Math.max(0, Number(els.inputLandfillFee.value) || 0);
    runSimulation();
  });

  els.inputSurcharge.addEventListener("input", () => {
    state.economicsConfig.contaminationSurchargePerTon = Math.max(0, Number(els.inputSurcharge.value) || 0);
    runSimulation();
  });

  els.resetRecommendedBtn.addEventListener("click", () => {
    const active = state.scenarios.find((s) => s.id === state.activeScenarioId) || state.scenarios[0];
    state.activeScenarioId = active.id;
    state.manifest = structuredClone(active.manifest);
    state.selectedInterventions = new Set(active.recommendedInterventions);
    state.extraContaminationReductionPct = 0;
    state.extraCaptureBoostPct = 0;
    els.sliderContam.value = "0";
    els.sliderContamVal.textContent = "0%";
    els.sliderCapture.value = "0";
    els.sliderCaptureVal.textContent = "0%";
    renderScenarioTabs();
    renderInterventions();
    renderMaterialTable();
    runSimulation();
  });

  els.exportCsvBtn.addEventListener("click", () => {
    if (!state.lastSimulation) return;
    const csv = formatAuditAsCsv(state.lastSimulation.after);
    triggerDownload(`divertiq-${state.activeScenarioId}-audit.csv`, csv, "text/csv;charset=utf-8");
  });

  els.exportJsonBtn.addEventListener("click", () => {
    if (!state.lastSimulation) return;
    triggerDownload(
      `divertiq-${state.activeScenarioId}-simulation.json`,
      JSON.stringify(state.lastSimulation, null, 2),
      "application/json;charset=utf-8"
    );
  });

  els.csvFileInput.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    els.csvTextarea.value = text;
    handleCsvImport(text, file.name);
  });

  els.parseCsvBtn.addEventListener("click", () => {
    handleCsvImport(els.csvTextarea.value, "Pasted Waste Manifest");
  });

  els.loadSampleCsvBtn.addEventListener("click", () => {
    const sample = [
      "material,tons_landfill,tons_recycling,tons_compost",
      '"Corrugated Cardboard",18,62,0',
      "Mixed Paper,15,38,0",
      "PET #1,9,18,0",
      "Aluminum Cans,3,8,0",
      "Food Waste,110,20,12",
      "Residual Trash,42,6,0",
    ].join("\n");
    els.csvTextarea.value = sample;
    handleCsvImport(sample, "Sample Commercial Hauler Manifest");
  });

  els.csvDropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    els.csvDropzone.classList.add("dragover");
  });
  els.csvDropzone.addEventListener("dragleave", () => {
    els.csvDropzone.classList.remove("dragover");
  });
  els.csvDropzone.addEventListener("drop", async (e) => {
    e.preventDefault();
    els.csvDropzone.classList.remove("dragover");
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    const text = await file.text();
    els.csvTextarea.value = text;
    handleCsvImport(text, file.name);
  });
}

function setupScrollReveals() {
  const nodes = Array.from(document.querySelectorAll(".reveal"));
  nodes.forEach((n, idx) => {
    setTimeout(() => {
      n.classList.add("visible");
    }, Math.min(idx * 45, 220));
  });
}

async function init() {
  renderScenarioTabs();
  renderInterventions();
  renderMaterialTable();
  renderCitations();
  bindEvents();
  setupScrollReveals();
  await probeApiHealth();
  await runSimulation();
}

init();
