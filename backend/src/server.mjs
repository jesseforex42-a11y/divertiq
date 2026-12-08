import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  INTERVENTION_CATALOG,
  MATERIAL_LIST,
  computeContaminationCurve,
  evaluateAudit,
  formatAuditAsCsv,
  parseWasteManifestCsv,
  simulateInterventions,
} from "./engine.mjs";
import { EPA_WARM_VERSION, MRF_PHYSICS_DEFAULTS } from "./epaWarmData.mjs";
import { FACILITY_SCENARIOS, getScenarioById } from "./scenarios.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DOCS_DIR = path.resolve(__dirname, "../../docs");
const STARTED_AT = Date.now();

const MIME_TYPES = Object.freeze({
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".csv": "text/csv; charset=utf-8",
});

function setCorsHeaders(res) {
  const origin = process.env.ALLOWED_ORIGIN || "*";
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(res, statusCode, payload) {
  setCorsHeaders(res);
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload, null, 2));
}

function sendCsv(res, statusCode, csvBody, filename = "divertiq-audit.csv") {
  setCorsHeaders(res);
  res.writeHead(statusCode, {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${filename}"`,
  });
  res.end(csvBody);
}

async function readBody(req, maxBytes = 1_048_576) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Request payload exceeds 1 MB limit."));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", (err) => reject(err));
  });
}

async function readJsonBody(req) {
  const raw = await readBody(req);
  if (!raw.trim()) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("Invalid JSON request body.");
  }
}

function resolveManifestFromPayload(body) {
  if (body?.scenarioId) {
    const sc = getScenarioById(body.scenarioId);
    if (!sc) {
      throw new Error(`Unknown scenarioId "${body.scenarioId}".`);
    }
    return sc.manifest;
  }
  if (body?.manifest?.streams) {
    return body.manifest;
  }
  if (body?.streams) {
    return { facilityName: body.facilityName || "Custom Facility Audit", streams: body.streams };
  }
  throw new Error("Request must supply 'scenarioId', 'manifest.streams', or 'streams'.");
}

function buildJudgeTrace() {
  const scenarioTraces = FACILITY_SCENARIOS.map((sc) => {
    const sim = simulateInterventions(sc.manifest, {
      interventions: sc.recommendedInterventions,
    });
    return {
      scenarioId: sc.id,
      name: sc.name,
      sector: sc.sector,
      recommendedInterventions: sc.recommendedInterventions,
      before: {
        totalTons: sim.before.totalTons,
        contaminationRatePct: sim.before.mrfBin.contaminationRatePct,
        mrfRejected: sim.before.mrfBin.mrfRejected,
        diversionRatePct: sim.before.diversionRatePct,
        netEmissionsMTCO2e: sim.before.emissions.netEmissionsMTCO2e,
        annualCostUsd: sim.before.economics.annualCostUsd,
      },
      after: {
        contaminationRatePct: sim.after.mrfBin.contaminationRatePct,
        mrfRejected: sim.after.mrfBin.mrfRejected,
        diversionRatePct: sim.after.diversionRatePct,
        netEmissionsMTCO2e: sim.after.emissions.netEmissionsMTCO2e,
        annualCostUsd: sim.after.economics.annualCostUsd,
      },
      delta: sim.delta,
    };
  });

  return {
    service: "DivertIQ",
    author: "AlphaRail Studio",
    track: "Arbiter Hacks V1 — Theme: Rethinking Waste",
    epaWarmVersion: EPA_WARM_VERSION,
    mrfPhysicsDefaults: MRF_PHYSICS_DEFAULTS,
    materialCategoriesCount: MATERIAL_LIST.length,
    interventionsCount: Object.keys(INTERVENTION_CATALOG).length,
    scenarioTraces,
    generatedAt: new Date().toISOString(),
  };
}

function serveStatic(reqPath, res) {
  if (!fs.existsSync(DOCS_DIR)) {
    sendJson(res, 404, { error: "Static frontend directory not found." });
    return;
  }
  const cleanPath = reqPath === "/" ? "/index.html" : reqPath;
  const resolved = path.resolve(DOCS_DIR, `.${cleanPath}`);
  if (!resolved.startsWith(DOCS_DIR)) {
    sendJson(res, 403, { error: "Forbidden path." });
    return;
  }
  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    sendJson(res, 404, { error: "Not found." });
    return;
  }
  const ext = path.extname(resolved).toLowerCase();
  const headers = {
    "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    "Cache-Control": "no-cache",
    "X-DivertIQ-API": "1",
  };
  if (
    cleanPath === "/agent-manifest.json" ||
    cleanPath === "/divertiq.network.json" ||
    cleanPath === "/links.json" ||
    cleanPath === "/agent-mcp.json" ||
    cleanPath.startsWith("/.well-known/")
  ) {
    headers["Access-Control-Allow-Origin"] = "*";
  }
  if (cleanPath === "/runtime/sandbox-worker.js") {
    headers["Content-Security-Policy"] = "default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'";
  }
  res.writeHead(200, headers);
  fs.createReadStream(resolved).pipe(res);
}

export function createAppServer() {
  return http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    const pathname = reqUrl.pathname;

    if (req.method === "OPTIONS") {
      setCorsHeaders(res);
      res.writeHead(204);
      res.end();
      return;
    }

    try {
      if (req.method === "GET" && pathname === "/health") {
        sendJson(res, 200, {
          status: "ok",
          service: "divertiq-api",
          author: "AlphaRail Studio",
          epaWarmVersion: EPA_WARM_VERSION,
          materialCount: MATERIAL_LIST.length,
          scenarioCount: FACILITY_SCENARIOS.length,
          uptimeSec: Math.floor((Date.now() - STARTED_AT) / 1000),
        });
        return;
      }

      if (req.method === "GET" && pathname === "/api/judge-trace") {
        sendJson(res, 200, buildJudgeTrace());
        return;
      }

      if (req.method === "GET" && pathname === "/api/scenarios") {
        sendJson(res, 200, {
          epaWarmVersion: EPA_WARM_VERSION,
          mrfPhysicsDefaults: MRF_PHYSICS_DEFAULTS,
          materials: MATERIAL_LIST,
          interventions: Object.values(INTERVENTION_CATALOG),
          scenarios: FACILITY_SCENARIOS,
        });
        return;
      }

      if (req.method === "POST" && pathname === "/api/audit") {
        const body = await readJsonBody(req);
        const manifest = resolveManifestFromPayload(body);
        const audit = evaluateAudit(manifest, body.economicsConfig);
        const contaminationCurve = computeContaminationCurve(
          manifest,
          body.economicsConfig
        );
        sendJson(res, 200, { audit, contaminationCurve });
        return;
      }

      if (req.method === "POST" && pathname === "/api/simulate") {
        const body = await readJsonBody(req);
        const manifest = resolveManifestFromPayload(body);
        const simulation = simulateInterventions(
          manifest,
          {
            interventions: body.interventions || [],
            extraContaminationReductionPct: body.extraContaminationReductionPct,
            extraCaptureBoostPct: body.extraCaptureBoostPct,
          },
          body.economicsConfig
        );
        sendJson(res, 200, simulation);
        return;
      }

      if (req.method === "POST" && pathname === "/api/import-csv") {
        const contentType = (req.headers["content-type"] || "").toLowerCase();
        let csvText = "";
        let facilityName = "Uploaded CSV Waste Audit";
        let economicsConfig = {};

        if (contentType.includes("application/json")) {
          const body = await readJsonBody(req);
          csvText = body.csv || "";
          facilityName = body.facilityName || facilityName;
          economicsConfig = body.economicsConfig || {};
        } else {
          csvText = await readBody(req);
        }

        const manifest = parseWasteManifestCsv(csvText, facilityName);
        const audit = evaluateAudit(manifest, economicsConfig);
        const contaminationCurve = computeContaminationCurve(
          manifest,
          economicsConfig
        );
        sendJson(res, 200, { manifest, audit, contaminationCurve });
        return;
      }

      if (pathname === "/api/export.csv") {
        if (req.method === "GET") {
          const scenarioId =
            reqUrl.searchParams.get("scenarioId") || FACILITY_SCENARIOS[0].id;
          const sc = getScenarioById(scenarioId);
          if (!sc) {
            sendJson(res, 404, { error: `Unknown scenarioId "${scenarioId}".` });
            return;
          }
          const audit = evaluateAudit(sc.manifest);
          sendCsv(res, 200, formatAuditAsCsv(audit), `divertiq-${sc.id}.csv`);
          return;
        }
        if (req.method === "POST") {
          const body = await readJsonBody(req);
          const manifest = resolveManifestFromPayload(body);
          const audit = evaluateAudit(manifest, body.economicsConfig);
          sendCsv(res, 200, formatAuditAsCsv(audit), "divertiq-custom-audit.csv");
          return;
        }
      }

      if (req.method === "GET") {
        serveStatic(pathname, res);
        return;
      }

      sendJson(res, 405, { error: "Method not allowed." });
    } catch (err) {
      sendJson(res, 400, {
        error: err instanceof Error ? err.message : "Bad request",
      });
    }
  });
}

const isEntrypoint =
  process.argv[1] && path.resolve(process.argv[1]) === __filename;

if (isEntrypoint) {
  const port = Number(process.env.PORT || 8080);
  const host = process.env.HOST || "0.0.0.0";
  const server = createAppServer();
  server.listen(port, host, () => {
    console.log(`DivertIQ API & UI listening on http://${host}:${port}`);
  });
}
