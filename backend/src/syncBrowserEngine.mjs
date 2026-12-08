import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "../..");

const epaData = fs.readFileSync(path.join(ROOT, "backend/src/epaWarmData.mjs"), "utf8");
const engineSrc = fs.readFileSync(path.join(ROOT, "backend/src/engine.mjs"), "utf8");
const scenariosSrc = fs.readFileSync(path.join(ROOT, "backend/src/scenarios.mjs"), "utf8");

// Strip internal relative import in engine.mjs when bundling into standalone browser ESM
const cleanEngine = engineSrc
  .replace(/import\s*\{[\s\S]*?\}\s*from\s*["']\.\/epaWarmData\.mjs["'];\s*/m, "")
  .replace(/export\s*\{\s*MATERIAL_LIST,\s*MATERIALS\s*\};\s*/m, "");

const bundled = `// AUTO-GENERATED from backend/src/{epaWarmData,engine,scenarios}.mjs — DO NOT EDIT MANUALLY.
// Run: npm run sync:browser

${epaData}

${cleanEngine}

${scenariosSrc}
`;

const targetPath = path.join(ROOT, "docs/engine-browser.mjs");
fs.writeFileSync(targetPath, bundled, "utf8");
console.log(`Synced standalone browser engine -> ${targetPath} (${bundled.length} bytes)`);
