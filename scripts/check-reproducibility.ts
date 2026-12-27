import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TRACKED_OUTPUTS = [
  "data/gita.json",
  "data/gretil-witness.json",
  "data/IAST_GRETIL_AUDIT.md",
  "data/CURATION.md",
];

function sha256(buf: Uint8Array): string {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

const before = new Map<string, Buffer>();
for (const rel of TRACKED_OUTPUTS) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing committed data output: ${rel}`);
  }
  before.set(rel, fs.readFileSync(full));
}

execFileSync(process.execPath, ["--experimental-strip-types", "scripts/build-gita.ts"], {
  cwd: ROOT,
  stdio: "inherit",
});
execFileSync(process.execPath, ["--experimental-strip-types", "scripts/validate-gita.ts"], {
  cwd: ROOT,
  stdio: "inherit",
});

for (const rel of TRACKED_OUTPUTS) {
  const prev = before.get(rel);
  const next = fs.readFileSync(path.join(ROOT, rel));
  if (!prev || Buffer.compare(prev, next) !== 0) {
    console.error(`Reproducibility check FAILED for ${rel}`);
    console.error(`  before sha256: ${prev ? sha256(prev) : "missing"}`);
    console.error(`  after  sha256: ${sha256(next)}`);
    process.exit(1);
  }
  console.log(`Reproducible (byte-identical): ${rel} [sha256=${sha256(next)}]`);
}
