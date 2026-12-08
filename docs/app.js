import { DIVERTIQ_CONFIG } from "./config.js";
import {
  FACILITY_SCENARIOS,
  INTERVENTION_CATALOG,
  MATERIAL_LIST,
  MATERIALS,
  MRF_PHYSICS_DEFAULTS,
  formatAuditAsCsv,
  parseWasteManifestCsv,
  simulateInterventions,
} from "./engine-browser.mjs";

const SAMPLE_HAULER_CSV = [
  "material,tons_landfill,tons_recycling,tons_compost",
  '"Corrugated Cardboard",18,62,0',
  "Mixed Paper,15,38,0",
  "PET #1,9,18,0",
  "Aluminum Cans,3,8,0",
  "Food Waste,110,20,12",
  "Residual Trash,42,6,0",
].join("\n");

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

function setClass(el, className, active) {
  if (!el || !el.classList) return;
  if (active) {
    el.classList.add(className);
  } else {
    el.classList.remove(className);
  }
}

export class DivertiqPage {
  constructor(doc) {
    this.doc = doc;
    this.state = {
      stateVersion: 1,
      apiOnline: false,
      scenarios: FACILITY_SCENARIOS,
      activeScenarioId: DIVERTIQ_CONFIG.defaultScenarioId,
      manifest: structuredClone(FACILITY_SCENARIOS[0].manifest),
      selectedInterventions: new Set(FACILITY_SCENARIOS[0].recommendedInterventions),
      extraContaminationReductionPct: 0,
      extraCaptureBoostPct: 0,
      economicsConfig: {
        landfillTippingFeePerTon: MRF_PHYSICS_DEFAULTS.landfillTippingFeePerTon,
        contaminationSurchargePerTon: MRF_PHYSICS_DEFAULTS.contaminationSurchargePerTon,
      },
      lastSimulation: null,
      latestExport: null,
      lastDownload: null,
    };

    this.els = {
      runtimeBadge: doc.getElementById("runtime-badge"),
      runtimeLabel: doc.getElementById("runtime-label"),
      scenarioSwitcher: doc.getElementById("scenario-switcher"),
      interventionList: doc.getElementById("intervention-list"),
      materialTbody: doc.getElementById("material-tbody"),
      citationsGrid: doc.getElementById("citations-grid"),
      cliffSvg: doc.getElementById("cliff-svg"),
      cliffNarrative: doc.getElementById("cliff-narrative"),
      cliffStatusPill: doc.getElementById("cliff-status-pill"),
      kpiDiversionAfter: doc.getElementById("kpi-diversion-after"),
      kpiDiversionDelta: doc.getElementById("kpi-diversion-delta"),
      kpiDiversionBefore: doc.getElementById("kpi-diversion-before"),
      kpiDivertedTons: doc.getElementById("kpi-diverted-tons"),
      kpiTotalTons: doc.getElementById("kpi-total-tons"),
      kpiCo2Saved: doc.getElementById("kpi-co2-saved"),
      kpiCo2Before: doc.getElementById("kpi-co2-before"),
      kpiCo2After: doc.getElementById("kpi-co2-after"),
      kpiSurchargeBadge: doc.getElementById("kpi-surcharge-badge"),
      kpiCostSavings: doc.getElementById("kpi-cost-savings"),
      kpiCostBefore: doc.getElementById("kpi-cost-before"),
      kpiCostAfter: doc.getElementById("kpi-cost-after"),
      kpiPayback: doc.getElementById("kpi-payback"),
      kpiCapex: doc.getElementById("kpi-capex"),
      kpiContamBefore: doc.getElementById("kpi-contam-before"),
      kpiContamAfter: doc.getElementById("kpi-contam-after"),
      sliderContam: doc.getElementById("slider-contam"),
      sliderContamVal: doc.getElementById("slider-contam-val"),
      sliderCapture: doc.getElementById("slider-capture"),
      sliderCaptureVal: doc.getElementById("slider-capture-val"),
      inputLandfillFee: doc.getElementById("input-landfill-fee"),
      inputSurcharge: doc.getElementById("input-surcharge"),
      resetRecommendedBtn: doc.getElementById("reset-recommended-btn"),
      exportCsvBtn: doc.getElementById("export-csv-btn"),
      exportJsonBtn: doc.getElementById("export-json-btn"),
      csvFileInput: doc.getElementById("csv-file-input"),
      csvDropzone: doc.getElementById("csv-dropzone"),
      csvTextarea: doc.getElementById("csv-textarea"),
      parseCsvBtn: doc.getElementById("parse-csv-btn"),
      loadSampleCsvBtn: doc.getElementById("load-sample-csv-btn"),
      csvStatus: doc.getElementById("csv-status"),
    };

    this.materialRowRefs = new Map();
    this.interventionCheckboxes = new Map();
  }

  static scenarioIds() {
    return FACILITY_SCENARIOS.map((s) => s.id);
  }

  static interventionIds() {
    return Object.keys(INTERVENTION_CATALOG);
  }

  bumpVersion() {
    this.state.stateVersion += 1;
    return this.state.stateVersion;
  }

  currentPayload() {
    return {
      manifest: this.state.manifest,
      interventions: Array.from(this.state.selectedInterventions),
      extraContaminationReductionPct: this.state.extraContaminationReductionPct,
      extraCaptureBoostPct: this.state.extraCaptureBoostPct,
      economicsConfig: { ...this.state.economicsConfig },
    };
  }

  computeSimulationSync() {
    const payload = this.currentPayload();
    const sim = simulateInterventions(
      payload.manifest,
      {
        interventions: payload.interventions,
        extraContaminationReductionPct: payload.extraContaminationReductionPct,
        extraCaptureBoostPct: payload.extraCaptureBoostPct,
      },
      payload.economicsConfig
    );
    this.state.lastSimulation = sim;
    this.renderSimulation(sim);
    return sim;
  }

  async runSimulation() {
    const sim = this.computeSimulationSync();
    if (!this.state.apiOnline || typeof fetch !== "function" || typeof window === "undefined") {
      return sim;
    }
    const versionAtStart = this.state.stateVersion;
    const payload = this.currentPayload();
    try {
      const res = await fetch(`${DIVERTIQ_CONFIG.apiBaseUrl}/api/simulate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok && versionAtStart === this.state.stateVersion) {
        const remoteSim = await res.json();
        this.state.lastSimulation = remoteSim;
        this.renderSimulation(remoteSim);
        return remoteSim;
      }
    } catch {
      this.state.apiOnline = false;
      setClass(this.els.runtimeBadge, "fallback", true);
      this.els.runtimeLabel.textContent = "Client Engine";
    }
    return sim;
  }

  async probeApiHealth() {
    if (typeof window === "undefined" || typeof fetch !== "function") {
      this.state.apiOnline = false;
      setClass(this.els.runtimeBadge, "fallback", true);
      this.els.runtimeLabel.textContent = "Client Engine";
      return;
    }
    const base = DIVERTIQ_CONFIG.apiBaseUrl;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), DIVERTIQ_CONFIG.requestTimeoutMs);
      if (!base) {
        const pageRes = await fetch(window.location.pathname || "./", {
          method: "GET",
          signal: controller.signal,
        });
        const hasNodeBackend = pageRes.headers.get("x-divertiq-api") === "1";
        if (!hasNodeBackend) {
          clearTimeout(timer);
          this.state.apiOnline = false;
          setClass(this.els.runtimeBadge, "fallback", true);
          this.els.runtimeLabel.textContent = "Client Engine";
          return;
        }
      }
      const res = await fetch(`${base}/health`, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        this.state.apiOnline = true;
        setClass(this.els.runtimeBadge, "fallback", false);
        this.els.runtimeLabel.textContent = "Live Node API";
        return;
      }
    } catch {
      // Fallback to client-side deterministic engine
    }
    this.state.apiOnline = false;
    setClass(this.els.runtimeBadge, "fallback", true);
    this.els.runtimeLabel.textContent = "Client Engine";
  }

  summarizeSimulation(sim) {
    if (!sim) return null;
    const compactAudit = (audit) => ({
      facilityName: audit.facilityName,
      totalTons: audit.totalTons,
      divertedTons: audit.divertedTons,
      landfilledTons: audit.landfilledTons,
      actuallyRecycledTons: audit.actuallyRecycledTons,
      compostedTons: audit.compostedTons,
      specialRecoveryTons: audit.specialRecoveryTons,
      diversionRatePct: audit.diversionRatePct,
      mrfBin: structuredClone(audit.mrfBin),
      emissions: structuredClone(audit.emissions),
      economics: structuredClone(audit.economics),
      topMaterials: audit.breakdown
        .filter((b) => b.totalTons > 0)
        .map((b) => ({
          materialId: b.materialId,
          materialName: b.materialName,
          totalTons: b.totalTons,
          inputRecyclingBinTons: b.inputRecyclingBinTons,
          effectiveRecycledTons: b.effectiveRecycledTons,
          effectiveCompostedTons: b.effectiveCompostedTons,
          effectiveSpecialRecoveryTons: b.effectiveSpecialRecoveryTons,
          effectiveLandfilledTons: b.effectiveLandfilledTons,
          netEmissionsMTCO2e: b.netEmissionsMTCO2e,
          annualCostUsd: b.annualCostUsd,
          epaCitation: b.epaCitation,
        })),
    });

    return {
      facilityName: sim.facilityName,
      totalCapexUsd: sim.totalCapexUsd,
      appliedInterventions: sim.appliedInterventions.map((i) => ({
        id: i.id,
        name: i.name,
        capexUsd: i.capexUsd,
      })),
      before: compactAudit(sim.before),
      after: compactAudit(sim.after),
      delta: structuredClone(sim.delta),
    };
  }

  getFacilityAuditState() {
    const sim = this.state.lastSimulation || this.computeSimulationSync();
    return {
      stateVersion: this.state.stateVersion,
      activeScenarioId: this.state.activeScenarioId,
      facilityName: this.state.manifest.facilityName || "Custom Waste Audit",
      mrfCliffThresholdPct: MRF_PHYSICS_DEFAULTS.contaminationCliffPct,
      selectedInterventions: Array.from(this.state.selectedInterventions),
      extraContaminationReductionPct: this.state.extraContaminationReductionPct,
      extraCaptureBoostPct: this.state.extraCaptureBoostPct,
      economicsConfig: { ...this.state.economicsConfig },
      scenarios: FACILITY_SCENARIOS.map((s) => ({
        id: s.id,
        name: s.name,
        sector: s.sector,
        summary: s.summary,
        recommendedInterventions: [...s.recommendedInterventions],
      })),
      interventionsCatalog: Object.values(INTERVENTION_CATALOG).map((item) => ({
        id: item.id,
        name: item.name,
        capexUsd: item.capexUsd,
        description: item.description,
      })),
      materialsCatalog: MATERIAL_LIST.map((m) => ({
        id: m.id,
        name: m.name,
        group: m.group,
        recyclableInSingleStream: m.recyclableInSingleStream,
        compostable: m.compostable,
        contaminantInRecycling: m.contaminantInRecycling,
        epaCitation: m.epaCitation,
        landfillFactorMTCO2e: m.factors.landfill,
        recyclingFactorMTCO2e: m.factors.recycling,
        compostingFactorMTCO2e: m.factors.composting,
      })),
      simulation: this.summarizeSimulation(sim),
      latestExport: this.state.latestExport ? { ...this.state.latestExport } : null,
      pageFacts: {
        epaWarmVersion: "v16",
        mrfCliffPct: 12.0,
        defaultLandfillTippingFeePerTonUsd: MRF_PHYSICS_DEFAULTS.landfillTippingFeePerTon,
        defaultMrfTippingFeePerTonUsd: MRF_PHYSICS_DEFAULTS.recyclingTippingFeePerTon,
        defaultContaminationSurchargePerTonUsd: MRF_PHYSICS_DEFAULTS.contaminationSurchargePerTon,
        dedicatedOccRebatePerTonUsd: MRF_PHYSICS_DEFAULTS.dedicatedOccRebatePerTon,
        runtimeMode: this.state.apiOnline ? "Live Node API" : "Client Engine",
        sampleCsvAvailable: true,
      },
    };
  }

  selectScenario(scenarioId) {
    const sc = this.state.scenarios.find((s) => s.id === scenarioId);
    if (!sc) {
      return {
        ok: false,
        reason: `Unknown facility scenario "${scenarioId}". Choose one of: ${DivertiqPage.scenarioIds().join(", ")}.`,
        field: "scenarioId",
      };
    }
    this.state.activeScenarioId = sc.id;
    this.state.manifest = structuredClone(sc.manifest);
    this.state.selectedInterventions = new Set(sc.recommendedInterventions);
    this.state.extraContaminationReductionPct = 0;
    this.state.extraCaptureBoostPct = 0;
    this.bumpVersion();

    this.els.sliderContam.value = "0";
    this.els.sliderContamVal.textContent = "0%";
    this.els.sliderCapture.value = "0";
    this.els.sliderCaptureVal.textContent = "0%";
    this.els.csvStatus.textContent = "";
    setClass(this.els.csvStatus, "error", false);

    this.renderScenarioTabs();
    this.renderInterventions();
    this.renderMaterialTable();
    const sim = this.computeSimulationSync();
    void this.runSimulation();

    return {
      ok: true,
      stateVersion: this.state.stateVersion,
      activeScenarioId: this.state.activeScenarioId,
      facilityName: sc.name,
      selectedInterventions: Array.from(this.state.selectedInterventions),
      simulation: this.summarizeSimulation(sim),
    };
  }

  setInterventions(interventionIds, options = {}) {
    if (!Array.isArray(interventionIds)) {
      return {
        ok: false,
        reason: "interventions must be an array of intervention IDs.",
        field: "interventions",
      };
    }
    const seen = new Set();
    for (const id of interventionIds) {
      if (!Object.hasOwn(INTERVENTION_CATALOG, id)) {
        return {
          ok: false,
          reason: `Unknown intervention "${id}". Choose from: ${DivertiqPage.interventionIds().join(", ")}.`,
          field: "interventions",
        };
      }
      if (seen.has(id)) {
        return {
          ok: false,
          reason: `Duplicate intervention "${id}". List each intervention ID at most once.`,
          field: "interventions",
        };
      }
      seen.add(id);
    }

    const overrideCheck = this.validateOverrides(options);
    if (!overrideCheck.ok) {
      return overrideCheck;
    }

    this.state.selectedInterventions = seen;
    this.applyValidatedOverrides(overrideCheck.values);
    this.bumpVersion();

    this.renderInterventions();
    const sim = this.computeSimulationSync();
    void this.runSimulation();

    return {
      ok: true,
      stateVersion: this.state.stateVersion,
      activeScenarioId: this.state.activeScenarioId,
      selectedInterventions: Array.from(this.state.selectedInterventions),
      extraContaminationReductionPct: this.state.extraContaminationReductionPct,
      extraCaptureBoostPct: this.state.extraCaptureBoostPct,
      economicsConfig: { ...this.state.economicsConfig },
      simulation: this.summarizeSimulation(sim),
    };
  }

  validateOverrides(options = {}) {
    const values = {};
    if (options.extraContaminationReductionPct !== undefined) {
      const val = Number(options.extraContaminationReductionPct);
      if (!Number.isFinite(val) || val < 0 || val > 100) {
        return {
          ok: false,
          reason: "Extra contamination reduction must be between 0% and 100%.",
          field: "extraContaminationReductionPct",
        };
      }
      values.extraContaminationReductionPct = Math.round(val);
    }
    if (options.extraCaptureBoostPct !== undefined) {
      const val = Number(options.extraCaptureBoostPct);
      if (!Number.isFinite(val) || val < 0 || val > 90) {
        return {
          ok: false,
          reason: "Extra recyclable capture boost must be between 0% and 90%.",
          field: "extraCaptureBoostPct",
        };
      }
      values.extraCaptureBoostPct = Math.round(val);
    }
    if (options.landfillTippingFeePerTon !== undefined) {
      const val = Number(options.landfillTippingFeePerTon);
      if (!Number.isFinite(val) || val < 10 || val > 500) {
        return {
          ok: false,
          reason: "Landfill tipping fee must be between $10 and $500 per ton.",
          field: "landfillTippingFeePerTon",
        };
      }
      values.landfillTippingFeePerTon = Math.round(val);
    }
    if (options.contaminationSurchargePerTon !== undefined) {
      const val = Number(options.contaminationSurchargePerTon);
      if (!Number.isFinite(val) || val < 0 || val > 500) {
        return {
          ok: false,
          reason: "MRF contamination surcharge must be between $0 and $500 per ton.",
          field: "contaminationSurchargePerTon",
        };
      }
      values.contaminationSurchargePerTon = Math.round(val);
    }
    return { ok: true, values };
  }

  applyValidatedOverrides(values) {
    if (values.extraContaminationReductionPct !== undefined) {
      this.state.extraContaminationReductionPct = values.extraContaminationReductionPct;
      this.els.sliderContam.value = String(values.extraContaminationReductionPct);
      this.els.sliderContamVal.textContent = `${values.extraContaminationReductionPct}%`;
    }
    if (values.extraCaptureBoostPct !== undefined) {
      this.state.extraCaptureBoostPct = values.extraCaptureBoostPct;
      this.els.sliderCapture.value = String(values.extraCaptureBoostPct);
      this.els.sliderCaptureVal.textContent = `${values.extraCaptureBoostPct}%`;
    }
    if (values.landfillTippingFeePerTon !== undefined) {
      this.state.economicsConfig.landfillTippingFeePerTon = values.landfillTippingFeePerTon;
      this.els.inputLandfillFee.value = String(values.landfillTippingFeePerTon);
    }
    if (values.contaminationSurchargePerTon !== undefined) {
      this.state.economicsConfig.contaminationSurchargePerTon = values.contaminationSurchargePerTon;
      this.els.inputSurcharge.value = String(values.contaminationSurchargePerTon);
    }
  }

  setContaminationOverride(options = {}) {
    const check = this.validateOverrides(options);
    if (!check.ok) {
      return check;
    }
    if (Object.keys(check.values).length === 0) {
      return {
        ok: false,
        reason: "Provide at least one parameter to adjust (contamination reduction, capture boost, landfill fee, or MRF surcharge).",
        field: "extraContaminationReductionPct",
      };
    }
    this.applyValidatedOverrides(check.values);
    this.bumpVersion();
    const sim = this.computeSimulationSync();
    void this.runSimulation();
    return {
      ok: true,
      stateVersion: this.state.stateVersion,
      extraContaminationReductionPct: this.state.extraContaminationReductionPct,
      extraCaptureBoostPct: this.state.extraCaptureBoostPct,
      economicsConfig: { ...this.state.economicsConfig },
      simulation: this.summarizeSimulation(sim),
    };
  }

  resetRecommended() {
    const active = this.state.scenarios.find((s) => s.id === this.state.activeScenarioId) || this.state.scenarios[0];
    return this.selectScenario(active.id);
  }

  importSampleHaulerCsv(csvText = "", sourceLabel = "") {
    const hasCustomCsv = typeof csvText === "string" && csvText.trim().length > 0;
    const textToParse = hasCustomCsv ? csvText : SAMPLE_HAULER_CSV;
    const label = (typeof sourceLabel === "string" && sourceLabel.trim())
      ? sourceLabel.trim()
      : (hasCustomCsv ? "Uploaded Waste Manifest" : "Sample Commercial Hauler Manifest");

    try {
      const parsed = parseWasteManifestCsv(textToParse, label);
      const loadedStreamCount = parsed.streams.length;
      this.state.manifest = {
        facilityName: parsed.facilityName,
        streams: parsed.streams.map((s) => ({ ...s })),
      };
      this.state.activeScenarioId = "custom";
      this.bumpVersion();

      this.els.csvTextarea.value = textToParse;
      this.els.csvStatus.textContent = `Loaded ${loadedStreamCount} material streams from ${label}.`;
      setClass(this.els.csvStatus, "error", false);

      this.renderScenarioTabs();
      this.renderMaterialTable();
      const sim = this.computeSimulationSync();
      void this.runSimulation();

      return {
        ok: true,
        stateVersion: this.state.stateVersion,
        sourceLabel: label,
        loadedStreamCount,
        activeScenarioId: this.state.activeScenarioId,
        simulation: this.summarizeSimulation(sim),
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to parse CSV.";
      this.els.csvStatus.textContent = message;
      setClass(this.els.csvStatus, "error", true);
      return {
        ok: false,
        reason: message,
        field: "csvText",
      };
    }
  }

  checkExportAuditCsv({ filenamePrefix, expectedVersion } = {}) {
    if (!this.state.lastSimulation) {
      return {
        ok: false,
        reason: "No facility audit simulation is available to export yet.",
        field: "expectedVersion",
      };
    }
    if (expectedVersion !== undefined && expectedVersion !== null) {
      const expectedNum = Number(expectedVersion);
      if (!Number.isInteger(expectedNum) || expectedNum !== this.state.stateVersion) {
        return {
          ok: false,
          reason: `The audit state changed since you read it (expected version ${expectedVersion}, current version is ${this.state.stateVersion}). Read the audit state again before exporting.`,
          field: "expectedVersion",
        };
      }
    }
    let prefix = `divertiq-${this.state.activeScenarioId}`;
    if (filenamePrefix !== undefined && filenamePrefix !== null && String(filenamePrefix).trim() !== "") {
      const cleaned = String(filenamePrefix).trim();
      if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,47}$/.test(cleaned)) {
        return {
          ok: false,
          reason: "Filename prefix must start with a letter or digit and use only letters, digits, hyphens, or underscores (max 48 characters).",
          field: "filenamePrefix",
        };
      }
      prefix = cleaned;
    }

    const sim = this.state.lastSimulation;
    const filename = `${prefix}-audit.csv`;
    return {
      ok: true,
      filename,
      facilityName: sim.facilityName,
      scenarioId: this.state.activeScenarioId,
      stateVersion: this.state.stateVersion,
      rowCount: sim.after.breakdown.length,
      totalTons: sim.after.totalTons,
      mrfRejected: sim.after.mrfBin.mrfRejected,
      contaminationRatePct: sim.after.mrfBin.contaminationRatePct,
      diversionAfterPct: sim.after.diversionRatePct,
      mtco2ePreventedPerYear: sim.delta.mtco2ePreventedPerYear,
      annualCostSavingsUsd: sim.delta.annualCostSavingsUsd,
    };
  }

  exportAuditCsv(options = {}) {
    const check = this.checkExportAuditCsv(options);
    if (!check.ok) {
      return check;
    }
    const csv = formatAuditAsCsv(this.state.lastSimulation.after);
    this.triggerDownload(check.filename, csv, "text/csv;charset=utf-8");
    const receipt = {
      ok: true,
      exported: true,
      filename: check.filename,
      facilityName: check.facilityName,
      scenarioId: check.scenarioId,
      stateVersion: check.stateVersion,
      rowCount: check.rowCount,
      totalTons: check.totalTons,
      mrfRejected: check.mrfRejected,
      contaminationRatePct: check.contaminationRatePct,
      diversionAfterPct: check.diversionAfterPct,
      mtco2ePreventedPerYear: check.mtco2ePreventedPerYear,
      annualCostSavingsUsd: check.annualCostSavingsUsd,
    };
    this.state.latestExport = receipt;
    return receipt;
  }

  exportAuditJson() {
    if (!this.state.lastSimulation) return null;
    const filename = `divertiq-${this.state.activeScenarioId}-simulation.json`;
    const content = JSON.stringify(this.state.lastSimulation, null, 2);
    this.triggerDownload(filename, content, "application/json;charset=utf-8");
    return { ok: true, filename };
  }

  triggerDownload(filename, content, mimeType) {
    this.state.lastDownload = { filename, mimeType, bytes: content.length, content };
    if (typeof Blob === "undefined" || typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
      return;
    }
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = this.doc.createElement("a");
    a.href = url;
    a.download = filename;
    this.doc.body.append(a);
    if (typeof a.click === "function") {
      a.click();
    }
    a.remove();
    URL.revokeObjectURL(url);
  }

  getStreamRow(materialId) {
    let row = this.state.manifest.streams.find((s) => s.materialId === materialId);
    if (!row) {
      row = {
        materialId,
        tonsToLandfill: 0,
        tonsToRecycling: 0,
        tonsToCompost: 0,
        tonsToSpecialRecovery: 0,
      };
      this.state.manifest.streams.push(row);
    }
    return row;
  }

  renderScenarioTabs() {
    this.els.scenarioSwitcher.replaceChildren();
    for (const sc of this.state.scenarios) {
      const btn = this.doc.createElement("button");
      btn.type = "button";
      btn.className = `scenario-tab ${sc.id === this.state.activeScenarioId ? "active" : ""}`;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", sc.id === this.state.activeScenarioId ? "true" : "false");

      const sector = this.doc.createElement("div");
      sector.className = "scenario-sector";
      sector.textContent = sc.sector;

      const name = this.doc.createElement("div");
      name.className = "scenario-name";
      name.textContent = sc.name;

      btn.append(sector, name);
      btn.addEventListener("click", () => {
        this.selectScenario(sc.id);
      });
      this.els.scenarioSwitcher.append(btn);
    }
  }

  renderInterventions() {
    this.els.interventionList.replaceChildren();
    this.interventionCheckboxes.clear();

    for (const item of Object.values(INTERVENTION_CATALOG)) {
      const checked = this.state.selectedInterventions.has(item.id);
      const label = this.doc.createElement("label");
      label.className = `intervention-item ${checked ? "active" : ""}`;

      const checkbox = this.doc.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = checked;
      checkbox.defaultChecked = checked;

      const body = this.doc.createElement("div");
      const titleRow = this.doc.createElement("div");
      titleRow.className = "int-title-row";

      const titleSpan = this.doc.createElement("span");
      titleSpan.textContent = item.name;

      const capexSpan = this.doc.createElement("span");
      capexSpan.className = "int-capex";
      capexSpan.textContent = `${fmtUsd(item.capexUsd)} Capex`;

      titleRow.append(titleSpan, capexSpan);

      const desc = this.doc.createElement("div");
      desc.className = "int-desc";
      desc.textContent = item.description;

      body.append(titleRow, desc);
      label.append(checkbox, body);

      checkbox.addEventListener("change", () => {
        const next = new Set(this.state.selectedInterventions);
        if (checkbox.checked) {
          next.add(item.id);
        } else {
          next.delete(item.id);
        }
        this.setInterventions(Array.from(next));
      });

      this.interventionCheckboxes.set(item.id, checkbox);
      this.els.interventionList.append(label);
    }
  }

  renderMaterialTable() {
    this.els.materialTbody.replaceChildren();
    this.materialRowRefs.clear();

    for (const mat of MATERIAL_LIST) {
      const stream = this.getStreamRow(mat.id);
      const tr = this.doc.createElement("tr");
      tr.dataset.materialId = mat.id;

      const matTd = this.doc.createElement("td");
      const matTitle = this.doc.createElement("div");
      matTitle.className = "mat-title";
      matTitle.textContent = mat.name;
      if (mat.contaminantInRecycling) {
        const badge = this.doc.createElement("span");
        badge.className = "contam-badge";
        badge.textContent = "MRF Contaminant";
        matTitle.append(badge);
      }
      const cite = this.doc.createElement("span");
      cite.className = "mat-cite";
      cite.textContent = mat.epaCitation;
      matTd.append(matTitle, cite);
      tr.append(matTd);

      const makeInputCell = (field, value, disabled = false) => {
        const td = this.doc.createElement("td");
        td.className = "num";
        const inp = this.doc.createElement("input");
        inp.className = "ton-input";
        inp.dataset.field = field;
        inp.type = "number";
        inp.min = "0";
        inp.step = "0.5";
        inp.value = String(value || 0);
        inp.disabled = Boolean(disabled);
        inp.addEventListener("input", () => {
          const val = Math.max(0, Number(inp.value) || 0);
          stream[field] = val;
          this.state.activeScenarioId = "custom";
          this.bumpVersion();
          this.renderScenarioTabs();
          this.computeSimulationSync();
          void this.runSimulation();
        });
        td.append(inp);
        tr.append(td);
      };

      makeInputCell("tonsToLandfill", stream.tonsToLandfill, false);
      makeInputCell("tonsToRecycling", stream.tonsToRecycling, false);
      makeInputCell("tonsToCompost", stream.tonsToCompost, !mat.compostable);
      makeInputCell("tonsToSpecialRecovery", stream.tonsToSpecialRecovery, false);

      const makeOutputCell = () => {
        const td = this.doc.createElement("td");
        td.className = "num";
        td.textContent = "--";
        tr.append(td);
        return td;
      };

      const beforeDiv = makeOutputCell();
      const afterDiv = makeOutputCell();
      const afterCo2 = makeOutputCell();
      const afterCost = makeOutputCell();

      this.materialRowRefs.set(mat.id, { beforeDiv, afterDiv, afterCo2, afterCost });
      this.els.materialTbody.append(tr);
    }
  }

  updateTableOutputs(sim) {
    const beforeMap = new Map(sim.before.breakdown.map((b) => [b.materialId, b]));
    const afterMap = new Map(sim.after.breakdown.map((b) => [b.materialId, b]));

    for (const [id, cells] of this.materialRowRefs) {
      const b = beforeMap.get(id);
      const a = afterMap.get(id);

      const bDiv = b
        ? b.effectiveRecycledTons + b.effectiveCompostedTons + b.effectiveAdTons + b.effectiveSpecialRecoveryTons
        : 0;
      const aDiv = a
        ? a.effectiveRecycledTons + a.effectiveCompostedTons + a.effectiveAdTons + a.effectiveSpecialRecoveryTons
        : 0;

      cells.beforeDiv.textContent = fmtNum(bDiv, 1);
      cells.afterDiv.textContent = fmtNum(aDiv, 1);
      cells.afterCo2.textContent = a ? fmtNum(a.netEmissionsMTCO2e, 1) : "0.0";
      cells.afterCost.textContent = a ? fmtUsd(a.annualCostUsd) : "$0";
    }
  }

  renderCliffChart(sim) {
    const svg = this.els.cliffSvg;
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

      <rect x="${cliffX}" y="${pad.top}" width="${pad.left + innerW - cliffX}" height="${innerH}" fill="url(#cliffZoneGrad)" />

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

      <line x1="${cliffX}" y1="${pad.top}" x2="${cliffX}" y2="${pad.top + innerH}" stroke="#B91C1C" stroke-width="1.6" stroke-dasharray="5 4" />
      <rect x="${cliffX + 6}" y="${pad.top + 4}" width="114" height="19" rx="5" fill="#FDFCF9" stroke="rgba(185, 28, 28, 0.35)" />
      <text x="${cliffX + 12}" y="${pad.top + 17}" fill="#B91C1C" font-size="10.5" font-weight="600" font-family="JetBrains Mono, monospace">12.0% MRF CLIFF</text>

      <path d="${divAreaPath}" fill="url(#divAreaGrad)" />
      <path d="${costPath}" fill="none" stroke="#B45309" stroke-width="2.1" stroke-dasharray="5 3" opacity="0.9" />
      <path d="${divPath}" fill="none" stroke="#14532D" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" />

      <circle cx="${beforeX}" cy="${beforeY}" r="6.5" fill="#B91C1C" stroke="#FDFCF9" stroke-width="2.2" />
      <text x="${beforeLabelX}" y="${beforeLabelY}" text-anchor="${beforeLabelAnchor}" fill="#991B1B" font-size="11" font-weight="600" font-family="JetBrains Mono, monospace" style="font-variant-numeric: tabular-nums">
        ${beforeLabelText}
      </text>

      <circle cx="${afterX}" cy="${afterY}" r="7" fill="#14532D" stroke="#FDFCF9" stroke-width="2.2" />
      <text x="${afterLabelX}" y="${afterLabelY}" text-anchor="${afterLabelAnchor}" fill="#14532D" font-size="11" font-weight="600" font-family="JetBrains Mono, monospace" style="font-variant-numeric: tabular-nums">
        ${afterLabelText}
      </text>

      <text x="${pad.left + innerW / 2}" y="${H - 6}" text-anchor="middle" fill="#334155" font-size="11" font-weight="500" font-family="Plus Jakarta Sans, sans-serif">
        Single-Stream Recycling Bin Contamination (%)
      </text>
      <text x="${pad.left + innerW + 8}" y="${pad.top + 12}" fill="#B45309" font-size="10.5" font-weight="600" font-family="JetBrains Mono, monospace" style="font-variant-numeric: tabular-nums">
        $${Math.round(maxCost / 1000)}k
      </text>
    `;
  }

  renderSimulation(sim) {
    const { before, after, delta } = sim;

    this.els.kpiDiversionAfter.textContent = `${fmtNum(after.diversionRatePct, 1)}%`;
    this.els.kpiDiversionDelta.textContent = `${delta.diversionGainPct >= 0 ? "+" : ""}${fmtNum(delta.diversionGainPct, 1)}%`;
    this.els.kpiDiversionBefore.textContent = `${fmtNum(before.diversionRatePct, 1)}%`;
    this.els.kpiDivertedTons.textContent = fmtNum(after.divertedTons, 1);
    this.els.kpiTotalTons.textContent = fmtNum(after.totalTons, 1);

    if (after.mrfBin.mrfRejected) {
      this.els.cliffStatusPill.textContent = `MRF REJECTED (${after.mrfBin.contaminationRatePct}%)`;
      this.els.cliffStatusPill.className = "cliff-pill cliff-rejected";
    } else {
      this.els.cliffStatusPill.textContent = `MRF PASSED (${after.mrfBin.contaminationRatePct}%)`;
      this.els.cliffStatusPill.className = "cliff-pill cliff-passed";
    }

    this.els.kpiCo2Saved.textContent = fmtNum(delta.mtco2ePreventedPerYear, 1);
    this.els.kpiCo2Before.textContent = fmtNum(before.emissions.netEmissionsMTCO2e, 1);
    this.els.kpiCo2After.textContent = fmtNum(after.emissions.netEmissionsMTCO2e, 1);

    this.els.kpiCostSavings.textContent = fmtUsd(delta.annualCostSavingsUsd);
    this.els.kpiCostBefore.textContent = fmtUsd(before.economics.annualCostUsd);
    this.els.kpiCostAfter.textContent = fmtUsd(after.economics.annualCostUsd);

    if (before.mrfBin.mrfSurchargeUsd > 0) {
      this.els.kpiSurchargeBadge.textContent = `Avoids ${fmtUsd(before.mrfBin.mrfSurchargeUsd)} Penalty`;
      this.els.kpiSurchargeBadge.className = after.mrfBin.mrfRejected ? "kpi-tag warning" : "kpi-tag";
    } else {
      this.els.kpiSurchargeBadge.textContent = "Clean Tipping Delta";
      this.els.kpiSurchargeBadge.className = "kpi-tag";
    }

    this.els.kpiPayback.textContent =
      delta.paybackMonths === null ? "N/A" : fmtNum(delta.paybackMonths, 1);
    this.els.kpiCapex.textContent = fmtUsd(sim.totalCapexUsd);
    this.els.kpiContamBefore.textContent = `${fmtNum(before.mrfBin.contaminationRatePct, 1)}%`;
    this.els.kpiContamAfter.textContent = `${fmtNum(after.mrfBin.contaminationRatePct, 1)}%`;

    setClass(this.els.cliffNarrative, "is-rejected", Boolean(after.mrfBin.mrfRejected));
    if (delta.cliffResolved) {
      this.els.cliffNarrative.textContent = `Cliff Resolved: Baseline single-stream bin contamination of ${before.mrfBin.contaminationRatePct}% triggered full MRF rejection (+${fmtUsd(before.mrfBin.mrfSurchargeUsd)}/yr surcharge). Selected interventions drop contamination to ${after.mrfBin.contaminationRatePct}%, restoring MRF recovery and avoiding ${fmtNum(delta.mtco2ePreventedPerYear, 1)} MTCO2e/yr.`;
      this.els.cliffNarrative.innerHTML = `<span class="status-pass">Cliff Resolved:</span> Baseline single-stream bin contamination of <strong>${before.mrfBin.contaminationRatePct}%</strong> triggered full MRF rejection (+${fmtUsd(before.mrfBin.mrfSurchargeUsd)}/yr surcharge). Selected interventions drop contamination to <strong>${after.mrfBin.contaminationRatePct}%</strong>, restoring MRF recovery and avoiding <strong>${fmtNum(delta.mtco2ePreventedPerYear, 1)} MTCO2e/yr</strong>.`;
    } else if (after.mrfBin.mrfRejected) {
      this.els.cliffNarrative.textContent = `MRF Rejection Active: Post-intervention contamination (${after.mrfBin.contaminationRatePct}%) remains above the ${after.mrfBin.contaminationCliffPct}% MRF threshold. Enable additional organics diversion or contamination reduction to cross back below 12.0%.`;
      this.els.cliffNarrative.innerHTML = `<span class="status-fail">MRF Rejection Active:</span> Post-intervention contamination (<strong>${after.mrfBin.contaminationRatePct}%</strong>) remains above the <strong>${after.mrfBin.contaminationCliffPct}%</strong> MRF threshold. Enable additional organics diversion or contamination reduction to cross back below 12.0%.`;
    } else {
      this.els.cliffNarrative.textContent = `MRF Compliant: Contamination is ${after.mrfBin.contaminationRatePct}% (${fmtNum(after.mrfBin.headroomToCliffPct, 1)}% headroom below the 12.0% rejection cliff), delivering ${fmtUsd(delta.annualCostSavingsUsd)}/yr net hauling savings.`;
      this.els.cliffNarrative.innerHTML = `<span class="status-pass">MRF Compliant:</span> Contamination is <strong>${after.mrfBin.contaminationRatePct}%</strong> (${fmtNum(after.mrfBin.headroomToCliffPct, 1)}% headroom below the 12.0% rejection cliff), delivering <strong>${fmtUsd(delta.annualCostSavingsUsd)}/yr</strong> net hauling savings.`;
    }

    this.updateTableOutputs(sim);
    this.renderCliffChart(sim);
  }

  renderCitations() {
    this.els.citationsGrid.replaceChildren();
    for (const mat of MATERIAL_LIST) {
      const div = this.doc.createElement("div");
      div.className = "cite-card";

      const title = this.doc.createElement("strong");
      title.textContent = mat.name;

      const citeMeta = this.doc.createElement("div");
      citeMeta.className = "cite-meta";
      citeMeta.textContent = mat.epaCitation;

      const factorMeta = this.doc.createElement("div");
      factorMeta.className = "cite-meta";
      factorMeta.textContent = `Landfill: ${mat.factors.landfill} · Recycle: ${mat.factors.recycling ?? "N/A"} · Compost: ${mat.factors.composting ?? "N/A"} MTCO2e/t`;

      div.append(title, citeMeta, factorMeta);
      this.els.citationsGrid.append(div);
    }
  }

  bindEvents() {
    this.els.sliderContam.addEventListener("input", () => {
      this.setContaminationOverride({
        extraContaminationReductionPct: Number(this.els.sliderContam.value),
      });
    });

    this.els.sliderCapture.addEventListener("input", () => {
      this.setContaminationOverride({
        extraCaptureBoostPct: Number(this.els.sliderCapture.value),
      });
    });

    this.els.inputLandfillFee.addEventListener("input", () => {
      const val = Number(this.els.inputLandfillFee.value);
      if (Number.isFinite(val) && val >= 10 && val <= 500) {
        this.setContaminationOverride({ landfillTippingFeePerTon: val });
      }
    });

    this.els.inputSurcharge.addEventListener("input", () => {
      const val = Number(this.els.inputSurcharge.value);
      if (Number.isFinite(val) && val >= 0 && val <= 500) {
        this.setContaminationOverride({ contaminationSurchargePerTon: val });
      }
    });

    this.els.resetRecommendedBtn.addEventListener("click", () => {
      this.resetRecommended();
    });

    this.els.exportCsvBtn.addEventListener("click", () => {
      this.exportAuditCsv({ expectedVersion: this.state.stateVersion });
    });

    this.els.exportJsonBtn.addEventListener("click", () => {
      this.exportAuditJson();
    });

    this.els.csvFileInput.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      this.importSampleHaulerCsv(text, file.name);
    });

    this.els.parseCsvBtn.addEventListener("click", () => {
      this.importSampleHaulerCsv(this.els.csvTextarea.value, "Pasted Waste Manifest");
    });

    this.els.loadSampleCsvBtn.addEventListener("click", () => {
      this.importSampleHaulerCsv("", "Sample Commercial Hauler Manifest");
    });

    this.els.csvDropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      setClass(this.els.csvDropzone, "dragover", true);
    });
    this.els.csvDropzone.addEventListener("dragleave", () => {
      setClass(this.els.csvDropzone, "dragover", false);
    });
    this.els.csvDropzone.addEventListener("drop", async (e) => {
      e.preventDefault();
      setClass(this.els.csvDropzone, "dragover", false);
      const file = e.dataTransfer?.files?.[0];
      if (!file) return;
      const text = await file.text();
      this.importSampleHaulerCsv(text, file.name);
    });
  }

  setupScrollReveals() {
    if (typeof window === "undefined") return;
    const nodes = Array.from(this.doc.querySelectorAll(".reveal"));
    nodes.forEach((n, idx) => {
      setTimeout(() => {
        n.classList.add("visible");
      }, Math.min(idx * 45, 220));
    });
  }

  start() {
    this.renderScenarioTabs();
    this.renderInterventions();
    this.renderMaterialTable();
    this.renderCitations();
    this.bindEvents();
    this.setupScrollReveals();
    this.computeSimulationSync();
    if (typeof window !== "undefined") {
      void this.probeApiHealth().then(() => this.runSimulation());
    } else {
      this.els.runtimeLabel.textContent = "Client Engine";
    }
  }
}

export class App {
  static page = null;

  static start(doc) {
    const page = new DivertiqPage(doc);
    page.start();
    return page;
  }
}

App.page = App.start(document);
