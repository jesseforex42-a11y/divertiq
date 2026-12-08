// AUTO-GENERATED from backend/src/{epaWarmData,engine,scenarios}.mjs — DO NOT EDIT MANUALLY.
// Run: npm run sync:browser

/**
 * U.S. EPA Waste Reduction Model (WARM) v16 National Average Lifecycle GHG Factors
 * Units: Metric Tons of Carbon Dioxide Equivalent per short ton (MTCO2e / short ton).
 * Negative values represent net GHG emission reductions (upstream displacement + biogenic storage).
 * Positive values represent net GHG emissions (landfill CH4, fossil combustion CO2, haul/process energy).
 *
 * Economics baselines reflect commercial US hauler & tipping-fee benchmarks (USD / short ton):
 * - Landfill MSW tipping + haul baseline: $82/ton
 * - Single-stream MRF tipping/processing fee: $45/ton (clean OCC & aluminum may earn rebates on dedicated routes)
 * - Commercial organics composting tipping fee: $48/ton; Anaerobic Digestion: $54/ton
 * - MRF contamination rejection threshold: 12.0% by weight (post-National Sword single-stream standard)
 * - MRF rejected-load contamination surcharge: +$85/ton on rejected bin tonnage + landfill tipping fee
 */

export const EPA_WARM_VERSION = "v16";

export const MRF_PHYSICS_DEFAULTS = Object.freeze({
  contaminationCliffPct: 12.0,
  contaminationSurchargePerTon: 85.0,
  residueHandlingFeePerTon: 15.0,
  landfillTippingFeePerTon: 82.0,
  recyclingTippingFeePerTon: 45.0,
  compostingTippingFeePerTon: 48.0,
  anaerobicDigestionTippingFeePerTon: 54.0,
  combustionTippingFeePerTon: 74.0,
  dedicatedOccRebatePerTon: -65.0,
  ewasteRecoveryFeePerTon: 110.0,
  woodRecoveryFeePerTon: 52.0,
});

export const MATERIALS = Object.freeze({
  corrugated_cardboard: {
    id: "corrugated_cardboard",
    name: "Corrugated Cardboard (OCC)",
    group: "fiber",
    recyclableInSingleStream: true,
    compostable: false,
    contaminantInRecycling: false,
    epaCitation: "[src:EPA-WARM-v16|Corrugated_Containers]",
    factors: {
      landfill: 0.18,
      recycling: -3.14,
      composting: null,
      anaerobic_digestion: null,
      combustion: -0.49,
      source_reduction: -5.58,
    },
    defaultTippingFees: {
      landfill: 82,
      recycling: 45,
      dedicated_occ: -65,
      combustion: 74,
    },
    optimalPathway: "recycling",
  },
  mixed_paper: {
    id: "mixed_paper",
    name: "Mixed Paper",
    group: "fiber",
    recyclableInSingleStream: true,
    compostable: false,
    contaminantInRecycling: false,
    epaCitation: "[src:EPA-WARM-v16|Mixed_Paper_General]",
    factors: {
      landfill: 0.07,
      recycling: -3.55,
      composting: null,
      anaerobic_digestion: null,
      combustion: -0.49,
      source_reduction: -5.96,
    },
    defaultTippingFees: {
      landfill: 82,
      recycling: 45,
      combustion: 74,
    },
    optimalPathway: "recycling",
  },
  pet_plastic: {
    id: "pet_plastic",
    name: "PET (#1 Plastic)",
    group: "plastic",
    recyclableInSingleStream: true,
    compostable: false,
    contaminantInRecycling: false,
    epaCitation: "[src:EPA-WARM-v16|PET_Resin_1]",
    factors: {
      landfill: 0.02,
      recycling: -1.03,
      composting: null,
      anaerobic_digestion: null,
      combustion: 1.26,
      source_reduction: -2.17,
    },
    defaultTippingFees: {
      landfill: 82,
      recycling: 45,
      combustion: 74,
    },
    optimalPathway: "recycling",
  },
  hdpe_plastic: {
    id: "hdpe_plastic",
    name: "HDPE (#2 Plastic)",
    group: "plastic",
    recyclableInSingleStream: true,
    compostable: false,
    contaminantInRecycling: false,
    epaCitation: "[src:EPA-WARM-v16|HDPE_Resin_2]",
    factors: {
      landfill: 0.02,
      recycling: -0.77,
      composting: null,
      anaerobic_digestion: null,
      combustion: 1.35,
      source_reduction: -1.42,
    },
    defaultTippingFees: {
      landfill: 82,
      recycling: 45,
      combustion: 74,
    },
    optimalPathway: "recycling",
  },
  aluminum_cans: {
    id: "aluminum_cans",
    name: "Aluminum Cans",
    group: "metal",
    recyclableInSingleStream: true,
    compostable: false,
    contaminantInRecycling: false,
    epaCitation: "[src:EPA-WARM-v16|Aluminum_Cans]",
    factors: {
      landfill: 0.02,
      recycling: -9.13,
      composting: null,
      anaerobic_digestion: null,
      combustion: 0.03,
      source_reduction: -11.09,
    },
    defaultTippingFees: {
      landfill: 82,
      recycling: 45,
      combustion: 74,
    },
    optimalPathway: "recycling",
  },
  steel_cans: {
    id: "steel_cans",
    name: "Steel Cans",
    group: "metal",
    recyclableInSingleStream: true,
    compostable: false,
    contaminantInRecycling: false,
    epaCitation: "[src:EPA-WARM-v16|Steel_Cans]",
    factors: {
      landfill: 0.02,
      recycling: -1.83,
      composting: null,
      anaerobic_digestion: null,
      combustion: -1.61,
      source_reduction: -3.11,
    },
    defaultTippingFees: {
      landfill: 82,
      recycling: 45,
      combustion: 74,
    },
    optimalPathway: "recycling",
  },
  glass: {
    id: "glass",
    name: "Glass Containers",
    group: "glass",
    recyclableInSingleStream: true,
    compostable: false,
    contaminantInRecycling: false,
    epaCitation: "[src:EPA-WARM-v16|Glass_Containers]",
    factors: {
      landfill: 0.02,
      recycling: -0.28,
      composting: null,
      anaerobic_digestion: null,
      combustion: 0.02,
      source_reduction: -0.53,
    },
    defaultTippingFees: {
      landfill: 82,
      recycling: 45,
      combustion: 74,
    },
    optimalPathway: "recycling",
  },
  food_waste: {
    id: "food_waste",
    name: "Food Waste",
    group: "organics",
    recyclableInSingleStream: false,
    compostable: true,
    contaminantInRecycling: true,
    epaCitation: "[src:EPA-WARM-v16|Food_Waste_General]",
    factors: {
      landfill: 0.55,
      recycling: null,
      composting: -0.12,
      anaerobic_digestion: -0.04,
      combustion: -0.13,
      source_reduction: -3.66,
    },
    defaultTippingFees: {
      landfill: 82,
      composting: 48,
      anaerobic_digestion: 54,
      combustion: 74,
    },
    optimalPathway: "composting",
  },
  yard_trimmings: {
    id: "yard_trimmings",
    name: "Yard Trimmings (Green Organics)",
    group: "organics",
    recyclableInSingleStream: false,
    compostable: true,
    contaminantInRecycling: true,
    epaCitation: "[src:EPA-WARM-v16|Grass_Green_Yard_Trimmings]",
    factors: {
      landfill: 0.16,
      recycling: null,
      composting: -0.05,
      anaerobic_digestion: -0.07,
      combustion: -0.15,
      source_reduction: -0.11,
    },
    defaultTippingFees: {
      landfill: 82,
      composting: 48,
      anaerobic_digestion: 54,
      combustion: 74,
    },
    optimalPathway: "composting",
  },
  ewaste: {
    id: "ewaste",
    name: "E-Waste (Mixed Electronics)",
    group: "special",
    recyclableInSingleStream: false,
    compostable: false,
    contaminantInRecycling: true,
    epaCitation: "[src:EPA-WARM-v16|Mixed_Electronics]",
    factors: {
      landfill: 0.02,
      recycling: -1.47,
      composting: null,
      anaerobic_digestion: null,
      combustion: 0.45,
      source_reduction: -2.10,
    },
    defaultTippingFees: {
      landfill: 82,
      recycling: 110,
      combustion: 74,
    },
    optimalPathway: "recycling",
  },
  construction_wood: {
    id: "construction_wood",
    name: "Construction Wood (Dimensional Lumber)",
    group: "wood",
    recyclableInSingleStream: false,
    compostable: false,
    contaminantInRecycling: true,
    epaCitation: "[src:EPA-WARM-v16|Dimensional_Lumber]",
    factors: {
      landfill: -1.02,
      recycling: -2.47,
      composting: null,
      anaerobic_digestion: null,
      combustion: -0.60,
      source_reduction: -2.47,
    },
    defaultTippingFees: {
      landfill: 82,
      recycling: 52,
      combustion: 74,
    },
    optimalPathway: "recycling",
  },
  residual_trash: {
    id: "residual_trash",
    name: "Residual Trash (Mixed MSW)",
    group: "residual",
    recyclableInSingleStream: false,
    compostable: false,
    contaminantInRecycling: true,
    epaCitation: "[src:EPA-WARM-v16|Mixed_MSW_Residual]",
    factors: {
      landfill: 0.58,
      recycling: null,
      composting: null,
      anaerobic_digestion: null,
      combustion: 0.38,
      source_reduction: -0.50,
    },
    defaultTippingFees: {
      landfill: 82,
      combustion: 74,
    },
    optimalPathway: "landfill",
  },
});

export const MATERIAL_LIST = Object.freeze(Object.values(MATERIALS));

export const MATERIAL_ALIAS_MAP = Object.freeze({
  cardboard: "corrugated_cardboard",
  occ: "corrugated_cardboard",
  "corrugated cardboard": "corrugated_cardboard",
  "corrugated containers": "corrugated_cardboard",
  paper: "mixed_paper",
  "mixed paper": "mixed_paper",
  "office paper": "mixed_paper",
  pet: "pet_plastic",
  "pet #1": "pet_plastic",
  "plastic #1": "pet_plastic",
  hdpe: "hdpe_plastic",
  "hdpe #2": "hdpe_plastic",
  "plastic #2": "hdpe_plastic",
  aluminum: "aluminum_cans",
  "aluminum cans": "aluminum_cans",
  steel: "steel_cans",
  "steel cans": "steel_cans",
  tin: "steel_cans",
  glass: "glass",
  "glass containers": "glass",
  food: "food_waste",
  "food waste": "food_waste",
  organics: "food_waste",
  yard: "yard_trimmings",
  "yard trimmings": "yard_trimmings",
  "green waste": "yard_trimmings",
  "e-waste": "ewaste",
  ewaste: "ewaste",
  electronics: "ewaste",
  "mixed electronics": "ewaste",
  wood: "construction_wood",
  "construction wood": "construction_wood",
  lumber: "construction_wood",
  "dimensional lumber": "construction_wood",
  trash: "residual_trash",
  residual: "residual_trash",
  "residual trash": "residual_trash",
  msw: "residual_trash",
  "mixed msw": "residual_trash",
});

export function resolveMaterialId(raw) {
  if (!raw || typeof raw !== "string") return null;
  const key = raw.trim().toLowerCase();
  if (MATERIALS[key]) return key;
  return MATERIAL_ALIAS_MAP[key] || null;
}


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



export const FACILITY_SCENARIOS = Object.freeze([
  {
    id: "hospital-cafeteria",
    name: "Regional Hospital Cafeteria & Supply Wing",
    sector: "Healthcare Foodservice & Logistics",
    summary:
      "420 tons/yr commercial healthcare facility suffering an 18.2% MRF contamination rate from food trays and liquid cups tossed into single-stream recycling — triggering full load rejection and +$85/ton surcharges.",
    recommendedInterventions: [
      "liquidPourStations",
      "organicsComposting",
      "occBaler",
    ],
    manifest: {
      facilityName: "Regional Hospital Cafeteria & Supply Wing",
      streams: [
        { materialId: "corrugated_cardboard", tonsToLandfill: 24, tonsToRecycling: 58, tonsToCompost: 0, tonsToSpecialRecovery: 0 },
        { materialId: "mixed_paper", tonsToLandfill: 14, tonsToRecycling: 22, tonsToCompost: 0 },
        { materialId: "pet_plastic", tonsToLandfill: 12, tonsToRecycling: 16, tonsToCompost: 0 },
        { materialId: "hdpe_plastic", tonsToLandfill: 8, tonsToRecycling: 10, tonsToCompost: 0 },
        { materialId: "aluminum_cans", tonsToLandfill: 3, tonsToRecycling: 7, tonsToCompost: 0 },
        { materialId: "steel_cans", tonsToLandfill: 4, tonsToRecycling: 6, tonsToCompost: 0 },
        { materialId: "glass", tonsToLandfill: 5, tonsToRecycling: 5, tonsToCompost: 0 },
        { materialId: "food_waste", tonsToLandfill: 126, tonsToRecycling: 21, tonsToCompost: 10 },
        { materialId: "yard_trimmings", tonsToLandfill: 4, tonsToRecycling: 0, tonsToCompost: 6 },
        { materialId: "ewaste", tonsToLandfill: 3, tonsToRecycling: 1, tonsToCompost: 0 },
        { materialId: "construction_wood", tonsToLandfill: 6, tonsToRecycling: 0, tonsToCompost: 0 },
        { materialId: "residual_trash", tonsToLandfill: 53, tonsToRecycling: 5.6, tonsToCompost: 0 },
      ],
    },
  },
  {
    id: "university-dining",
    name: "University Commons & Student Dining Hall",
    sector: "Higher Education Campus",
    summary:
      "680 tons/yr campus dining hub where 240+ tons of food waste landfill methane and 14.8% wish-cycling contamination overwhelm single-stream collection.",
    recommendedInterventions: [
      "organicsComposting",
      "smartBinSorting",
      "liquidPourStations",
    ],
    manifest: {
      facilityName: "University Commons & Student Dining Hall",
      streams: [
        { materialId: "corrugated_cardboard", tonsToLandfill: 32, tonsToRecycling: 74, tonsToCompost: 0 },
        { materialId: "mixed_paper", tonsToLandfill: 28, tonsToRecycling: 46, tonsToCompost: 0 },
        { materialId: "pet_plastic", tonsToLandfill: 22, tonsToRecycling: 34, tonsToCompost: 0 },
        { materialId: "hdpe_plastic", tonsToLandfill: 10, tonsToRecycling: 14, tonsToCompost: 0 },
        { materialId: "aluminum_cans", tonsToLandfill: 6, tonsToRecycling: 18, tonsToCompost: 0 },
        { materialId: "steel_cans", tonsToLandfill: 5, tonsToRecycling: 9, tonsToCompost: 0 },
        { materialId: "glass", tonsToLandfill: 8, tonsToRecycling: 12, tonsToCompost: 0 },
        { materialId: "food_waste", tonsToLandfill: 218, tonsToRecycling: 24, tonsToCompost: 24 },
        { materialId: "yard_trimmings", tonsToLandfill: 14, tonsToRecycling: 2, tonsToCompost: 12 },
        { materialId: "ewaste", tonsToLandfill: 4, tonsToRecycling: 0, tonsToCompost: 0 },
        { materialId: "construction_wood", tonsToLandfill: 4, tonsToRecycling: 0, tonsToCompost: 0 },
        { materialId: "residual_trash", tonsToLandfill: 60, tonsToRecycling: 10, tonsToCompost: 0 },
      ],
    },
  },
  {
    id: "tech-office",
    name: "Commercial Tech Office (6-Floor HQ)",
    sector: "Commercial Workplace",
    summary:
      "245 tons/yr urban office campus hovering at 13.1% MRF contamination due to breakroom liquids and food wrappers in paper/aluminum bins, plus unrecovered IT e-waste.",
    recommendedInterventions: [
      "liquidPourStations",
      "occBaler",
      "ewasteWoodRecovery",
    ],
    manifest: {
      facilityName: "Commercial Tech Office (6-Floor HQ)",
      streams: [
        { materialId: "corrugated_cardboard", tonsToLandfill: 10, tonsToRecycling: 36, tonsToCompost: 0 },
        { materialId: "mixed_paper", tonsToLandfill: 16, tonsToRecycling: 44, tonsToCompost: 0 },
        { materialId: "pet_plastic", tonsToLandfill: 8, tonsToRecycling: 14, tonsToCompost: 0 },
        { materialId: "hdpe_plastic", tonsToLandfill: 3, tonsToRecycling: 5, tonsToCompost: 0 },
        { materialId: "aluminum_cans", tonsToLandfill: 4, tonsToRecycling: 11, tonsToCompost: 0 },
        { materialId: "steel_cans", tonsToLandfill: 1, tonsToRecycling: 2, tonsToCompost: 0 },
        { materialId: "glass", tonsToLandfill: 3, tonsToRecycling: 6, tonsToCompost: 0 },
        { materialId: "food_waste", tonsToLandfill: 34, tonsToRecycling: 11, tonsToCompost: 4 },
        { materialId: "yard_trimmings", tonsToLandfill: 0, tonsToRecycling: 0, tonsToCompost: 0 },
        { materialId: "ewaste", tonsToLandfill: 7, tonsToRecycling: 1.8, tonsToCompost: 0 },
        { materialId: "construction_wood", tonsToLandfill: 2, tonsToRecycling: 0, tonsToCompost: 0 },
        { materialId: "residual_trash", tonsToLandfill: 17.2, tonsToRecycling: 5, tonsToCompost: 0 },
      ],
    },
  },
  {
    id: "municipal-district",
    name: "Municipal Curbside District (12,500 Households)",
    sector: "Municipal Solid Waste Authority",
    summary:
      "9,800 tons/yr residential district experiencing a 15.4% curbside single-stream contamination spike from bagged trash and yard debris, costing >$400k/yr in MRF rejections.",
    recommendedInterventions: [
      "smartBinSorting",
      "organicsComposting",
      "ewasteWoodRecovery",
    ],
    manifest: {
      facilityName: "Municipal Curbside District (12,500 Households)",
      streams: [
        { materialId: "corrugated_cardboard", tonsToLandfill: 410, tonsToRecycling: 940, tonsToCompost: 0 },
        { materialId: "mixed_paper", tonsToLandfill: 390, tonsToRecycling: 780, tonsToCompost: 0 },
        { materialId: "pet_plastic", tonsToLandfill: 210, tonsToRecycling: 260, tonsToCompost: 0 },
        { materialId: "hdpe_plastic", tonsToLandfill: 150, tonsToRecycling: 190, tonsToCompost: 0 },
        { materialId: "aluminum_cans", tonsToLandfill: 55, tonsToRecycling: 115, tonsToCompost: 0 },
        { materialId: "steel_cans", tonsToLandfill: 70, tonsToRecycling: 110, tonsToCompost: 0 },
        { materialId: "glass", tonsToLandfill: 220, tonsToRecycling: 340, tonsToCompost: 0 },
        { materialId: "food_waste", tonsToLandfill: 1620, tonsToRecycling: 140, tonsToCompost: 180 },
        { materialId: "yard_trimmings", tonsToLandfill: 680, tonsToRecycling: 90, tonsToCompost: 520 },
        { materialId: "ewaste", tonsToLandfill: 85, tonsToRecycling: 25, tonsToCompost: 0 },
        { materialId: "construction_wood", tonsToLandfill: 320, tonsToRecycling: 30, tonsToCompost: 0 },
        { materialId: "residual_trash", tonsToLandfill: 1550, tonsToRecycling: 212, tonsToCompost: 0 },
      ],
    },
  },
]);

export function getScenarioById(id) {
  return FACILITY_SCENARIOS.find((s) => s.id === id) || null;
}

