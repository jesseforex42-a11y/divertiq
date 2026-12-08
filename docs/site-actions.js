// Registers DivertIQ's deterministic waste-stream audit and MRF cliff operations
// with the Open Agentic Web runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
import { App, DivertiqPage } from "./app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.selectScenarioAction());
    actions.register(SiteActions.simulateInterventionsAction());
    actions.register(SiteActions.loadSampleHaulerCsvAction());
    actions.register(SiteActions.exportAuditCsvAction());
  }

  static readStateAction() {
    return {
      name: "get_facility_audit_state",
      description:
        "Read the current facility audit state, stateVersion, EPA WARM v16 material factors, 4 facility scenarios, 5 intervention options, MRF 12.0% rejection cliff KPIs (before/after diversion %, MTCO2e/yr, hauling savings, payback), and latest CSV export status. Call it before answering about facility numbers or interventions, and again in each turn that needs current state or stateVersion because the visitor can also edit the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: SiteActions.readState,
    };
  }

  static readState() {
    return App.page.getFacilityAuditState();
  }

  static selectScenarioAction() {
    return {
      name: "select_facility_scenario",
      description:
        "Call it only when the visitor asks to switch or inspect a preset facility scenario. Loads one of the 4 preset facilities on the page with its baseline waste manifest and recommended interventions, increments stateVersion, and returns the updated KPIs.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["scenarioId"],
        properties: {
          scenarioId: {
            type: "string",
            enum: DivertiqPage.scenarioIds(),
            description: "Scenario id from website_get_facility_audit_state.",
          },
        },
      },
      execute: SiteActions.selectScenario,
    };
  }

  static selectScenario(args) {
    return App.page.selectScenario(args.scenarioId);
  }

  static simulateInterventionsAction() {
    return {
      name: "simulate_interventions",
      description:
        "Call it only when the visitor asks to apply interventions, toggle controls, or adjust contamination, recyclable capture, landfill fee, or MRF surcharge sliders. Updates the active facility simulation on the page, increments stateVersion, and returns updated before/after KPIs and payback months.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          interventions: {
            type: "array",
            maxItems: 5,
            items: {
              type: "string",
              enum: DivertiqPage.interventionIds(),
            },
            description:
              "Complete list of active intervention IDs from website_get_facility_audit_state (pass [] for none). Omit to keep current checkboxes.",
          },
          extraContaminationReductionPct: {
            type: "integer",
            minimum: 0,
            maximum: 100,
            description: "Extra contamination reduction slider percentage (0 to 100).",
          },
          extraCaptureBoostPct: {
            type: "integer",
            minimum: 0,
            maximum: 90,
            description: "Extra landfill recyclable capture boost slider percentage (0 to 90).",
          },
          landfillTippingFeePerTon: {
            type: "integer",
            minimum: 10,
            maximum: 500,
            description: "Landfill tipping fee override in USD per ton (10 to 500).",
          },
          contaminationSurchargePerTon: {
            type: "integer",
            minimum: 0,
            maximum: 500,
            description: "MRF contamination surcharge override in USD per ton (0 to 500).",
          },
        },
      },
      execute: SiteActions.simulateInterventions,
    };
  }

  static simulateInterventions(args) {
    if (args.interventions !== undefined) {
      return App.page.setInterventions(args.interventions, args);
    }
    return App.page.setContaminationOverride(args);
  }

  static loadSampleHaulerCsvAction() {
    return {
      name: "load_sample_hauler_csv",
      description:
        "Call it only when the visitor asks to load the sample commercial hauler CSV manifest or audit a CSV manifest they pasted in chat. Validates mass balance and material names, updates the page table and MRF cliff chart, increments stateVersion, and returns the resulting audit.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          csvText: {
            type: "string",
            maxLength: 12000,
            description:
              "Raw CSV text pasted by the visitor. Leave out or empty to load the built-in Sample Commercial Hauler Manifest.",
          },
          sourceLabel: {
            type: "string",
            maxLength: 80,
            description: "Optional facility or hauler label for the loaded manifest.",
          },
        },
      },
      execute: SiteActions.loadSampleHaulerCsv,
    };
  }

  static loadSampleHaulerCsv(args) {
    return App.page.importSampleHaulerCsv(args.csvText || "", args.sourceLabel || "");
  }

  static exportAuditCsvAction() {
    return {
      name: "export_audit_csv",
      description:
        "Export and download the current facility waste-stream audit as a formula-safe CSV file. In the turn you call it, first call website_get_facility_audit_state and wait for its result: this needs its current stateVersion, and results from earlier turns are not kept. The browser asks the visitor to confirm before downloading. Refuses a stale expectedVersion.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["expectedVersion"],
        properties: {
          expectedVersion: {
            type: "integer",
            minimum: 1,
            description:
              "The latest stateVersion in this turn: from website_get_facility_audit_state, or from a state change made after that read.",
          },
          filenamePrefix: {
            type: "string",
            minLength: 1,
            maxLength: 48,
            description:
              "Optional safe filename prefix using letters, digits, hyphens, or underscores.",
          },
        },
      },
      execute: SiteActions.exportAuditCsv,
    };
  }

  static exportAuditCsv(args) {
    return App.page.exportAuditCsv(args);
  }
}

export const registerActions = SiteActions.registerActions;
