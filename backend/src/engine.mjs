import {
  EPA_WARM_VERSION,
  MATERIALS,
  MATERIAL_LIST,
  MRF_PHYSICS_DEFAULTS,
  resolveMaterialId,
} from "./epaWarmData.mjs";

export const INTERVENTION_CATALOG = Object.freeze({
  liquidPourStations: {
    id: "liquidPourStations",
    name: "Liquid-Pour Stations & Color-Coded Signage",
    capexUsd: 3200,
    description:
      "Installs liquid-drain stations and visual sortation signage at bin banks, cutting food/liquid MRF contamination by 45%.",
  },
  smartBinSorting: {
    id: "smartBinSorting",
    name: "Optical Smart-Bin & Dual-Stream Partitioning",
    capexUsd: 24000,
    description:
      "Optical contamination alerts and dual-stream fiber/container separation, cutting bin contamination by 72% and recovering 55% of mis-sorted recyclables.",
  },
  organicsComposting: {
    id: "organicsComposting",
    name: "Pre/Post-Consumer Organics Composting Program",
    capexUsd: 14500,
    description:
      "Dedicated organics carts and commercial compost hauling, diverting 75% of landfilled organics and pulling 60% of food/yard waste out of recycling bins.",
  },
  occBaler: {
    id: "occBaler",
    name: "Dedicated Cardboard Baler (Clean OCC Route)",
    capexUsd: 14000,
    description:
      "Bales 85% of corrugated cardboard directly for mill rebate (-$65/ton credit), bypassing single-stream MRF contamination risk.",
  },
  ewasteWoodRecovery: {
    id: "ewasteWoodRecovery",
    name: "Certified R2 E-Waste & C&D Wood Recovery",
    capexUsd: 4500,
    description:
      "Routes 90% of electronics and 80% of dimensional lumber to certified recovery streams, keeping heavy items out of MRF sorters.",
  },
});

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function round3(n) {
  return Math.round((Number(n) + Number.EPSILON) * 1000) / 1000;
}

export function normalizeEconomicsConfig(overrides = {}) {
  return {
    contaminationCliffPct:
      Number.isFinite(Number(overrides.contaminationCliffPct)) &&
      Number(overrides.contaminationCliffPct) > 0 &&
      Number(overrides.contaminationCliffPct) <= 100
        ? Number(overrides.contaminationCliffPct)
        : MRF_PHYSICS_DEFAULTS.contaminationCliffPct,
    contaminationSurchargePerTon:
      Number.isFinite(Number(overrides.contaminationSurchargePerTon)) &&
      Number(overrides.contaminationSurchargePerTon) >= 0
        ? Number(overrides.contaminationSurchargePerTon)
        : MRF_PHYSICS_DEFAULTS.contaminationSurchargePerTon,
    residueHandlingFeePerTon:
      Number.isFinite(Number(overrides.residueHandlingFeePerTon)) &&
      Number(overrides.residueHandlingFeePerTon) >= 0
        ? Number(overrides.residueHandlingFeePerTon)
        : MRF_PHYSICS_DEFAULTS.residueHandlingFeePerTon,
    landfillTippingFeePerTon:
      Number.isFinite(Number(overrides.landfillTippingFeePerTon)) &&
      Number(overrides.landfillTippingFeePerTon) >= 0
        ? Number(overrides.landfillTippingFeePerTon)
        : MRF_PHYSICS_DEFAULTS.landfillTippingFeePerTon,
    recyclingTippingFeePerTon:
      Number.isFinite(Number(overrides.recyclingTippingFeePerTon)) &&
      Number(overrides.recyclingTippingFeePerTon) >= 0
        ? Number(overrides.recyclingTippingFeePerTon)
        : MRF_PHYSICS_DEFAULTS.recyclingTippingFeePerTon,
    compostingTippingFeePerTon:
      Number.isFinite(Number(overrides.compostingTippingFeePerTon)) &&
      Number(overrides.compostingTippingFeePerTon) >= 0
        ? Number(overrides.compostingTippingFeePerTon)
        : MRF_PHYSICS_DEFAULTS.compostingTippingFeePerTon,
    anaerobicDigestionTippingFeePerTon:
      Number.isFinite(Number(overrides.anaerobicDigestionTippingFeePerTon)) &&
      Number(overrides.anaerobicDigestionTippingFeePerTon) >= 0
        ? Number(overrides.anaerobicDigestionTippingFeePerTon)
        : MRF_PHYSICS_DEFAULTS.anaerobicDigestionTippingFeePerTon,
    combustionTippingFeePerTon:
      Number.isFinite(Number(overrides.combustionTippingFeePerTon)) &&
      Number(overrides.combustionTippingFeePerTon) >= 0
        ? Number(overrides.combustionTippingFeePerTon)
        : MRF_PHYSICS_DEFAULTS.combustionTippingFeePerTon,
    dedicatedOccRebatePerTon:
      Number.isFinite(Number(overrides.dedicatedOccRebatePerTon))
        ? Number(overrides.dedicatedOccRebatePerTon)
        : MRF_PHYSICS_DEFAULTS.dedicatedOccRebatePerTon,
    ewasteRecoveryFeePerTon:
      Number.isFinite(Number(overrides.ewasteRecoveryFeePerTon)) &&
      Number(overrides.ewasteRecoveryFeePerTon) >= 0
        ? Number(overrides.ewasteRecoveryFeePerTon)
        : MRF_PHYSICS_DEFAULTS.ewasteRecoveryFeePerTon,
    woodRecoveryFeePerTon:
      Number.isFinite(Number(overrides.woodRecoveryFeePerTon)) &&
      Number(overrides.woodRecoveryFeePerTon) >= 0
        ? Number(overrides.woodRecoveryFeePerTon)
        : MRF_PHYSICS_DEFAULTS.woodRecoveryFeePerTon,
  };
}

function parseNonNegNumber(value, fieldName, rowIndex) {
  if (value === undefined || value === null || value === "") return 0;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new Error(
      `Invalid ${fieldName} at row ${rowIndex + 1}: must be a non-negative finite number.`
    );
  }
  return num;
}

/**
 * Normalizes and aggregates raw stream entries by materialId while preserving exact tonnage.
 */
export function normalizeStreams(streams) {
  if (!Array.isArray(streams) || streams.length === 0) {
    throw new Error("Audit manifest requires a non-empty 'streams' array.");
  }

  const merged = new Map();
  for (let i = 0; i < streams.length; i += 1) {
    const row = streams[i];
    if (!row || typeof row !== "object") {
      throw new Error(`Invalid stream entry at index ${i}.`);
    }
    const rawId = row.materialId || row.material || row.name;
    const materialId = resolveMaterialId(rawId);
    if (!materialId) {
      throw new Error(
        `Unknown waste material "${rawId}" at row ${i + 1}.`
      );
    }
    const mat = MATERIALS[materialId];

    const tonsToLandfill = parseNonNegNumber(row.tonsToLandfill, "tonsToLandfill", i);
    const tonsToRecycling = parseNonNegNumber(row.tonsToRecycling, "tonsToRecycling", i);
    const tonsToCompost = parseNonNegNumber(row.tonsToCompost, "tonsToCompost", i);
    const tonsToAnaerobicDigestion = parseNonNegNumber(
      row.tonsToAnaerobicDigestion,
      "tonsToAnaerobicDigestion",
      i
    );
    const tonsToSpecialRecovery = parseNonNegNumber(
      row.tonsToSpecialRecovery,
      "tonsToSpecialRecovery",
      i
    );
    const tonsToCombustion = parseNonNegNumber(row.tonsToCombustion, "tonsToCombustion", i);

    if ((tonsToCompost > 0 || tonsToAnaerobicDigestion > 0) && !mat.compostable) {
      throw new Error(
        `Material "${mat.name}" at row ${i + 1} cannot be routed to composting/anaerobic digestion.`
      );
    }

    const existing = merged.get(materialId) || {
      materialId,
      tonsToLandfill: 0,
      tonsToRecycling: 0,
      tonsToCompost: 0,
      tonsToAnaerobicDigestion: 0,
      tonsToSpecialRecovery: 0,
      tonsToCombustion: 0,
    };

    existing.tonsToLandfill += tonsToLandfill;
    existing.tonsToRecycling += tonsToRecycling;
    existing.tonsToCompost += tonsToCompost;
    existing.tonsToAnaerobicDigestion += tonsToAnaerobicDigestion;
    existing.tonsToSpecialRecovery += tonsToSpecialRecovery;
    existing.tonsToCombustion += tonsToCombustion;
    merged.set(materialId, existing);
  }

  return Array.from(merged.values());
}

/**
 * Deterministic Waste-Stream Audit & MRF Contamination Cliff Evaluator.
 */
export function evaluateAudit(manifest, economicsOverrides = {}) {
  const config = normalizeEconomicsConfig(economicsOverrides);
  const streams = normalizeStreams(manifest?.streams);

  let cleanRecyclablesInBinTons = 0;
  let recyclingBinContaminantTons = 0;

  for (const s of streams) {
    const mat = MATERIALS[s.materialId];
    if (s.tonsToRecycling > 0) {
      if (mat.recyclableInSingleStream) {
        cleanRecyclablesInBinTons += s.tonsToRecycling;
      } else {
        recyclingBinContaminantTons += s.tonsToRecycling;
      }
    }
  }

  const totalRecyclingBinTons =
    cleanRecyclablesInBinTons + recyclingBinContaminantTons;
  const contaminationRatePct =
    totalRecyclingBinTons > 0
      ? (recyclingBinContaminantTons / totalRecyclingBinTons) * 100
      : 0;
  const mrfRejected =
    totalRecyclingBinTons > 0 &&
    contaminationRatePct > config.contaminationCliffPct;

  let totalTons = 0;
  let divertedTons = 0;
  let landfilledTons = 0;
  let combustedTons = 0;
  let actuallyRecycledTons = 0;
  let compostedTons = 0;
  let adTons = 0;
  let specialRecoveryTons = 0;

  let netEmissionsMTCO2e = 0;
  let allLandfillEmissionsMTCO2e = 0;
  let annualCostUsd = 0;
  let allLandfillCostUsd = 0;
  let mrfSurchargeUsd = 0;

  const breakdown = [];
  const citations = new Set();

  for (const s of streams) {
    const mat = MATERIALS[s.materialId];
    citations.add(mat.epaCitation);

    const rowTotalTons =
      s.tonsToLandfill +
      s.tonsToRecycling +
      s.tonsToCompost +
      s.tonsToAnaerobicDigestion +
      s.tonsToSpecialRecovery +
      s.tonsToCombustion;

    if (rowTotalTons === 0) continue;

    let effRecyclingTons = 0;
    let effLandfillTons = s.tonsToLandfill;
    let effCompostTons = s.tonsToCompost;
    let effAdTons = s.tonsToAnaerobicDigestion;
    let effSpecialTons = s.tonsToSpecialRecovery;
    let effCombustionTons = s.tonsToCombustion;
    let rowMrfSurchargeUsd = 0;
    let rowResidueHandlingUsd = 0;

    if (s.tonsToRecycling > 0) {
      if (mrfRejected) {
        // Entire MRF bin load rejected -> downgraded to landfill + contamination surcharge
        effLandfillTons += s.tonsToRecycling;
        rowMrfSurchargeUsd =
          s.tonsToRecycling * config.contaminationSurchargePerTon;
      } else if (mat.recyclableInSingleStream) {
        effRecyclingTons += s.tonsToRecycling;
      } else {
        // Contaminant screened out at MRF as landfill residue
        effLandfillTons += s.tonsToRecycling;
        rowResidueHandlingUsd =
          s.tonsToRecycling * config.residueHandlingFeePerTon;
      }
    }

    const rowDivertedTons =
      effRecyclingTons + effCompostTons + effAdTons + effSpecialTons;

    // EPA WARM v16 emissions calculation
    const landfillEmission = effLandfillTons * mat.factors.landfill;
    const recyclingEmission =
      effRecyclingTons * (mat.factors.recycling ?? mat.factors.landfill);
    const compostEmission =
      effCompostTons * (mat.factors.composting ?? mat.factors.landfill);
    const adEmission =
      effAdTons * (mat.factors.anaerobic_digestion ?? mat.factors.landfill);
    const specialEmission =
      effSpecialTons *
      (mat.factors.recycling ?? mat.factors.source_reduction ?? mat.factors.landfill);
    const combustionEmission =
      effCombustionTons * (mat.factors.combustion ?? mat.factors.landfill);

    const rowNetEmissionsMTCO2e =
      landfillEmission +
      recyclingEmission +
      compostEmission +
      adEmission +
      specialEmission +
      combustionEmission;

    const rowAllLandfillEmissionsMTCO2e = rowTotalTons * mat.factors.landfill;

    // Tipping fee & hauling economics
    let specialFeePerTon = config.recyclingTippingFeePerTon;
    if (s.materialId === "corrugated_cardboard") {
      specialFeePerTon = config.dedicatedOccRebatePerTon;
    } else if (s.materialId === "ewaste") {
      specialFeePerTon = config.ewasteRecoveryFeePerTon;
    } else if (s.materialId === "construction_wood") {
      specialFeePerTon = config.woodRecoveryFeePerTon;
    }

    const rowCostUsd =
      effLandfillTons * config.landfillTippingFeePerTon +
      rowMrfSurchargeUsd +
      rowResidueHandlingUsd +
      effRecyclingTons * config.recyclingTippingFeePerTon +
      effCompostTons * config.compostingTippingFeePerTon +
      effAdTons * config.anaerobicDigestionTippingFeePerTon +
      effSpecialTons * specialFeePerTon +
      effCombustionTons * config.combustionTippingFeePerTon;

    const rowAllLandfillCostUsd = rowTotalTons * config.landfillTippingFeePerTon;

    totalTons += rowTotalTons;
    divertedTons += rowDivertedTons;
    landfilledTons += effLandfillTons;
    combustedTons += effCombustionTons;
    actuallyRecycledTons += effRecyclingTons;
    compostedTons += effCompostTons;
    adTons += effAdTons;
    specialRecoveryTons += effSpecialTons;

    netEmissionsMTCO2e += rowNetEmissionsMTCO2e;
    allLandfillEmissionsMTCO2e += rowAllLandfillEmissionsMTCO2e;
    annualCostUsd += rowCostUsd;
    allLandfillCostUsd += rowAllLandfillCostUsd;
    mrfSurchargeUsd += rowMrfSurchargeUsd;

    breakdown.push({
      materialId: s.materialId,
      materialName: mat.name,
      group: mat.group,
      epaCitation: mat.epaCitation,
      contaminantInRecycling: mat.contaminantInRecycling,
      totalTons: round2(rowTotalTons),
      inputRecyclingBinTons: round2(s.tonsToRecycling),
      effectiveRecycledTons: round2(effRecyclingTons),
      effectiveCompostedTons: round2(effCompostTons),
      effectiveAdTons: round2(effAdTons),
      effectiveSpecialRecoveryTons: round2(effSpecialTons),
      effectiveLandfilledTons: round2(effLandfillTons),
      effectiveCombustedTons: round2(effCombustionTons),
      diversionPct: round2(
        rowTotalTons > 0 ? (rowDivertedTons / rowTotalTons) * 100 : 0
      ),
      netEmissionsMTCO2e: round3(rowNetEmissionsMTCO2e),
      avoidedVsLandfillMTCO2e: round3(
        rowAllLandfillEmissionsMTCO2e - rowNetEmissionsMTCO2e
      ),
      annualCostUsd: round2(rowCostUsd),
      mrfSurchargeUsd: round2(rowMrfSurchargeUsd),
    });
  }

  const diversionRatePct = totalTons > 0 ? (divertedTons / totalTons) * 100 : 0;
  const avoidedVsAllLandfillMTCO2e =
    allLandfillEmissionsMTCO2e - netEmissionsMTCO2e;

  return {
    epaWarmVersion: EPA_WARM_VERSION,
    facilityName: manifest?.facilityName || "Custom Waste Audit",
    totalTons: round2(totalTons),
    divertedTons: round2(divertedTons),
    landfilledTons: round2(landfilledTons),
    combustedTons: round2(combustedTons),
    actuallyRecycledTons: round2(actuallyRecycledTons),
    compostedTons: round2(compostedTons),
    adTons: round2(adTons),
    specialRecoveryTons: round2(specialRecoveryTons),
    diversionRatePct: round2(diversionRatePct),
    mrfBin: {
      cleanRecyclablesInBinTons: round2(cleanRecyclablesInBinTons),
      contaminantInBinTons: round2(recyclingBinContaminantTons),
      totalRecyclingBinTons: round2(totalRecyclingBinTons),
      contaminationRatePct: round2(contaminationRatePct),
      contaminationCliffPct: config.contaminationCliffPct,
      mrfRejected,
      mrfSurchargeUsd: round2(mrfSurchargeUsd),
      headroomToCliffPct: round2(
        config.contaminationCliffPct - contaminationRatePct
      ),
    },
    emissions: {
      netEmissionsMTCO2e: round3(netEmissionsMTCO2e),
      allLandfillBaselineMTCO2e: round3(allLandfillEmissionsMTCO2e),
      avoidedVsAllLandfillMTCO2e: round3(avoidedVsAllLandfillMTCO2e),
    },
    economics: {
      annualCostUsd: round2(annualCostUsd),
      allLandfillCostUsd: round2(allLandfillCostUsd),
      netSavingsVsAllLandfillUsd: round2(allLandfillCostUsd - annualCostUsd),
      mrfSurchargeUsd: round2(mrfSurchargeUsd),
      effectiveCostPerTonUsd:
        totalTons > 0 ? round2(annualCostUsd / totalTons) : 0,
    },
    breakdown,
    citations: Array.from(citations),
    economicsConfig: config,
  };
}

/**
 * Generates a contamination sensitivity curve (0% -> 24%) holding clean recyclables
 * constant to visualize the exact MRF rejection cliff at 12.0%.
 */
export function computeContaminationCurve(manifest, economicsOverrides = {}) {
  const config = normalizeEconomicsConfig(economicsOverrides);
  const streams = normalizeStreams(manifest?.streams);

  let cleanRecyclablesInBinTons = 0;
  let currentContamTons = 0;
  for (const s of streams) {
    const mat = MATERIALS[s.materialId];
    if (mat.recyclableInSingleStream) {
      cleanRecyclablesInBinTons += s.tonsToRecycling;
    } else {
      currentContamTons += s.tonsToRecycling;
    }
  }

  const samplePointsPct = [
    0, 2, 4, 6, 8, 10, 11.5, 11.9, 12.0, 12.1, 14, 16, 18, 20, 24,
  ];
  const points = [];

  for (const pct of samplePointsPct) {
    const ratio = pct / 100;
    const targetContamTons =
      cleanRecyclablesInBinTons > 0
        ? (cleanRecyclablesInBinTons * ratio) / (1 - ratio)
        : 0;

    // Scale existing contaminant rows proportionally, or inject residual_trash if currentContamTons === 0
    const cloned = streams.map((s) => ({ ...s }));
    if (currentContamTons > 0) {
      const scale = targetContamTons / currentContamTons;
      for (const s of cloned) {
        const mat = MATERIALS[s.materialId];
        if (!mat.recyclableInSingleStream && s.tonsToRecycling > 0) {
          const totalMatBefore = s.tonsToRecycling + s.tonsToLandfill;
          const nextRec = Math.min(totalMatBefore, s.tonsToRecycling * scale);
          // Keep total facility mass reasonably anchored when lowering, allow synthetic extra contam when raising above baseline
          s.tonsToRecycling = s.tonsToRecycling * scale;
          if (nextRec <= totalMatBefore) {
            s.tonsToLandfill = totalMatBefore - nextRec;
          }
        }
      }
    } else if (targetContamTons > 0) {
      const residual = cloned.find((s) => s.materialId === "residual_trash");
      if (residual) {
        residual.tonsToRecycling += targetContamTons;
      } else {
        cloned.push({
          materialId: "residual_trash",
          tonsToLandfill: 0,
          tonsToRecycling: targetContamTons,
          tonsToCompost: 0,
          tonsToAnaerobicDigestion: 0,
          tonsToSpecialRecovery: 0,
          tonsToCombustion: 0,
        });
      }
    }

    const res = evaluateAudit(
      { facilityName: manifest.facilityName, streams: cloned },
      config
    );
    points.push({
      targetContaminationPct: pct,
      actualContaminationPct: res.mrfBin.contaminationRatePct,
      mrfRejected: res.mrfBin.mrfRejected,
      diversionRatePct: res.diversionRatePct,
      netEmissionsMTCO2e: res.emissions.netEmissionsMTCO2e,
      annualCostUsd: res.economics.annualCostUsd,
      mrfSurchargeUsd: res.economics.mrfSurchargeUsd,
    });
  }

  return points;
}

/**
 * Mass-preserving intervention simulator calculating Before vs After KPIs & ROI payback.
 */
export function simulateInterventions(
  manifest,
  options = {},
  economicsOverrides = {}
) {
  const config = normalizeEconomicsConfig(economicsOverrides);
  const before = evaluateAudit(manifest, config);
  const cloned = normalizeStreams(manifest?.streams).map((s) => ({ ...s }));

  const activeIds = Array.isArray(options.interventions)
    ? options.interventions
    : [];
  const activeSet = new Set(activeIds);

  // Compute combined contamination reduction factor and recyclable capture boost
  let contamRemainingFactor = 1.0;
  let recyclableCaptureRate = 0.0;
  let organicsCompostShift = 0.0;
  let organicsFromBinShift = 0.0;
  let occDedicatedShift = 0.0;
  let ewasteRecoveryShift = 0.0;
  let woodRecoveryShift = 0.0;

  let totalCapexUsd = 0;
  const appliedInterventions = [];

  for (const id of activeSet) {
    const def = INTERVENTION_CATALOG[id];
    if (!def) continue;
    totalCapexUsd += def.capexUsd;
    appliedInterventions.push(def);

    if (id === "liquidPourStations") {
      contamRemainingFactor *= 0.55; // 45% reduction
      recyclableCaptureRate = Math.max(recyclableCaptureRate, 0.1);
    } else if (id === "smartBinSorting") {
      contamRemainingFactor *= 0.28; // 72% reduction
      recyclableCaptureRate = Math.max(recyclableCaptureRate, 0.55);
    } else if (id === "organicsComposting") {
      organicsCompostShift = Math.max(organicsCompostShift, 0.75);
      organicsFromBinShift = Math.max(organicsFromBinShift, 0.6);
    } else if (id === "occBaler") {
      occDedicatedShift = Math.max(occDedicatedShift, 0.85);
    } else if (id === "ewasteWoodRecovery") {
      ewasteRecoveryShift = Math.max(ewasteRecoveryShift, 0.9);
      woodRecoveryShift = Math.max(woodRecoveryShift, 0.8);
    }
  }

  // Optional direct slider overrides for interactive what-if testing
  if (Number.isFinite(Number(options.extraContaminationReductionPct))) {
    const pct = Math.max(
      0,
      Math.min(100, Number(options.extraContaminationReductionPct))
    );
    contamRemainingFactor *= 1 - pct / 100;
  }
  if (Number.isFinite(Number(options.extraCaptureBoostPct))) {
    const pct = Math.max(0, Math.min(100, Number(options.extraCaptureBoostPct)));
    recyclableCaptureRate = Math.min(0.95, recyclableCaptureRate + pct / 100);
  }

  for (const s of cloned) {
    const mat = MATERIALS[s.materialId];

    // 1. Dedicated OCC Baler pulls cardboard out of landfill & single-stream
    if (s.materialId === "corrugated_cardboard" && occDedicatedShift > 0) {
      const fromLandfill = s.tonsToLandfill * occDedicatedShift;
      const fromBin = s.tonsToRecycling * occDedicatedShift;
      s.tonsToLandfill -= fromLandfill;
      s.tonsToRecycling -= fromBin;
      s.tonsToSpecialRecovery += fromLandfill + fromBin;
    }

    // 2. E-Waste & Wood recovery pulls heavy non-MRF items out of landfill & single-stream
    if (s.materialId === "ewaste" && ewasteRecoveryShift > 0) {
      const fromLandfill = s.tonsToLandfill * ewasteRecoveryShift;
      const fromBin = s.tonsToRecycling * ewasteRecoveryShift;
      s.tonsToLandfill -= fromLandfill;
      s.tonsToRecycling -= fromBin;
      s.tonsToSpecialRecovery += fromLandfill + fromBin;
    }
    if (s.materialId === "construction_wood" && woodRecoveryShift > 0) {
      const fromLandfill = s.tonsToLandfill * woodRecoveryShift;
      const fromBin = s.tonsToRecycling * woodRecoveryShift;
      s.tonsToLandfill -= fromLandfill;
      s.tonsToRecycling -= fromBin;
      s.tonsToSpecialRecovery += fromLandfill + fromBin;
    }

    // 3. Organics composting pulls food/yard waste out of recycling bin & landfill
    if (mat.compostable) {
      if (organicsFromBinShift > 0 && s.tonsToRecycling > 0) {
        const pullFromBin = s.tonsToRecycling * organicsFromBinShift;
        s.tonsToRecycling -= pullFromBin;
        s.tonsToCompost += pullFromBin;
      }
      if (organicsCompostShift > 0 && s.tonsToLandfill > 0) {
        const pullFromLandfill = s.tonsToLandfill * organicsCompostShift;
        s.tonsToLandfill -= pullFromLandfill;
        s.tonsToCompost += pullFromLandfill;
      }
    }

    // 4. Contamination reduction moves remaining mis-sorted items out of single-stream recycling bin
    if (mat.contaminantInRecycling && s.tonsToRecycling > 0) {
      const keepInBin = s.tonsToRecycling * contamRemainingFactor;
      const removedFromBin = s.tonsToRecycling - keepInBin;
      s.tonsToRecycling = keepInBin;
      if (mat.compostable && organicsCompostShift > 0) {
        s.tonsToCompost += removedFromBin;
      } else {
        s.tonsToLandfill += removedFromBin;
      }
    }

    // 5. Smart-bin / signage recyclable capture boost moves clean recyclables from landfill -> recycling
    if (mat.recyclableInSingleStream && recyclableCaptureRate > 0 && s.tonsToLandfill > 0) {
      const captured = s.tonsToLandfill * recyclableCaptureRate;
      s.tonsToLandfill -= captured;
      s.tonsToRecycling += captured;
    }
  }

  const after = evaluateAudit(
    { facilityName: manifest?.facilityName, streams: cloned },
    config
  );

  const annualCostSavingsUsd = round2(
    before.economics.annualCostUsd - after.economics.annualCostUsd
  );
  const paybackMonths =
    totalCapexUsd === 0
      ? 0
      : annualCostSavingsUsd > 0
      ? round2((totalCapexUsd / annualCostSavingsUsd) * 12)
      : null;

  return {
    facilityName: before.facilityName,
    appliedInterventions,
    totalCapexUsd: round2(totalCapexUsd),
    before,
    after,
    delta: {
      diversionGainPct: round2(after.diversionRatePct - before.diversionRatePct),
      contaminationDropPct: round2(
        before.mrfBin.contaminationRatePct - after.mrfBin.contaminationRatePct
      ),
      cliffResolved: before.mrfBin.mrfRejected && !after.mrfBin.mrfRejected,
      landfillAvoidedTonsPerYear: round2(
        before.landfilledTons - after.landfilledTons
      ),
      mtco2ePreventedPerYear: round3(
        before.emissions.netEmissionsMTCO2e - after.emissions.netEmissionsMTCO2e
      ),
      annualCostSavingsUsd,
      paybackMonths,
    },
    contaminationCurve: computeContaminationCurve(manifest, config),
  };
}

/**
 * Parses CSV waste-hauler manifests safely (supports both multi-column stream CSVs
 * and row-per-pathway CSVs). Rejects malformed, empty, or negative-tonnage files.
 */
export function parseWasteManifestCsv(csvText, facilityName = "Uploaded Facility Manifest") {
  if (typeof csvText !== "string" || csvText.trim().length === 0) {
    throw new Error("CSV input is empty.");
  }

  const lines = csvText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("#"));

  if (lines.length < 2) {
    throw new Error("CSV must include a header row and at least one material data row.");
  }
  if (lines.length > 501) {
    throw new Error("CSV exceeds maximum supported 500 rows.");
  }

  const splitCsvRow = (line) => {
    const cells = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === "," && !inQuotes) {
        cells.push(current.trim());
        current = "";
      } else {
        current += ch;
      }
    }
    if (inQuotes) {
      throw new Error("Malformed CSV: unclosed quote literal.");
    }
    cells.push(current.trim());
    return cells;
  };

  const headers = splitCsvRow(lines[0]).map((h) =>
    h.toLowerCase().replace(/[^a-z0-9_]/g, "_")
  );

  const matIdx = headers.findIndex((h) =>
    ["material", "material_id", "material_name", "category"].includes(h)
  );
  if (matIdx === -1) {
    throw new Error(
      "CSV header must include a 'material' (or 'material_id') column."
    );
  }

  const landfillIdx = headers.findIndex((h) =>
    ["tons_landfill", "landfill_tons", "tons_to_landfill", "landfill"].includes(h)
  );
  const recyclingIdx = headers.findIndex((h) =>
    ["tons_recycling", "recycling_tons", "tons_to_recycling", "recycling"].includes(h)
  );
  const compostIdx = headers.findIndex((h) =>
    ["tons_compost", "compost_tons", "tons_to_compost", "composting"].includes(h)
  );
  const adIdx = headers.findIndex((h) =>
    ["tons_ad", "anaerobic_digestion_tons", "tons_to_anaerobic_digestion"].includes(h)
  );
  const specialIdx = headers.findIndex((h) =>
    ["tons_special_recovery", "special_recovery_tons", "tons_dedicated"].includes(h)
  );
  const combustionIdx = headers.findIndex((h) =>
    ["tons_combustion", "combustion_tons", "tons_to_combustion"].includes(h)
  );

  const totalTonsIdx = headers.findIndex((h) =>
    ["tons_per_year", "tons", "annual_tons"].includes(h)
  );
  const pathwayIdx = headers.findIndex((h) =>
    ["pathway", "current_pathway", "stream"].includes(h)
  );

  const isMultiColumnMode =
    landfillIdx !== -1 || recyclingIdx !== -1 || compostIdx !== -1;
  const isPathwayMode = totalTonsIdx !== -1 && pathwayIdx !== -1;

  if (!isMultiColumnMode && !isPathwayMode) {
    throw new Error(
      "CSV must provide either pathway columns (tons_landfill, tons_recycling, tons_compost) or (tons_per_year, pathway)."
    );
  }

  const streams = [];
  for (let r = 1; r < lines.length; r += 1) {
    const cells = splitCsvRow(lines[r]);
    if (cells.length !== headers.length) {
      throw new Error(
        `Malformed CSV at row ${r + 1}: expected ${headers.length} columns, got ${cells.length}.`
      );
    }

    const rawMat = cells[matIdx];
    const materialId = resolveMaterialId(rawMat);
    if (!materialId) {
      throw new Error(`Unknown material "${rawMat}" at CSV row ${r + 1}.`);
    }

    const entry = {
      materialId,
      tonsToLandfill: 0,
      tonsToRecycling: 0,
      tonsToCompost: 0,
      tonsToAnaerobicDigestion: 0,
      tonsToSpecialRecovery: 0,
      tonsToCombustion: 0,
    };

    if (isMultiColumnMode) {
      entry.tonsToLandfill =
        landfillIdx !== -1 ? parseNonNegNumber(cells[landfillIdx], "tons_landfill", r) : 0;
      entry.tonsToRecycling =
        recyclingIdx !== -1 ? parseNonNegNumber(cells[recyclingIdx], "tons_recycling", r) : 0;
      entry.tonsToCompost =
        compostIdx !== -1 ? parseNonNegNumber(cells[compostIdx], "tons_compost", r) : 0;
      entry.tonsToAnaerobicDigestion =
        adIdx !== -1 ? parseNonNegNumber(cells[adIdx], "tons_ad", r) : 0;
      entry.tonsToSpecialRecovery =
        specialIdx !== -1 ? parseNonNegNumber(cells[specialIdx], "tons_special_recovery", r) : 0;
      entry.tonsToCombustion =
        combustionIdx !== -1 ? parseNonNegNumber(cells[combustionIdx], "tons_combustion", r) : 0;
    } else {
      const tons = parseNonNegNumber(cells[totalTonsIdx], "tons_per_year", r);
      const pw = cells[pathwayIdx].toLowerCase().trim();
      if (pw === "landfill") entry.tonsToLandfill = tons;
      else if (pw === "recycling") entry.tonsToRecycling = tons;
      else if (pw === "composting" || pw === "compost") entry.tonsToCompost = tons;
      else if (pw === "anaerobic_digestion" || pw === "ad") entry.tonsToAnaerobicDigestion = tons;
      else if (pw === "special_recovery" || pw === "dedicated_occ") entry.tonsToSpecialRecovery = tons;
      else if (pw === "combustion" || pw === "wte") entry.tonsToCombustion = tons;
      else {
        throw new Error(`Unknown pathway "${cells[pathwayIdx]}" at CSV row ${r + 1}.`);
      }
    }

    streams.push(entry);
  }

  // Validate aggregated semantics via normalizeStreams
  normalizeStreams(streams);

  return {
    facilityName,
    streams,
  };
}

function sanitizeCsvCell(val) {
  const s = String(val ?? "");
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function formatAuditAsCsv(audit) {
  const header = [
    "Material ID",
    "Material Name",
    "EPA Citation",
    "Total Tons/Yr",
    "Input MRF Bin Tons/Yr",
    "Effective Recycled Tons/Yr",
    "Effective Composted Tons/Yr",
    "Effective Special Recovery Tons/Yr",
    "Effective Landfilled Tons/Yr",
    "Diversion %",
    "Net Emissions (MTCO2e/Yr)",
    "Avoided vs Landfill (MTCO2e/Yr)",
    "Annual Cost (USD)",
    "MRF Surcharge (USD)",
  ];
  const rows = [header.map(sanitizeCsvCell).join(",")];
  for (const row of audit.breakdown) {
    rows.push(
      [
        row.materialId,
        row.materialName,
        row.epaCitation,
        row.totalTons,
        row.inputRecyclingBinTons,
        row.effectiveRecycledTons,
        row.effectiveCompostedTons,
        row.effectiveSpecialRecoveryTons,
        row.effectiveLandfilledTons,
        row.diversionPct,
        row.netEmissionsMTCO2e,
        row.avoidedVsLandfillMTCO2e,
        row.annualCostUsd,
        row.mrfSurchargeUsd,
      ]
        .map(sanitizeCsvCell)
        .join(",")
    );
  }
  return rows.join("\n");
}

export { MATERIAL_LIST, MATERIALS };
