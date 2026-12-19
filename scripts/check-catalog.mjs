import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const FORBIDDEN_PATTERNS = [
  /bikes\.png/i,
  /screenshots\//i,
  /atharva_outrider/i,
  /DOHC\s+ENGUNET/i,
  /bikeBuilder/i,
  /BikeMiniPreview/i,
  /EngineeringEngine/i,
  /BikeSilhouetteSvg/i,
  /Nandi\s+Dawn\s+Corners/i,
  /Wet\s+Asphalt\s+Night\s+Grid/i,
];

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.(ts|tsx|css|mjs)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const srcFiles = walk(path.join(ROOT, "src"));
const offenders = [];
for (const file of srcFiles) {
  const txt = fs.readFileSync(file, "utf8");
  for (const rx of FORBIDDEN_PATTERNS) {
    if (rx.test(txt)) offenders.push({ file: path.relative(ROOT, file), pattern: rx.source });
  }
}

if (offenders.length > 0) {
  console.error("[check-catalog] Legacy prototype / fake-asset pattern detected in src/:");
  for (const o of offenders) console.error(` - ${o.file} matched /${o.pattern}/`);
  process.exit(1);
}

// Verify every public path referenced in assetManifest.ts exists on disk
const manifestText = fs.readFileSync(path.join(ROOT, "src", "data", "assetManifest.ts"), "utf8");
const srcMatches = [...manifestText.matchAll(/src:\s*"(\/media\/[^"]+)"/g)].map((m) => m[1]);
for (const rel of srcMatches) {
  const abs = path.join(ROOT, "public", rel.replace(/^\//, ""));
  if (!fs.existsSync(abs)) {
    console.error(`[check-catalog] Missing declared asset on disk: public${rel}`);
    process.exit(1);
  }
}

if (fs.existsSync(path.join(ROOT, "public", "models"))) {
  console.error("[check-catalog] Legacy public/models directory must be removed.");
  process.exit(1);
}

console.log(`[check-catalog] Verified clean src/ tree and ${srcMatches.length} authenticated media files.`);
