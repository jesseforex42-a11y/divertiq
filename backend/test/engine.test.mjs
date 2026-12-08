import test from "node:test";
import assert from "node:assert/strict";
import {
  INTERVENTION_CATALOG,
  MATERIAL_LIST,
  MATERIALS,
  computeContaminationCurve,
  evaluateAudit,
  formatAuditAsCsv,
  parseWasteManifestCsv,
  simulateInterventions,
} from "../src/engine.mjs";
import { resolveMaterialId } from "../src/epaWarmData.mjs";
import { FACILITY_SCENARIOS } from "../src/scenarios.mjs";
import { createAppServer } from "../src/server.mjs";
import * as browserEngine from "../../docs/engine-browser.mjs";

test("EPA WARM v16 catalog covers all 12 required material categories with citations", () => {
  assert.equal(MATERIAL_LIST.length, 12);
  const expectedIds = [
    "corrugated_cardboard",
    "mixed_paper",
    "pet_plastic",
    "hdpe_plastic",
    "aluminum_cans",
    "steel_cans",
    "glass",
    "food_waste",
    "yard_trimmings",
    "ewaste",
    "construction_wood",
    "residual_trash",
  ];
  for (const id of expectedIds) {
    assert.ok(MATERIALS[id], `Missing material ${id}`);
    assert.match(MATERIALS[id].epaCitation, /^\[src:EPA-WARM-v16\|.+\]$/);
  }
  assert.equal(resolveMaterialId("OCC"), "corrugated_cardboard");
  assert.equal(resolveMaterialId("Mixed Paper"), "mixed_paper");
  assert.equal(resolveMaterialId("E-Waste"), "ewaste");
  assert.equal(resolveMaterialId("nonexistent_material"), null);
});

test("EPA WARM v16 emission factor arithmetic matches exact published deltas", () => {
  const cardboardRecycled = evaluateAudit({
    facilityName: "Cardboard Test",
    streams: [{ materialId: "corrugated_cardboard", tonsToRecycling: 100 }],
  });
  // Recycling: 100 * -3.14 = -314.0 MTCO2e; Landfill baseline: 100 * 0.18 = 18.0 MTCO2e; delta = 332.0
  assert.equal(cardboardRecycled.emissions.netEmissionsMTCO2e, -314);
  assert.equal(cardboardRecycled.emissions.allLandfillBaselineMTCO2e, 18);
  assert.equal(cardboardRecycled.emissions.avoidedVsAllLandfillMTCO2e, 332);
  assert.equal(cardboardRecycled.diversionRatePct, 100);

  const aluminumRecycled = evaluateAudit({
    facilityName: "Aluminum Test",
    streams: [{ materialId: "aluminum_cans", tonsToRecycling: 50 }],
  });
  // 50 * -9.13 = -456.5
  assert.equal(aluminumRecycled.emissions.netEmissionsMTCO2e, -456.5);

  const foodComposted = evaluateAudit({
    facilityName: "Food Compost Test",
    streams: [{ materialId: "food_waste", tonsToCompost: 100 }],
  });
  // Compost: -12.0 vs Landfill +55.0 => avoided = 67.0
  assert.equal(foodComposted.emissions.netEmissionsMTCO2e, -12);
  assert.equal(foodComposted.emissions.avoidedVsAllLandfillMTCO2e, 67);
});

test("MRF 12.0% contamination cliff: 11.9% passes, 12.0% passes, 12.1% rejects entire load + $85/ton surcharge", () => {
  // Construct exact bin totals of 1000 tons in single-stream recycling
  const makeBinManifest = (contaminantTons) => ({
    facilityName: "Cliff Boundary Test",
    streams: [
      { materialId: "corrugated_cardboard", tonsToRecycling: 1000 - contaminantTons },
      { materialId: "food_waste", tonsToRecycling: contaminantTons },
    ],
  });

  const at119 = evaluateAudit(makeBinManifest(119));
  assert.equal(at119.mrfBin.contaminationRatePct, 11.9);
  assert.equal(at119.mrfBin.mrfRejected, false);
  assert.equal(at119.mrfBin.mrfSurchargeUsd, 0);
  assert.equal(at119.actuallyRecycledTons, 881);
  assert.equal(at119.diversionRatePct, 88.1);

  const at120 = evaluateAudit(makeBinManifest(120));
  assert.equal(at120.mrfBin.contaminationRatePct, 12.0);
  assert.equal(at120.mrfBin.mrfRejected, false);
  assert.equal(at120.mrfBin.mrfSurchargeUsd, 0);

  const at121 = evaluateAudit(makeBinManifest(121));
  assert.equal(at121.mrfBin.contaminationRatePct, 12.1);
  assert.equal(at121.mrfBin.mrfRejected, true);
  assert.equal(at121.actuallyRecycledTons, 0);
  assert.equal(at121.landfilledTons, 1000);
  assert.equal(at121.diversionRatePct, 0);
  // $85/ton surcharge on full 1000 tons = $85,000; total cost = 1000 * (82 + 85) = $167,000
  assert.equal(at121.mrfBin.mrfSurchargeUsd, 85000);
  assert.equal(at121.economics.annualCostUsd, 167000);
  assert.ok(at121.emissions.netEmissionsMTCO2e > at119.emissions.netEmissionsMTCO2e);
});

test("All 4 facility scenarios start over the 12% cliff and resolve cleanly under recommended interventions", () => {
  assert.equal(FACILITY_SCENARIOS.length, 4);

  for (const sc of FACILITY_SCENARIOS) {
    const sim = simulateInterventions(sc.manifest, {
      interventions: sc.recommendedInterventions,
    });

    assert.equal(sim.before.mrfBin.mrfRejected, true, `${sc.id} baseline should trigger MRF cliff`);
    assert.equal(sim.after.mrfBin.mrfRejected, false, `${sc.id} post-intervention should resolve MRF cliff`);
    assert.equal(sim.delta.cliffResolved, true, `${sc.id} cliffResolved should be true`);
    assert.ok(sim.delta.diversionGainPct > 20, `${sc.id} should gain >20% diversion`);
    assert.ok(sim.delta.mtco2ePreventedPerYear > 50, `${sc.id} should prevent >50 MTCO2e/yr`);
    assert.ok(sim.delta.annualCostSavingsUsd > 0, `${sc.id} should save money annually`);
    assert.ok(sim.delta.paybackMonths > 0 && sim.delta.paybackMonths < 36, `${sc.id} payback < 36 months`);

    // Mass balance invariants
    const beforeSum =
      sim.before.divertedTons + sim.before.landfilledTons + sim.before.combustedTons;
    const afterSum =
      sim.after.divertedTons + sim.after.landfilledTons + sim.after.combustedTons;
    assert.ok(Math.abs(beforeSum - sim.before.totalTons) < 0.1, `${sc.id} before mass balance`);
    assert.ok(Math.abs(afterSum - sim.after.totalTons) < 0.1, `${sc.id} after mass balance`);
    assert.ok(Math.abs(sim.before.totalTons - sim.after.totalTons) < 0.1, `${sc.id} mass conservation`);
  }
});

test("Contamination sensitivity curve spans 0% to 24% and captures cliff discontinuity", () => {
  const curve = computeContaminationCurve(FACILITY_SCENARIOS[0].manifest);
  assert.ok(curve.length >= 14);
  const p119 = curve.find((p) => p.targetContaminationPct === 11.9);
  const p121 = curve.find((p) => p.targetContaminationPct === 12.1);
  assert.ok(p119 && p121);
  assert.equal(p119.mrfRejected, false);
  assert.equal(p121.mrfRejected, true);
  assert.ok(p119.diversionRatePct > p121.diversionRatePct);
  assert.ok(p121.mrfSurchargeUsd > 0);
});

test("CSV waste-hauler manifest parser handles valid multi-column & pathway formats", () => {
  const multiColCsv = [
    "material,tons_landfill,tons_recycling,tons_compost",
    '"Corrugated Cardboard",10,45,0',
    "Food Waste,60,8,12",
    "Aluminum Cans,2,5,0",
  ].join("\r\n");

  const manifest = parseWasteManifestCsv(multiColCsv, "CSV Hospital Test");
  const audit = evaluateAudit(manifest);
  assert.equal(audit.facilityName, "CSV Hospital Test");
  assert.equal(audit.totalTons, 142);
  // MRF bin = 45 + 8 + 5 = 58 tons, contaminant = 8 tons => 13.79% > 12%
  assert.equal(audit.mrfBin.mrfRejected, true);

  const pathwayCsv = [
    "material,tons_per_year,pathway",
    "OCC,50,recycling",
    "Mixed Paper,30,recycling",
    "Food Waste,20,composting",
  ].join("\n");
  const m2 = parseWasteManifestCsv(pathwayCsv, "Pathway Test");
  const a2 = evaluateAudit(m2);
  assert.equal(a2.totalTons, 100);
  assert.equal(a2.mrfBin.mrfRejected, false);
  assert.equal(a2.diversionRatePct, 100);
});

test("CSV parser rejects empty, malformed, negative, unknown material, and invalid compost routing", () => {
  assert.throws(() => parseWasteManifestCsv(""), /empty/i);
  assert.throws(() => parseWasteManifestCsv("material,tons_landfill"), /at least one/i);
  assert.throws(
    () => parseWasteManifestCsv("material,tons_landfill\nPlastic #1,-5"),
    /non-negative/i
  );
  assert.throws(
    () => parseWasteManifestCsv("material,tons_landfill\nUnobtainium,10"),
    /Unknown material/i
  );
  assert.throws(
    () => parseWasteManifestCsv('material,tons_landfill\n"Unclosed,10'),
    /unclosed quote/i
  );
  assert.throws(
    () => parseWasteManifestCsv("material,tons_compost\nPET #1,10"),
    /cannot be routed to composting/i
  );
});

test("CSV export neutralizes spreadsheet formula injection prefixes", () => {
  const audit = evaluateAudit(FACILITY_SCENARIOS[2].manifest);
  audit.breakdown[0].materialName = "=HYPERLINK(\"http://evil.example\")";
  const csv = formatAuditAsCsv(audit);
  assert.ok(csv.includes('"\'=HYPERLINK('));
});

test("Browser fallback ESM module matches backend engine output identically", () => {
  for (const sc of FACILITY_SCENARIOS) {
    const serverSim = simulateInterventions(sc.manifest, {
      interventions: sc.recommendedInterventions,
    });
    const clientSim = browserEngine.simulateInterventions(sc.manifest, {
      interventions: sc.recommendedInterventions,
    });
    assert.deepEqual(clientSim, serverSim);
  }
  assert.equal(Object.keys(INTERVENTION_CATALOG).length, 5);
});

test("Live HTTP server endpoints (/health, /api/judge-trace, /api/scenarios, /api/audit, /api/simulate, /api/import-csv, /api/export.csv)", async (t) => {
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => server.close());

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const healthRes = await fetch(`${baseUrl}/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.status, "ok");
  assert.equal(health.materialCount, 12);
  assert.equal(health.scenarioCount, 4);

  const traceRes = await fetch(`${baseUrl}/api/judge-trace`);
  assert.equal(traceRes.status, 200);
  const trace = await traceRes.json();
  assert.equal(trace.author, "AlphaRail Studio");
  assert.equal(trace.scenarioTraces.length, 4);

  const scRes = await fetch(`${baseUrl}/api/scenarios`);
  assert.equal(scRes.status, 200);
  const scData = await scRes.json();
  assert.equal(scData.scenarios.length, 4);
  assert.equal(scData.materials.length, 12);

  const auditRes = await fetch(`${baseUrl}/api/audit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scenarioId: "hospital-cafeteria" }),
  });
  assert.equal(auditRes.status, 200);
  const auditJson = await auditRes.json();
  assert.equal(auditJson.audit.mrfBin.mrfRejected, true);
  assert.ok(auditJson.contaminationCurve.length >= 14);

  const simRes = await fetch(`${baseUrl}/api/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      scenarioId: "hospital-cafeteria",
      interventions: ["liquidPourStations", "organicsComposting", "occBaler"],
    }),
  });
  assert.equal(simRes.status, 200);
  const simJson = await simRes.json();
  assert.equal(simJson.delta.cliffResolved, true);

  const csvImportRes = await fetch(`${baseUrl}/api/import-csv`, {
    method: "POST",
    headers: { "Content-Type": "text/csv" },
    body: "material,tons_landfill,tons_recycling\nCorrugated Cardboard,5,45\nFood Waste,20,2\n",
  });
  assert.equal(csvImportRes.status, 200);
  const csvImportJson = await csvImportRes.json();
  assert.equal(csvImportJson.audit.totalTons, 72);

  const exportRes = await fetch(`${baseUrl}/api/export.csv?scenarioId=tech-office`);
  assert.equal(exportRes.status, 200);
  const exportText = await exportRes.text();
  assert.match(exportText, /EPA Citation/);
  assert.match(exportText, /EPA-WARM-v16/);

  const badRes = await fetch(`${baseUrl}/api/audit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scenarioId: "unknown-id" }),
  });
  assert.equal(badRes.status, 400);
});

test("Dedicated OCC baler rebate and custom economics config overrides behave accurately", () => {
  const audit = evaluateAudit(
    {
      facilityName: "OCC Baler Mill Rebate Test",
      streams: [
        { materialId: "corrugated_cardboard", tonsToSpecialRecovery: 100 },
        { materialId: "food_waste", tonsToLandfill: 50 },
      ],
    },
    { landfillTippingFeePerTon: 100, dedicatedOccRebatePerTon: -70 }
  );
  // 100 * -70 + 50 * 100 = -7000 + 5000 = -2000 USD net cost (net revenue)
  assert.equal(audit.economics.annualCostUsd, -2000);
  assert.equal(audit.specialRecoveryTons, 100);
  assert.equal(audit.landfilledTons, 50);
  assert.equal(audit.mrfBin.contaminationRatePct, 0);
  assert.equal(audit.mrfBin.mrfRejected, false);
});

test("Interactive contamination and capture sliders combine with selected interventions", () => {
  const sc = FACILITY_SCENARIOS[2];
  const base = simulateInterventions(sc.manifest, { interventions: [] });
  const withSliders = simulateInterventions(sc.manifest, {
    interventions: ["liquidPourStations"],
    extraContaminationReductionPct: 50,
    extraCaptureBoostPct: 30,
  });
  assert.ok(withSliders.after.mrfBin.contaminationRatePct < base.before.mrfBin.contaminationRatePct);
  assert.ok(withSliders.after.diversionRatePct > base.before.diversionRatePct);
  assert.equal(withSliders.after.mrfBin.mrfRejected, false);
});
