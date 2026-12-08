// Read-only actions shared by DivertIQ with calling agent websites through the action bridge.
// Runs in a hidden frame on DivertIQ's origin with no page DOM, computing directly from
// DivertIQ's deterministic EPA WARM v16 engine.
import {
  FACILITY_SCENARIOS,
  INTERVENTION_CATALOG,
  MATERIAL_LIST,
  MRF_PHYSICS_DEFAULTS,
  simulateInterventions,
} from "../engine-browser.mjs";

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
  }

  static readStateAction() {
    return {
      name: "get_facility_audit_state",
      description:
        "Read DivertIQ's public EPA WARM v16 material emission factors, 4 baseline facility scenarios (with baseline vs. recommended-intervention MRF 12% cliff KPIs), 5 remediation interventions, and tipping-fee defaults. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.readState,
    };
  }

  static readState() {
    const scenarios = FACILITY_SCENARIOS.map((sc) => {
      const sim = simulateInterventions(sc.manifest, {
        interventions: sc.recommendedInterventions,
      });
      return {
        id: sc.id,
        name: sc.name,
        sector: sc.sector,
        summary: sc.summary,
        recommendedInterventions: [...sc.recommendedInterventions],
        baseline: {
          totalTons: sim.before.totalTons,
          diversionRatePct: sim.before.diversionRatePct,
          contaminationRatePct: sim.before.mrfBin.contaminationRatePct,
          mrfRejected: sim.before.mrfBin.mrfRejected,
          annualCostUsd: sim.before.economics.annualCostUsd,
          netEmissionsMTCO2e: sim.before.emissions.netEmissionsMTCO2e,
        },
        withRecommended: {
          diversionRatePct: sim.after.diversionRatePct,
          contaminationRatePct: sim.after.mrfBin.contaminationRatePct,
          mrfRejected: sim.after.mrfBin.mrfRejected,
          annualCostUsd: sim.after.economics.annualCostUsd,
          netEmissionsMTCO2e: sim.after.emissions.netEmissionsMTCO2e,
          mtco2ePreventedPerYear: sim.delta.mtco2ePreventedPerYear,
          annualCostSavingsUsd: sim.delta.annualCostSavingsUsd,
          paybackMonths: sim.delta.paybackMonths,
        },
      };
    });

    return {
      epaWarmVersion: "v16",
      mrfCliffThresholdPct: MRF_PHYSICS_DEFAULTS.contaminationCliffPct,
      economicsDefaults: {
        landfillTippingFeePerTonUsd: MRF_PHYSICS_DEFAULTS.landfillTippingFeePerTon,
        recyclingTippingFeePerTonUsd: MRF_PHYSICS_DEFAULTS.recyclingTippingFeePerTon,
        compostingTippingFeePerTonUsd: MRF_PHYSICS_DEFAULTS.compostingTippingFeePerTon,
        contaminationSurchargePerTonUsd: MRF_PHYSICS_DEFAULTS.contaminationSurchargePerTon,
        dedicatedOccRebatePerTonUsd: MRF_PHYSICS_DEFAULTS.dedicatedOccRebatePerTon,
      },
      scenarios,
      interventionsCatalog: Object.values(INTERVENTION_CATALOG),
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
    };
  }
}

export const registerActions = BridgeActions.registerActions;
